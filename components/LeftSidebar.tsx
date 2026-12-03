"use client";

import { useState } from "react";
import {
  BarChart2,
  Bookmark,
  Calendar,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Clock,
  Gamepad2,
  Newspaper,
  Sparkles,
  Store,
  Users,
  UsersRound,
} from "lucide-react";
import { MyAvatar, MyName } from "@/components/ProfileProvider";
import type { HomeSection } from "@/components/HomeViews";

const PRIMARY_ITEMS: { id: HomeSection; icon: typeof Users; label: string; color: string }[] = [
  { id: "meta-ai", icon: Sparkles, label: "Meta AI", color: "text-[#8B5CF6]" },
  { id: "friends", icon: Users, label: "Ami(e)s", color: "text-[#0866FF]" },
  { id: "memories", icon: Clock, label: "Souvenirs", color: "text-[#0EA5E9]" },
  { id: "saved", icon: Bookmark, label: "Enregistrements", color: "text-[#A855F7]" },
  { id: "groups", icon: UsersRound, label: "Groupes", color: "text-[#0866FF]" },
  { id: "video", icon: Clapperboard, label: "Reels", color: "text-[#F43F5E]" },
  { id: "home", icon: Newspaper, label: "Fils", color: "text-[#0866FF]" },
  { id: "events", icon: Calendar, label: "Événements", color: "text-[#EF4444]" },
  { id: "ads", icon: BarChart2, label: "Gestionnaire de publicités", color: "text-[#0866FF]" },
  { id: "games", icon: Gamepad2, label: "Jouer à des jeux", color: "text-[#0866FF]" },
];

const EXTRA_ITEMS: { id: HomeSection; icon: typeof Users; label: string; color: string }[] = [
  { id: "groups", icon: Store, label: "Découvrir des pages", color: "text-[#0866FF]" },
];

export default function LeftSidebar({
  activeSection,
  onSelectSection,
}: {
  activeSection: HomeSection;
  onSelectSection: (section: HomeSection) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const items = expanded ? [...PRIMARY_ITEMS, ...EXTRA_ITEMS] : PRIMARY_ITEMS;

  return (
    <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-72 shrink-0 flex-col overflow-y-auto px-2 py-3 lg:flex xl:w-80">
      <ul className="space-y-0.5">
        <li>
          <button
            type="button"
            onClick={() => onSelectSection("profile")}
            className={`flex h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-2 text-left text-[15px] font-medium text-[#050505] transition-colors ${
              activeSection === "profile" ? "bg-[#E4E6EB]" : "hover:bg-[#E4E6EB]/70"
            }`}
          >
            <MyAvatar className="size-9 shrink-0" />
            <span className="truncate font-semibold">
              <MyName full />
            </span>
          </button>
        </li>

        {items.map(({ id, icon: Icon, label, color }) => {
          const active = activeSection === id && label !== "Fils";
          return (
            <li key={label}>
              <button
                type="button"
                onClick={() => onSelectSection(id)}
                className={`flex h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-2 text-left text-[14.5px] font-medium text-[#050505] transition-colors ${
                  active ? "bg-[#E4E6EB]" : "hover:bg-[#E4E6EB]/70"
                }`}
              >
                <span className="flex size-9 shrink-0 items-center justify-center">
                  <Icon className={`size-6 ${color}`} />
                </span>
                <span className="truncate">{label}</span>
              </button>
            </li>
          );
        })}

        <li>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="flex h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-2 text-left text-[14.5px] font-medium text-[#050505] hover:bg-[#E4E6EB]/70"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#E4E6EB]">
              {expanded ? (
                <ChevronUp className="size-5 text-[#050505]" />
              ) : (
                <ChevronDown className="size-5 text-[#050505]" />
              )}
            </span>
            <span>{expanded ? "Voir moins" : "Voir plus"}</span>
          </button>
        </li>
      </ul>

      <p className="mt-auto px-2 pt-6 text-[12px] leading-4 text-[#65676B]">
        Confidentialité · Conditions générales · Publicités · Choix publicitaires · Cookies · Plus
      </p>
    </aside>
  );
}
