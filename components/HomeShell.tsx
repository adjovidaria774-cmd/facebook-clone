"use client";

import { useState } from "react";
import { SquarePen } from "lucide-react";
import Navbar from "@/components/Navbar";
import LeftSidebar from "@/components/LeftSidebar";
import RightSidebar from "@/components/RightSidebar";
import Feed from "@/components/Feed";
import HomeViews, { type HomeSection } from "@/components/HomeViews";
import MessengerWidget from "@/components/MessengerWidget";

export default function HomeShell() {
  const [activeSection, setActiveSection] = useState<HomeSection>("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [messengerOpen, setMessengerOpen] = useState(false);
  const [chatPersonId, setChatPersonId] = useState<string | null>(null);

  function openChatWith(personId?: string) {
    if (personId) setChatPersonId(personId);
    setMessengerOpen(true);
  }

  return (
    <div className="min-h-screen bg-[#F0F2F5] text-[#050505]">
      <Navbar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onToggleMessenger={() => setMessengerOpen((v) => !v)}
      />

      <div className="mx-auto flex max-w-[1600px] justify-between gap-2 px-2 sm:px-4">
        <LeftSidebar activeSection={activeSection} onSelectSection={setActiveSection} />

        <main className="mx-auto w-full min-w-0 max-w-[680px] py-4">
          {activeSection === "home" ? (
            <Feed searchQuery={searchQuery} />
          ) : (
            <HomeViews
              section={activeSection}
              onBackHome={() => setActiveSection("home")}
              onOpenChat={(id) => openChatWith(id)}
            />
          )}
        </main>

        <RightSidebar onSelectContact={(id) => openChatWith(id)} />
      </div>

      {!messengerOpen && (
        <button
          type="button"
          aria-label="Nouveau message"
          title="Nouveau message"
          onClick={() => openChatWith()}
          className="fixed bottom-4 right-4 z-40 flex size-12 cursor-pointer items-center justify-center rounded-full border border-[#E4E6EB] bg-white text-[#050505] shadow-[0_2px_12px_rgba(0,0,0,0.18)] transition-colors hover:bg-[#F2F3F5]"
        >
          <SquarePen className="size-5" />
        </button>
      )}

      <MessengerWidget
        open={messengerOpen}
        activePersonId={chatPersonId}
        onSelectPerson={(id) => setChatPersonId(id)}
        onClose={() => setMessengerOpen(false)}
      />
    </div>
  );
}
