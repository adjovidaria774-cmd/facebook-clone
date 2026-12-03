"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useProfile } from "@/components/ProfileProvider";
import { saveItem } from "@/lib/db";

function FacebookCircleLogo({ size = 72 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-label="Facebook"
    >
      <circle cx="18" cy="18" r="18" fill="#0866FF" />
      <path
        d="M20.2 35.8V23.2h4.2l.7-4.9h-4.9v-3.1c0-1.4.4-2.4 2.4-2.4h2.6V8.4c-.5-.1-2-.2-3.8-.2-3.7 0-6.3 2.3-6.3 6.5v3.6h-4.2v4.9h4.2v12.5a18.2 18.2 0 0 0 5.1.1Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function MetaWordmark() {
  return (
    <div className="flex items-center gap-1.5 text-[#0866FF]">
      <svg width="24" height="16" viewBox="0 0 28 18" fill="none" aria-hidden="true">
        <path
          d="M7.6 2.5C4.5 2.5 2.2 5.4 2.2 9c0 3.4 2.1 6.3 5 6.3 2.1 0 3.7-1.4 5.5-4.3l1.3-2.1 1.3 2.1c1.8 2.9 3.4 4.3 5.5 4.3 2.9 0 5-2.9 5-6.3 0-3.6-2.3-6.5-5.4-6.5-2.3 0-4.1 1.5-5.9 4.5l-.5.8-.5-.8C11.7 4 9.9 2.5 7.6 2.5Z"
          stroke="#0866FF"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-sans text-[19px] font-semibold tracking-tight">Meta</span>
    </div>
  );
}

export default function WelcomeSplash() {
  const router = useRouter();
  const { user } = useProfile();

  useEffect(() => {
    let active = true;
    if (user.verified === false) {
      router.replace("/confirmation");
      return;
    }

    saveItem(`onboarded:${user.id}`, true).catch(() => {});

    const timer = window.setTimeout(() => {
      if (active) router.replace("/accueil");
    }, 1800);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [user.id, user.verified, router]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-between bg-[#F0F2F5] px-6 py-8">
      <div />

      <div className="flex flex-col items-center text-center">
        <FacebookCircleLogo size={72} />
        <h1 className="mt-5 font-serif text-[25px] font-normal tracking-[-0.01em] text-[#050505]">
          Bienvenue sur Facebook, {user.firstName}
        </h1>
      </div>

      <div className="flex flex-col items-center gap-0.5 pb-2">
        <span className="font-sans text-[13px] text-[#65676B]">from</span>
        <MetaWordmark />
      </div>
    </main>
  );
}
