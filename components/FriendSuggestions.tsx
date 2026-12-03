"use client";

import { UserPlus } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useSocial } from "@/components/SocialProvider";
import { avatarColor } from "@/lib/avatar";
import type { Person } from "@/lib/people";

function PersonAvatar({ person, className }: { person: Person; className: string }) {
  return (
    <Avatar className={className}>
      <AvatarFallback
        style={{ backgroundColor: avatarColor(person.name) }}
        className="font-semibold text-white"
      >
        {person.name[0]}
      </AvatarFallback>
    </Avatar>
  );
}

export default function FriendSuggestions({
  layout,
  onSelectContact,
}: {
  layout: "cards" | "list";
  onSelectContact?: (personId: string) => void;
}) {
  const { suggestions, friends, addFriend } = useSocial();

  if (layout === "cards") {
    if (suggestions.length === 0) return null;
    return (
      <section className="rounded-xl bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
        <h2 className="pb-2.5 text-[16px] font-semibold text-[#050505]">
          Personnes que vous pouvez connaître
        </h2>
        <div className="flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {suggestions.map((p) => (
            <div
              key={p.id}
              className="flex w-40 shrink-0 flex-col items-center gap-2 rounded-lg border border-[#E4E6EB] bg-white p-3 text-center"
            >
              <PersonAvatar person={p} className="size-16" />
              <div>
                <p className="text-[14.5px] font-semibold text-[#050505]">{p.name}</p>
                <p className="text-xs text-[#65676B]">{p.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => addFriend(p.id)}
                className="flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#EBF5FF] text-[13.5px] font-semibold text-[#0064D1] hover:bg-[#DCEEFF]"
              >
                <UserPlus className="size-4" /> Ajouter
              </button>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <>
      {suggestions.length > 0 && (
        <>
          <h2 className="px-2 pb-2 text-[16px] font-semibold text-[#65676B]">
            Suggestions d’amis
          </h2>
          <ul className="space-y-1">
            {suggestions.map((p) => (
              <li
                key={p.id}
                className="flex items-center gap-2.5 rounded-lg p-2 hover:bg-[#E4E6EB]/70"
              >
                <PersonAvatar person={p} className="size-10 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14.5px] font-medium text-[#050505]">{p.name}</p>
                  <p className="truncate text-xs text-[#65676B]">{p.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => addFriend(p.id)}
                  className="cursor-pointer rounded-lg bg-[#EBF5FF] px-3 py-1.5 text-[13px] font-semibold text-[#0064D1] hover:bg-[#DCEEFF]"
                >
                  Ajouter
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {friends.length > 0 && (
        <>
          <h2 className="px-2 pb-2 pt-4 text-[16px] font-semibold text-[#65676B]">Contacts</h2>
          <ul className="space-y-1">
            {friends.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => onSelectContact?.(p.id)}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg p-2 text-left hover:bg-[#E4E6EB]/70"
                >
                  <span className="relative">
                    <PersonAvatar person={p} className="size-9 shrink-0" />
                    <span className="absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-[#F0F2F5] bg-[#31A24C]" />
                  </span>
                  <span className="truncate text-[14.5px] font-medium text-[#050505]">
                    {p.name}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
