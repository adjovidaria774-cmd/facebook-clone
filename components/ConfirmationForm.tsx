"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Figtree } from "next/font/google";
import {
  getCurrentUser,
  isEmail,
  isPhone,
  issueAndSendConfirmationCode,
  logoutUser,
  randomFiveDigitCode,
  sendConfirmationEmail,
  updateUserContact,
  verifyConfirmationCode,
  type User,
} from "@/lib/auth";
import { loadItem, saveItem } from "@/lib/db";

const fbFont = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const DEFAULT_CONTACT = "adjovidaria@gmail.com";

const TEXT = "max(13.5px, 2.75cqw)";

const fieldClass =
  "w-full border border-[#CED0D4] bg-white text-[#1C1E21] placeholder:text-[#65676B] outline-none focus:border-[#0064E0] focus:ring-1 focus:ring-[#0064E0]";

const fieldStyle: CSSProperties = {
  height: "max(50px, 10.8cqw)",
  fontSize: TEXT,
  paddingInline: "max(14px, 3cqw)",
  borderRadius: "max(14px, 3cqw)",
};

const pillStyle: CSSProperties = {
  height: "max(44px, 8.6cqw)",
  fontSize: TEXT,
  borderRadius: "999px",
};

const FOOTER_LANGS = [
  "English (US)",
  "العربية",
  "Español",
  "Deutsch",
  "עברית",
  "Italiano",
  "Autres langues...",
];

const FOOTER_LINKS = [
  "À propos",
  "Politique de confidentialité",
  "Cookies",
  "Choisir sa publicité",
  "Conditions générales",
  "Aide",
];

