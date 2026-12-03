"use client";

import { useState } from "react";
import {
  Bell,
  Bookmark,
  CheckCheck,
  Gamepad2,
  Grid3x3,
  Home,
  MessageCircle,
  Search,
  Tv,
  Users,
  UsersRound,
} from "lucide-react";
import { MyAvatar } from "@/components/ProfileProvider";
import { useSocial } from "@/components/SocialProvider";
import type { HomeSection } from "@/components/HomeViews";

const NAV_TABS: { id: HomeSection; icon: typeof Home; label: string }[] = [
  { id: "home", icon: Home, label: "Accueil" },
  { id: "friends", icon: Users, label: "Ami(e)s" },
  { id: "video", icon: Tv, label: "Vidéo" },
  { id: "groups", icon: UsersRound, label: "Groupes" },
  { id: "games", icon: Gamepad2, label: "Jeux" },
];

export default function Navbar({
  activeSection,
  onSelectSection,
  searchQuery,
  onSearchChange,
  onToggleMessenger,
}: {
  activeSection: HomeSection;
  onSelectSection: (section: HomeSection) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onToggleMessenger: () => void;
}) {
  const { notifications, markAllNotificationsRead } = useSocial();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between bg-white px-4 shadow-[0_1px_2px_rgba(0,0,0,0.1)] md:grid md:grid-cols-[1fr_auto_1fr]">
      {/* Gauche : logo rond bleu + recherche */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Accueil Facebook"
          onClick={() => {
            onSelectSection("home");
            onSearchChange("");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="cursor-pointer rounded-full"
        >
          <svg width="40" height="40" viewBox="0 0 36 36" fill="none">
            <circle cx="18" cy="18" r="18" fill="#0866FF" />
            <path
              d="M20.2 35.8V23.2h4.2l.7-4.9h-4.9v-3.1c0-1.4.4-2.4 2.4-2.4h2.6V8.4c-.5-.1-2-.2-3.8-.2-3.7 0-6.3 2.3-6.3 6.5v3.6h-4.2v4.9h4.2v12.5a18.2 18.2 0 0 0 5.1.1Z"
              fill="#FFFFFF"
            />
          </svg>
        </button>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#65676B]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
              if (activeSection !== "home") onSelectSection("home");
            }}
            placeholder="Rechercher sur Facebook"
            className="h-10 w-10 rounded-full bg-[#F0F2F5] pl-9 pr-3 text-[14.5px] text-[#050505] placeholder:text-transparent outline-none focus:w-52 focus:placeholder:text-[#65676B] md:w-60 md:focus:w-64 md:placeholder:text-[#65676B]"
          />
        </div>
      </div>

      {/* Centre : 5 onglets (Accueil, Ami(e)s, Vidéo, Groupes, Jeux) */}
      <nav className="hidden h-full items-center gap-1 md:flex">
        {NAV_TABS.map(({ id, icon: Icon, label }) => {
          const isActive = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              aria-label={label}
              title={label}
              onClick={() => onSelectSection(id)}
              className={`relative flex h-12 w-16 cursor-pointer items-center justify-center rounded-lg transition-colors lg:w-24 ${
                isActive ? "text-[#0866FF]" : "text-[#65676B] hover:bg-[#F0F2F5]"
              }`}
            >
              <Icon className="size-6" strokeWidth={isActive ? 2.2 : 1.9} />
              {isActive && (
                <span className="absolute -bottom-1 h-[3px] w-full rounded-t bg-[#0866FF]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Droite : Trouver vos ami(e)s + Menu + Messenger + Notifications + Profil */}
      <div className="flex items-center gap-2 md:justify-self-end">
        <button
          type="button"
          onClick={() => onSelectSection("friends")}
          className={`hidden cursor-pointer rounded-full px-3.5 py-2 text-[14px] font-semibold transition-colors sm:inline-flex ${
            activeSection === "friends"
              ? "bg-[#EBF5FF] text-[#0866FF]"
              : "bg-[#E4E6EB] text-[#050505] hover:bg-[#D8DADF]"
          }`}
        >
          Trouver vos ami(e)s
        </button>

        {/* Bouton Menu grille */}
        <div className="relative">
          <button
            type="button"
            aria-label="Menu"
            title="Menu"
            onClick={() => {
              setMenuOpen((v) => !v);
              setNotifOpen(false);
            }}
            className={`flex size-10 cursor-pointer items-center justify-center rounded-full transition-colors ${
              menuOpen
                ? "bg-[#EBF5FF] text-[#0866FF]"
                : "bg-[#E4E6EB] text-[#050505] hover:bg-[#D8DADF]"
            }`}
          >
            <Grid3x3 className="size-5" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-full z-40 mt-2 w-64 rounded-xl border border-[#E4E6EB] bg-white p-2 shadow-[0_12px_28px_rgba(0,0,0,0.18)]">
                <p className="px-2.5 py-1.5 text-[16px] font-bold text-[#050505]">Menu</p>
                {[
                  { id: "home" as HomeSection, icon: Home, label: "Fil d’actualité" },
                  { id: "friends" as HomeSection, icon: Users, label: "Ami(e)s" },
                  { id: "video" as HomeSection, icon: Tv, label: "Vidéo & Reels" },
                  { id: "groups" as HomeSection, icon: UsersRound, label: "Groupes" },
                  { id: "saved" as HomeSection, icon: Bookmark, label: "Enregistrements" },
                  { id: "games" as HomeSection, icon: Gamepad2, label: "Jeux" },
                ].map(({ id, icon: Icon, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onSelectSection(id);
                    }}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-left text-[14.5px] font-medium text-[#050505] hover:bg-[#F0F2F5]"
                  >
                    <Icon className="size-5 text-[#0866FF]" />
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Bouton Messenger */}
        <button
          type="button"
          aria-label="Messenger"
          title="Messenger"
          onClick={() => {
            setMenuOpen(false);
            setNotifOpen(false);
            onToggleMessenger();
          }}
          className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-[#E4E6EB] text-[#050505] transition-colors hover:bg-[#D8DADF]"
        >
          <MessageCircle className="size-5" />
        </button>

        {/* Bouton Notifications */}
        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            title="Notifications"
            onClick={() => {
              setNotifOpen((v) => !v);
              setMenuOpen(false);
            }}
            className={`relative flex size-10 cursor-pointer items-center justify-center rounded-full transition-colors ${
              notifOpen
                ? "bg-[#EBF5FF] text-[#0866FF]"
                : "bg-[#E4E6EB] text-[#050505] hover:bg-[#D8DADF]"
            }`}
          >
            <Bell className="size-5" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 rounded-full bg-[#E41E3F] px-1.5 text-[11px] font-bold leading-5 text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
              <div className="absolute right-0 top-full z-40 mt-2 w-80 rounded-xl border border-[#E4E6EB] bg-white p-3 shadow-[0_12px_28px_rgba(0,0,0,0.18)]">
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="text-[18px] font-bold text-[#050505]">Notifications</h2>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#0866FF] hover:underline"
                    >
                      <CheckCheck className="size-3.5" /> Tout lire
                    </button>
                  )}
                </div>

                <ul className="max-h-72 space-y-1 overflow-y-auto">
                  {notifications.map((n) => (
                    <li
                      key={n.id}
                      className={`rounded-lg p-2.5 text-[13.5px] ${
                        n.read ? "text-[#65676B]" : "bg-[#EBF5FF]/70 font-medium text-[#050505]"
                      }`}
                    >
                      <p>{n.text}</p>
                      <p className="mt-0.5 text-xs text-[#0866FF]">{n.time}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>

        <MyAvatar
          headerMenu
          className="size-10"
          onOpenProfile={() => onSelectSection("profile")}
        />
      </div>
    </header>
  );
}
