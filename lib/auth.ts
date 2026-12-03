// Comptes et connexion, sans back-end : tout est enregistré dans IndexedDB (voir lib/db.ts).
// Le mot de passe n'est jamais gardé en clair : on enregistre seulement son empreinte (hash SHA-256 + sel).
// On peut s'inscrire et se connecter avec une adresse e-mail OU un numéro de téléphone.
import { loadItem, saveItem } from "@/lib/db";

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email?: string; // rempli si la personne s'est inscrite avec une adresse e-mail
  phone?: string; // rempli si la personne s'est inscrite avec un numéro de téléphone
  salt: string;
  passwordHash: string;
  photo?: string;
  verified?: boolean;
};

type Result = { ok: boolean; error?: string; user?: User };

// --- Reconnaître une adresse e-mail ou un numéro de téléphone ---

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

// Numéro valide : chiffres, espaces, tirets, points, parenthèses, + au début. Entre 8 et 15 chiffres.
export function isPhone(value: string): boolean {
  const text = value.trim();
  const digits = text.replace(/\D/g, "");
  return /^\+?[\d\s().-]+$/.test(text) && digits.length >= 8 && digits.length <= 15;
}

// Garde seulement les chiffres (et le + du début) : "+229 51 86 72 81" -> "+22951867281"
function cleanPhone(value: string): string {
  const text = value.trim();
  return (text.startsWith("+") ? "+" : "") + text.replace(/\D/g, "");
}

// Deux numéros sont les mêmes si l'un finit par l'autre : "51867281" et "+22951867281"
function samePhone(a: string, b: string): boolean {
  const da = a.replace(/\D/g, "");
  const db = b.replace(/\D/g, "");
  if (Math.min(da.length, db.length) < 8) return false;
  return da.endsWith(db) || db.endsWith(da);
}

function findMatchingUsers(users: User[], identifier: string): User[] {
  const value = identifier.trim();
  if (isEmail(value)) {
    const email = value.toLowerCase();
    return users.filter((u) => u.email === email);
  }
  return users.filter((u) => u.phone !== undefined && samePhone(u.phone, value));
}

// --- Mot de passe ---

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function newSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return toHex(bytes.buffer);
}

async function hashPassword(password: string, salt: string): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Ouvre le site sur localhost ou en https pour pouvoir créer un compte.");
  }
  const data = new TextEncoder().encode(salt + password);
  return toHex(await crypto.subtle.digest("SHA-256", data));
}

// --- Comptes ---

async function getUsers(): Promise<User[]> {
  return (await loadItem<User[]>("users")) ?? [];
}

// Crée un compte, puis connecte directement la personne
export async function registerUser(input: {
  firstName: string;
  lastName: string;
  identifier: string; // adresse e-mail ou numéro de téléphone
  password: string;
}): Promise<Result> {
  const value = input.identifier.trim();
  const users = await getUsers();
  if (!isEmail(value) && findMatchingUsers(users, value).length > 0) {
    return { ok: false, error: "Ce numéro de téléphone est déjà utilisé." };
  }
  const salt = newSalt();
  const user: User = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    ...(isEmail(value) ? { email: value.toLowerCase() } : { phone: cleanPhone(value) }),
    salt,
    passwordHash: await hashPassword(input.password, salt),
    verified: false,
  };
  await saveItem("users", [...users, user]);
  await saveItem("session", user.id);
  const delivery = await issueAndSendConfirmationCode(user);
  await saveItem(
    `confirm-error:${user.id}`,
    delivery.emailSent ? "" : (delivery.error ?? "")
  ).catch(() => {});
  return { ok: true, user };
}

// Vérifie l'identifiant (e-mail ou téléphone) et le mot de passe, puis ouvre la session
export async function loginUser(identifier: string, password: string): Promise<Result> {
  const users = await getUsers();
  const matches = findMatchingUsers(users, identifier);
  let matchedUser: User | undefined;
  for (const candidate of [...matches].reverse()) {
    if ((await hashPassword(password, candidate.salt)) === candidate.passwordHash) {
      matchedUser = candidate;
      break;
    }
  }
  if (!matchedUser) {
    return { ok: false, error: "L’adresse e-mail, le numéro ou le mot de passe est incorrect." };
  }
  await saveItem("session", matchedUser.id);
  return { ok: true, user: matchedUser };
}