export default function ConfirmationForm() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [contactOverride, setContactOverride] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [expectedCode, setExpectedCode] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [toast, setToast] = useState<{ title: string; body: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Modale « Vous n’avez pas reçu le code ? »
  const [helpOpen, setHelpOpen] = useState(false);
  const [modalView, setModalView] = useState<"menu" | "editContact" | "confirmLogout">("menu");
  const [nextContact, setNextContact] = useState("");
  const [modalError, setModalError] = useState("");
  const [modalBusy, setModalBusy] = useState(false);

  useEffect(() => {
    const paramCode = new URLSearchParams(window.location.search).get("code");
    getCurrentUser()
      .then(async (u) => {
        if (paramCode && /^\d{5}$/.test(paramCode.trim())) {
          setCode(paramCode.trim());
        }
        if (!u) return;
        setUser(u);
        const deliveryError = await loadItem<string>(`confirm-error:${u.id}`).catch(() => "");
        if (deliveryError) setError(deliveryError);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 8000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!helpOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeHelpModal();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [helpOpen]);

  const contact = contactOverride ?? user?.email ?? user?.phone ?? DEFAULT_CONTACT;

  function openHelpModal() {
    setModalView("menu");
    setNextContact("");
    setModalError("");
    setHelpOpen(true);
  }

  function closeHelpModal() {
    setHelpOpen(false);
    setModalView("menu");
    setModalError("");
  }

  async function sendDirectEmail(target: string): Promise<{ ok: boolean; code: string; error?: string }> {
    const generated = randomFiveDigitCode();
    if (!isEmail(target)) {
      return {
        ok: false,
        code: generated,
        error: "L’envoi par SMS n’est pas configuré. Utilise une adresse e-mail pour recevoir le code.",
      };
    }
    const res = await sendConfirmationEmail(target, generated);
    return { ok: res.ok, code: generated, error: res.error };
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setInfo("");

    const cleaned = code.trim();
    if (!/^\d{5}$/.test(cleaned)) {
      setError("Entre le code à 5 chiffres.");
      return;
    }

    setBusy(true);
    try {
      if (user) {
        const result = await verifyConfirmationCode(user.id, cleaned);
        if (!result.ok) {
          setError(result.error ?? "Code invalide.");
          setBusy(false);
          return;
        }
        const onboarded = await loadItem<boolean>(`onboarded:${user.id}`).catch(() => false);
        router.push(onboarded ? "/accueil" : "/bienvenue");
        return;
      }

      if (expectedCode && cleaned !== expectedCode) {
        setError("Ce code ne correspond pas. Vérifie-le ou clique sur « Je n’ai pas reçu le code ».");
        setBusy(false);
        return;
      }

      router.push("/bienvenue");
    } catch {
      setError("Une erreur est survenue. Réessaie.");
      setBusy(false);
    }
  }

  function showEmailSentToast(targetEmail: string) {
    setToast({
      title: "E-mail envoyé",
      body: `Pour confirmer votre adresse e-mail, cliquez sur le bouton Confirmer votre compte dans l’e-mail que nous venons d’envoyer à l’adresse ${targetEmail}. N’oubliez pas de consulter votre dossier de spam.`,
    });
  }

  async function handleResendFromModal() {
    setError("");
    setInfo("");
    setModalError("");
    setModalBusy(true);
    try {
      if (user) {
        const delivery = await issueAndSendConfirmationCode(user);
        await saveItem(
          `confirm-error:${user.id}`,
          delivery.emailSent ? "" : (delivery.error ?? "")
        ).catch(() => {});
        if (!delivery.emailSent) {
          setModalError(delivery.error ?? "Impossible d’envoyer l’e-mail.");
          return;
        }
        closeHelpModal();
        showEmailSentToast(contact);
        return;
      }

      const direct = await sendDirectEmail(contact);
      if (!direct.ok) {
        setModalError(direct.error ?? "Impossible d’envoyer l’e-mail.");
        return;
      }
      setExpectedCode(direct.code);
      closeHelpModal();
      showEmailSentToast(contact);
    } catch {
      setModalError("Impossible d’envoyer un nouveau code. Réessaie.");
    } finally {
      setModalBusy(false);
    }
  }

  async function handleChangeContact(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setModalError("");
    const value = nextContact.trim();

    if (user) {
      setModalBusy(true);
      try {
        const result = await updateUserContact(user.id, value);
        if (!result.ok || !result.user) {
          setModalError(result.error ?? "Coordonnée invalide.");
          setModalBusy(false);
          return;
        }
        setUser(result.user);
        const updatedContact = result.user.email ?? result.user.phone ?? value;
        const delivery = await issueAndSendConfirmationCode(result.user);
        await saveItem(
          `confirm-error:${result.user.id}`,
          delivery.emailSent ? "" : (delivery.error ?? "")
        ).catch(() => {});
        setCode("");
        if (!delivery.emailSent) {
          setError(delivery.error ?? "Impossible d’envoyer l’e-mail.");
          closeHelpModal();
          return;
        }
        setError("");
        closeHelpModal();
        showEmailSentToast(updatedContact);
      } catch {
        setModalError("Impossible de mettre à jour les coordonnées.");
      } finally {
        setModalBusy(false);
      }
      return;
    }

    if (value.includes("@") ? !isEmail(value) : !isPhone(value)) {
      setModalError(
        value.includes("@")
          ? "Entre une adresse e-mail valide."
          : "Entre un numéro de mobile valide (8 chiffres minimum) ou une adresse e-mail."
      );
      return;
    }

    setModalBusy(true);
    try {
      const target = value.includes("@") ? value.toLowerCase() : value;
      setContactOverride(target);
      setCode("");
      const direct = await sendDirectEmail(target);
      if (!direct.ok) {
        setModalError(direct.error ?? "Impossible d’envoyer l’e-mail.");
        return;
      }
      setExpectedCode(direct.code);
      setError("");
      closeHelpModal();
      showEmailSentToast(target);
    } finally {
      setModalBusy(false);
    }
  }

  async function handleLogout() {
    try {
      await logoutUser();
    } catch {
      // ignore
    }
    router.push("/");
  }

  return (
    <div
      className="min-h-screen bg-white px-5 text-[#1C1E21]"
      style={{ fontFamily: `${fbFont.style.fontFamily}, Arial, Helvetica, sans-serif` }}
    >
      <main className="pt-[clamp(48px,7.5vw,88px)] pb-12">
        <div
          className="mx-auto w-full max-w-[536px]"
          style={{ containerType: "inline-size" }}
        >
          <h1
            className="font-semibold tracking-[-0.01em]"
            style={{ fontSize: "max(20px, 4.5cqw)", lineHeight: 1.2 }}
          >
            Entrez le code de confirmation
          </h1>

          <p
            style={{
              fontSize: TEXT,
              lineHeight: 1.35,
              marginTop: "max(6px, 1.2cqw)",
            }}
          >
            Pour confirmer votre compte, entrez le code à 5 chiffres que nous avons envoyé à{" "}
            <span className="font-semibold">{contact}.</span>
          </p>

          <form onSubmit={handleSubmit} style={{ marginTop: "max(18px, 3.6cqw)" }}>
            <input
              type="text"
              inputMode="numeric"
              maxLength={5}
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Code de confirmation"
              aria-label="Code de confirmation"
              className={fieldClass}
              style={fieldStyle}
            />

            {error && (
              <p className="text-[#E41E3F]" style={{ fontSize: TEXT, marginTop: "max(10px, 2cqw)" }}>
                {error}
              </p>
            )}

            {info && (
              <p className="text-[#0064E0]" style={{ fontSize: TEXT, marginTop: "max(10px, 2cqw)" }}>
                {info}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full cursor-pointer bg-[#0064E0] font-medium text-white hover:bg-[#0A72F0] disabled:opacity-70"
              style={{ ...pillStyle, marginTop: "max(20px, 4cqw)" }}
            >
              {busy ? "Vérification..." : "Continuer"}
            </button>

            <button
              type="button"
              onClick={openHelpModal}
              className="w-full cursor-pointer bg-[#F0F2F5] font-medium text-[#1C1E21] hover:bg-[#E4E6EB]"
              style={{ ...pillStyle, marginTop: "max(10px, 2cqw)" }}
            >
              Je n’ai pas reçu le code
            </button>
          </form>
        </div>

        {/* Pied de page */}
        <footer className="mx-auto mt-12 w-full max-w-[780px] text-[13.5px]">
          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
            <span className="text-[#65676B]">Français (France)</span>
            {FOOTER_LANGS.map((lang) => (
              <span
                key={lang}
                className="cursor-pointer font-semibold text-[#55585C] hover:underline"
              >
                {lang}
              </span>
            ))}
          </div>

          <hr className="my-4 border-t border-[#DADDE1]" />

          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {FOOTER_LINKS.map((link) => (
              <span
                key={link}
                className="cursor-pointer font-semibold text-[#55585C] hover:underline"
              >
                {link}
              </span>
            ))}
          </div>
        </footer>
      </main>

      {helpOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="help-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeHelpModal();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4"
        >
          <div
            className={`w-full max-w-[560px] rounded-[24px] bg-white px-6 pt-5 shadow-[0_12px_28px_rgba(0,0,0,0.2)] ${
              modalView === "confirmLogout" ? "pb-6" : "pb-9"
            }`}
          >
            <div className="flex items-center justify-between">
              {modalView !== "menu" ? (
                <button
                  type="button"
                  onClick={() => {
                    setModalView("menu");
                    setModalError("");
                  }}
                  aria-label="Retour"
                  className="-ml-1 flex size-9 cursor-pointer items-center justify-center rounded-full text-[#1C1E21] outline-none hover:bg-[#F2F3F5] focus-visible:ring-2 focus-visible:ring-[#0064E0]"
                >
                  <ChevronLeft className="size-5" strokeWidth={1.8} />
                </button>
              ) : (
                <span />
              )}

              <button
                type="button"
                onClick={closeHelpModal}
                aria-label="Fermer"
                className="-mr-1 flex size-9 cursor-pointer items-center justify-center rounded-full text-[#1C1E21] outline-none hover:bg-[#F2F3F5] focus-visible:ring-2 focus-visible:ring-[#0064E0]"
              >
                <X className="size-5" strokeWidth={1.8} />
              </button>
            </div>

            {modalView === "menu" && (
              <>
                <h2
                  id="help-modal-title"
                  className="mt-2 text-[22px] font-semibold leading-tight tracking-[-0.01em] text-[#1C1E21]"
                >
                  Vous n’avez pas reçu le code ?
                </h2>

                <div className="mt-4 overflow-hidden rounded-[16px] border border-[#E4E6EB] bg-white divide-y divide-[#E4E6EB]">
                  <button
                    type="button"
                    disabled={modalBusy}
                    onClick={handleResendFromModal}
                    className="flex w-full cursor-pointer items-center justify-between px-4 py-4 text-left text-[15px] font-medium text-[#1C1E21] transition-colors hover:bg-[#F2F3F5] disabled:opacity-70"
                  >
                    <span>
                      {modalBusy ? "Envoi en cours..." : "Renvoyer le code de confirmation"}
                    </span>
                    <ChevronRight className="size-5 shrink-0 text-[#1C1E21]" strokeWidth={1.8} />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setNextContact(contact);
                      setModalError("");
                      setModalView("editContact");
                    }}
                    className="flex w-full cursor-pointer items-center justify-between px-4 py-4 text-left text-[15px] font-medium text-[#1C1E21] transition-colors hover:bg-[#F2F3F5]"
                  >
                    <span>Changer de numéro de mobile ou d’adresse e-mail</span>
                    <ChevronRight className="size-5 shrink-0 text-[#1C1E21]" strokeWidth={1.8} />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setModalError("");
                      setModalView("confirmLogout");
                    }}
                    className="flex w-full cursor-pointer items-center justify-between px-4 py-4 text-left text-[15px] font-medium text-[#1C1E21] transition-colors hover:bg-[#F2F3F5]"
                  >
                    <span>Se déconnecter</span>
                    <ChevronRight className="size-5 shrink-0 text-[#1C1E21]" strokeWidth={1.8} />
                  </button>
                </div>

                {modalError && <p className="mt-3 text-sm text-[#E41E3F]">{modalError}</p>}
              </>
            )}

            {modalView === "editContact" && (
              <form onSubmit={handleChangeContact}>
                <h2
                  id="help-modal-title"
                  className="mt-2 text-[22px] font-semibold leading-tight tracking-[-0.01em] text-[#1C1E21]"
                >
                  Changer de coordonnées
                </h2>
                <p className="mt-1.5 text-[14.5px] leading-snug text-[#65676B]">
                  Entrez le nouveau numéro de mobile ou la nouvelle adresse e-mail où envoyer votre
                  code de confirmation.
                </p>

                <input
                  type="text"
                  value={nextContact}
                  onChange={(e) => setNextContact(e.target.value)}
                  placeholder="Numéro de mobile ou adresse e-mail"
                  autoFocus
                  className="mt-4 h-[52px] w-full rounded-[14px] border border-[#CED0D4] bg-white px-4 text-[15px] text-[#1C1E21] placeholder:text-[#65676B] outline-none focus:border-[#0064E0] focus:ring-1 focus:ring-[#0064E0]"
                />

                {modalError && <p className="mt-2.5 text-sm text-[#E41E3F]">{modalError}</p>}

                <button
                  type="submit"
                  disabled={modalBusy}
                  className="mt-5 h-[44px] w-full cursor-pointer rounded-full bg-[#0064E0] text-[15px] font-medium text-white hover:bg-[#0A72F0] disabled:opacity-70"
                >
                  {modalBusy ? "Envoi en cours..." : "Envoyer un nouveau code"}
                </button>
              </form>
            )}

            {modalView === "confirmLogout" && (
              <div>
                <h2
                  id="help-modal-title"
                  className="mt-2.5 text-[22px] font-semibold leading-tight tracking-[-0.01em] text-[#1C1E21]"
                >
                  Se déconnecter de Facebook ?
                </h2>
                <p className="mt-2.5 text-[15px] leading-[1.38] text-[#1C1E21]">
                  Souhaitez-vous vraiment vous déconnecter de Facebook avant de confirmer votre
                  adresse e-mail ? Cette confirmation vous garantit la possibilité de vous
                  connecter à nouveau.
                </p>

                <div className="mt-9 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={closeHelpModal}
                    className="h-[44px] flex-1 cursor-pointer rounded-full bg-[#F0F2F5] text-[15px] font-medium text-[#1C1E21] hover:bg-[#E4E6EB]"
                  >
                    Confirmer le compte
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="h-[44px] flex-1 cursor-pointer rounded-full bg-[#0064E0] text-[15px] font-medium text-white hover:bg-[#0A72F0]"
                  >
                    Se déconnecter
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          onClick={() => setToast(null)}
          className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-40px)] max-w-[1280px] -translate-x-1/2 cursor-pointer rounded-[12px] bg-[#2C2E30] px-5 py-4 text-[14px] leading-[1.45] text-white shadow-[0_6px_20px_rgba(0,0,0,0.28)]"
        >
          <p className="font-normal">{toast.title}</p>
          <p className="text-[#F5F6F7]">{toast.body}</p>
        </div>
      )}
    </div>
  );
}
