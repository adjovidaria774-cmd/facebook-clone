"use client";

import { X } from "lucide-react";

function MonitorProfileIllustration() {
  return (
    <svg width="64" height="58" viewBox="0 0 64 58" fill="none" aria-hidden="true">
      {/* Écran */}
      <rect x="8" y="4" width="48" height="36" rx="4" fill="#3A3B3C" />
      <rect x="11" y="7" width="42" height="30" rx="2" fill="#FFFFFF" />
      {/* Carte profil à l'intérieur */}
      <rect x="15" y="12" width="14" height="19" rx="2" fill="#E4E6EB" />
      <circle cx="22" cy="18" r="3.2" fill="#BCC0C4" />
      <path d="M17.5 27c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4" fill="#BCC0C4" />
      {/* Lignes à droite */}
      <rect x="33" y="13" width="16" height="4" rx="2" fill="#0866FF" />
      <rect x="33" y="20" width="14" height="3.5" rx="1.75" fill="#42B72A" />
      <rect x="33" y="26.5" width="11" height="3" rx="1.5" fill="#E4E6EB" />
      {/* Pied du moniteur */}
      <rect x="27" y="40" width="10" height="7" fill="#B0B3B8" />
      <rect x="21" y="47" width="22" height="3.5" rx="1.75" fill="#8A8D91" />
    </svg>
  );
}

export default function RememberPasswordCard({
  onOk,
  onLater,
}: {
  onOk: () => void;
  onLater: () => void;
}) {
  return (
    <section className="rounded-xl bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
      <div className="relative flex items-start justify-between">
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none" aria-label="Facebook">
          <circle cx="18" cy="18" r="18" fill="#0866FF" />
          <path
            d="M20.2 35.8V23.2h4.2l.7-4.9h-4.9v-3.1c0-1.4.4-2.4 2.4-2.4h2.6V8.4c-.5-.1-2-.2-3.8-.2-3.7 0-6.3 2.3-6.3 6.5v3.6h-4.2v4.9h4.2v12.5a18.2 18.2 0 0 0 5.1.1Z"
            fill="#FFFFFF"
          />
        </svg>

        <div className="pt-1">
          <MonitorProfileIllustration />
        </div>

        <button
          type="button"
          onClick={onLater}
          aria-label="Fermer"
          className="flex size-8 cursor-pointer items-center justify-center rounded-full text-[#65676B] hover:bg-[#F0F2F5]"
        >
          <X className="size-5" />
        </button>
      </div>

      <h2 className="mt-2 text-[17px] font-bold text-[#050505]">
        Se souvenir du mot de passe
      </h2>
      <p className="mt-1 text-[14.5px] leading-[1.35] text-[#65676B]">
        Lors de votre prochaine connexion sur ce navigateur, il vous suffira de cliquer sur votre
        photo de profil au lieu de taper un mot de passe.
      </p>

      <div className="mt-3.5 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onOk}
          className="h-9 cursor-pointer rounded-lg bg-[#EBF5FF] text-[14.5px] font-semibold text-[#0064D1] transition-colors hover:bg-[#DCEEFF]"
        >
          OK
        </button>
        <button
          type="button"
          onClick={onLater}
          className="h-9 cursor-pointer rounded-lg bg-[#E4E6EB] text-[14.5px] font-semibold text-[#050505] transition-colors hover:bg-[#D8DADF]"
        >
          Plus tard
        </button>
      </div>
    </section>
  );
}
