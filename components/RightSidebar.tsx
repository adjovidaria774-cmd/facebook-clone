"use client";

import FriendSuggestions from "@/components/FriendSuggestions";

export default function RightSidebar({
  onSelectContact,
}: {
  onSelectContact: (personId: string) => void;
}) {
  return (
    <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-72 shrink-0 overflow-y-auto px-2 py-4 xl:block">
      <FriendSuggestions layout="list" onSelectContact={onSelectContact} />
    </aside>
  );
}
