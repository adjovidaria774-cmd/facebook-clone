"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Camera, ChevronDown, LogOut, Trash2, User as UserIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getCurrentUser, logoutUser, updateUserPhoto, type User } from "@/lib/auth";

type ProfileContextType = {
  user: User;
  photo: string;
  changePhoto: (file: File) => void;
  removePhoto: () => void;
  logout: () => void;
};

const ProfileContext = createContext<ProfileContextType | null>(null);

// Entoure les pages connectées : vérifie qu'une personne est connectée, sinon renvoie vers la connexion
export function ProfileProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    getCurrentUser()
      .then((u) => {
        if (u) setUser(u);
        else router.replace("/");
      })
      .catch(() => router.replace("/"));
  }, [router]);

  if (!user) return <div className="min-h-screen bg-[#F0F2F5]" />;

  function applyPhoto(data: string) {
    if (!user) return;
    setUser({ ...user, photo: data });
    updateUserPhoto(user.id, data).catch(() => {});
  }

  function changePhoto(file: File) {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          applyPhoto(reader.result as string);
          return;
        }
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        applyPhoto(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  function removePhoto() {
    applyPhoto("");
  }

  function logout() {
    logoutUser()
      .catch(() => {})
      .finally(() => router.push("/"));
  }

  return (
    <ProfileContext.Provider
      value={{ user, photo: user.photo ?? "", changePhoto, removePhoto, logout }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile(): ProfileContextType {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile doit être utilisé dans ProfileProvider");
  return ctx;
}

export function MyName({ full = false }: { full?: boolean }) {
  const { user } = useProfile();
  return <>{full ? `${user.firstName} ${user.lastName}` : user.firstName}</>;
}

export function MyAvatar({
  className = "size-10",
  editable = false,
  headerMenu = false,
  onOpenProfile,
}: {
  className?: string;
  editable?: boolean;
  headerMenu?: boolean;
  onOpenProfile?: () => void;
}) {
  const { user, photo, changePhoto, removePhoto, logout } = useProfile();
  const fileRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);

  const face = (
    <Avatar className={className}>
      {photo && <AvatarImage src={photo} alt="Ma photo de profil" />}
      <AvatarFallback className="bg-[#BCC0C4] font-semibold text-white">
        {user.firstName[0]?.toUpperCase()}
      </AvatarFallback>
    </Avatar>
  );

  if (!editable && !headerMenu) return face;

  const itemClass =
    "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[14.5px] font-medium text-[#050505] hover:bg-[#F0F2F5]";

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        aria-label="Menu du compte"
        title="Compte"
        onClick={() => setOpen((v) => !v)}
        className="relative cursor-pointer rounded-full outline-none"
      >
        {face}
        {headerMenu && (
          <span className="absolute -bottom-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full border-2 border-white bg-[#E4E6EB] text-[#050505]">
            <ChevronDown className="size-2.5" strokeWidth={2.6} />
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border border-[#E4E6EB] bg-white p-2 shadow-[0_12px_28px_rgba(0,0,0,0.18)]">
            <div className="mb-1.5 flex items-center gap-3 rounded-lg p-2">
              {face}
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold text-[#050505]">
                  {user.firstName} {user.lastName}
                </p>
                <p className="truncate text-xs text-[#65676B]">
                  {user.email ?? user.phone ?? "Compte Facebook"}
                </p>
              </div>
            </div>

            <div className="my-1 border-t border-[#E4E6EB]" />

            {onOpenProfile && (
              <button
                type="button"
                className={itemClass}
                onClick={() => {
                  setOpen(false);
                  onOpenProfile();
                }}
              >
                <UserIcon className="size-4 text-[#65676B]" />
                Voir mon profil
              </button>
            )}

            <button
              type="button"
              className={itemClass}
              onClick={() => {
                setOpen(false);
                fileRef.current?.click();
              }}
            >
              <Camera className="size-4 text-[#65676B]" />
              {photo ? "Changer la photo de profil" : "Ajouter une photo de profil"}
            </button>

            {photo && (
              <button
                type="button"
                className={`${itemClass} text-[#E41E3F]`}
                onClick={() => {
                  setOpen(false);
                  removePhoto();
                }}
              >
                <Trash2 className="size-4" />
                Supprimer la photo
              </button>
            )}

            {headerMenu && (
              <>
                <div className="my-1 border-t border-[#E4E6EB]" />
                <button
                  type="button"
                  className={itemClass}
                  onClick={() => {
                    setOpen(false);
                    logout();
                  }}
                >
                  <LogOut className="size-4 text-[#65676B]" />
                  Se déconnecter
                </button>
              </>
            )}
          </div>
        </>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) changePhoto(file);
          e.target.value = "";
        }}
      />
    </span>
  );
}