// Renvoie la personne actuellement connectée (undefined si personne)
export async function getCurrentUser(): Promise<User | undefined> {
  const id = await loadItem<string>("session");
  if (!id) return undefined;
  const users = await getUsers();
  return users.find((u) => u.id === id);
}

export async function logoutUser(): Promise<void> {
  await saveItem("session", "");
}

export async function updateUserPhoto(id: string, photo: string): Promise<void> {
  const users = await getUsers();
  await saveItem(
    "users",
    users.map((u) => (u.id === id ? { ...u, photo } : u))
  );
}

// --- Code de confirmation à 5 chiffres ---

export function randomFiveDigitCode(): string {
  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);
  return String(10000 + (bytes[0] % 90000));
}

export async function issueConfirmationCode(userId: string): Promise<string> {
  const code = randomFiveDigitCode();
  await saveItem(`confirm-code:${userId}`, code);
  return code;
}

export async function sendConfirmationEmail(
  to: string,
  code: string,
  firstName?: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch("/api/confirmation/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to, code, firstName }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      return { ok: false, error: data.error ?? "Impossible d’envoyer l’e-mail." };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Impossible de contacter le serveur d’envoi d’e-mail." };
  }
}

export async function issueAndSendConfirmationCode(
  user: Pick<User, "id" | "firstName" | "email" | "phone">
): Promise<{ code: string; emailSent: boolean; error?: string }> {
  const code = await issueConfirmationCode(user.id);
  if (!user.email) {
    return {
      code,
      emailSent: false,
      error: "L’envoi par SMS n’est pas configuré. Utilise une adresse e-mail pour recevoir le code.",
    };
  }
  const sent = await sendConfirmationEmail(user.email, code, user.firstName);
  return { code, emailSent: sent.ok, error: sent.error };
}

export async function verifyConfirmationCode(
  userId: string,
  code: string
): Promise<{ ok: boolean; error?: string }> {
  const cleaned = code.trim();
  if (!/^\d{5}$/.test(cleaned)) {
    return { ok: false, error: "Entre le code à 5 chiffres." };
  }
  const expected = await loadItem<string>(`confirm-code:${userId}`);
  if (expected && cleaned !== expected) {
    return {
      ok: false,
      error: "Ce code ne correspond pas. Vérifie-le ou clique sur « Je n’ai pas reçu le code ».",
    };
  }
  const users = await getUsers();
  await saveItem(
    "users",
    users.map((u) => (u.id === userId ? { ...u, verified: true } : u))
  );
  await saveItem(`confirm-code:${userId}`, null).catch(() => {});
  await saveItem(`confirm-error:${userId}`, "").catch(() => {});
  return { ok: true };
}

export async function updateUserContact(userId: string, identifier: string): Promise<Result> {
  const value = identifier.trim();
  if (value.includes("@") ? !isEmail(value) : !isPhone(value)) {
    return {
      ok: false,
      error: value.includes("@")
        ? "Entre une adresse e-mail valide."
        : "Entre un numéro de mobile valide (8 chiffres minimum) ou une adresse e-mail.",
    };
  }
  const users = await getUsers();
  if (
    !isEmail(value) &&
    findMatchingUsers(users, value).some((u) => u.id !== userId)
  ) {
    return { ok: false, error: "Ce numéro de téléphone est déjà utilisé." };
  }
  let updated: User | undefined;
  const nextUsers = users.map((u) => {
    if (u.id !== userId) return u;
    const { email: _e, phone: _p, ...rest } = u;
    void _e;
    void _p;
    updated = {
      ...rest,
      ...(isEmail(value) ? { email: value.toLowerCase() } : { phone: cleanPhone(value) }),
    };
    return updated;
  });
  await saveItem("users", nextUsers);
  return { ok: true, user: updated };
}
