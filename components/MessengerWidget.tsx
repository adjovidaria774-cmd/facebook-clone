"use client";

import { useState } from "react";
import { Send, X } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useSocial } from "@/components/SocialProvider";
import { avatarColor } from "@/lib/avatar";
import { PEOPLE } from "@/lib/people";

export default function MessengerWidget({
  open,
  activePersonId,
  onSelectPerson,
  onClose,
}: {
  open: boolean;
  activePersonId: string | null;
  onSelectPerson: (id: string) => void;
  onClose: () => void;
}) {
  const { friends, messages, sendMessage } = useSocial();
  const [draft, setDraft] = useState("");

  if (!open) return null;

  const contacts = friends.length > 0 ? friends : PEOPLE.slice(0, 4);
  const current = contacts.find((c) => c.id === activePersonId) ?? contacts[0];
  const thread = current ? (messages[current.id] ?? []) : [];

  function handleSend() {
    if (!current || !draft.trim()) return;
    sendMessage(current.id, draft);
    setDraft("");
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex h-[410px] w-[330px] flex-col overflow-hidden rounded-xl border border-[#E4E6EB] bg-white shadow-[0_12px_28px_rgba(0,0,0,0.22)]">
      {/* En-tête */}
      <div className="flex items-center justify-between border-b border-[#E4E6EB] px-3 py-2.5">
        <div className="flex items-center gap-2">
          {current && (
            <Avatar className="size-8">
              <AvatarFallback
                style={{ backgroundColor: avatarColor(current.name) }}
                className="text-xs font-semibold text-white"
              >
                {current.name[0]}
              </AvatarFallback>
            </Avatar>
          )}
          <div>
            <p className="text-[14px] font-semibold text-[#050505]">
              {current ? current.name : "Messenger"}
            </p>
            <p className="text-[11px] text-[#31A24C]">En ligne</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer Messenger"
          className="flex size-8 cursor-pointer items-center justify-center rounded-full text-[#65676B] hover:bg-[#F0F2F5]"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Sélecteur rapide de contact */}
      <div className="flex gap-1.5 overflow-x-auto border-b border-[#E4E6EB] px-2.5 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {contacts.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => onSelectPerson(c.id)}
            className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium ${
              current?.id === c.id
                ? "bg-[#EBF5FF] text-[#0866FF]"
                : "bg-[#F0F2F5] text-[#050505] hover:bg-[#E4E6EB]"
            }`}
          >
            {c.name.split(" ")[0]}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {thread.length === 0 ? (
          <p className="mt-10 text-center text-xs text-[#65676B]">
            Dites bonjour à {current?.name.split(" ")[0]} 👋
          </p>
        ) : (
          thread.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.sender === "me" ? "justify-end" : "justify-start"}`}
            >
              <span
                className={`max-w-[78%] rounded-2xl px-3 py-1.5 text-[13.5px] ${
                  m.sender === "me"
                    ? "bg-[#0866FF] text-white"
                    : "bg-[#F0F2F5] text-[#050505]"
                }`}
              >
                {m.text}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Saisie */}
      <div className="flex items-center gap-2 border-t border-[#E4E6EB] p-2.5">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Aa"
          className="h-9 flex-1 rounded-full bg-[#F0F2F5] px-3.5 text-sm text-[#050505] outline-none"
        />
        <button
          type="button"
          onClick={handleSend}
          aria-label="Envoyer"
          className="flex size-9 cursor-pointer items-center justify-center rounded-full text-[#0866FF] hover:bg-[#F0F2F5]"
        >
          <Send className="size-4" />
        </button>
      </div>
    </div>
  );
}
