"use client";

import { useRef, useState } from "react";
import { Image as ImageIcon, Plus, X } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useProfile } from "@/components/ProfileProvider";
import { useSocial, type UserStory } from "@/components/SocialProvider";
import { avatarColor } from "@/lib/avatar";

const STORY_BG = [
  { from: "#0866FF", to: "#60A5FA" },
  { from: "#7C3AED", to: "#DB2777" },
  { from: "#059669", to: "#0EA5E9" },
  { from: "#EA580C", to: "#DC2626" },
];

export default function Stories() {
  const { user, photo } = useProfile();
  const { stories, friends, addStory } = useSocial();
  const [modalOpen, setModalOpen] = useState(false);
  const [viewing, setViewing] = useState<UserStory | null>(null);
  const [storyText, setStoryText] = useState("");
  const [storyImage, setStoryImage] = useState<string | undefined>(undefined);
  const [bgIndex, setBgIndex] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => setStoryImage(reader.result as string);
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function publishStory() {
    if (!storyText.trim() && !storyImage) return;
    const bg = STORY_BG[bgIndex];
    addStory(storyText.trim(), bg.from, bg.to, storyImage);
    setStoryText("");
    setStoryImage(undefined);
    setModalOpen(false);
  }

  const friendStories: UserStory[] = friends.map((f) => ({
    id: `friend-${f.id}`,
    author: f.name,
    text: f.posts[0]?.text ?? f.subtitle,
    from: f.from,
    to: f.to,
    createdAt: f.posts[0]?.time ?? "Aujourd’hui",
  }));

  const allStories = [...stories, ...friendStories];

  return (
    <>
      {allStories.length === 0 ? (
        /* Bannière exacte « Créer une story » comme sur la maquette */
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl bg-white px-4 py-3 text-left shadow-[0_1px_2px_rgba(0,0,0,0.1)] transition-colors hover:bg-[#F7F8FA]"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#EBF5FF] text-[#0866FF]">
            <Plus className="size-5" strokeWidth={2.4} />
          </span>
          <div>
            <p className="text-[15px] font-semibold text-[#050505]">Créer une story</p>
            <p className="text-[13px] text-[#65676B]">
              Partagez une photo, une vidéo ou un message
            </p>
          </div>
        </button>
      ) : (
        <div className="flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="relative h-[185px] w-[112px] shrink-0 cursor-pointer overflow-hidden rounded-xl bg-white shadow-[0_1px_2px_rgba(0,0,0,0.12)]"
          >
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt="" className="h-[126px] w-full object-cover" />
            ) : (
              <div className="flex h-[126px] w-full items-center justify-center bg-[#E4E6EB] text-3xl font-bold text-[#65676B]">
                {user.firstName[0]?.toUpperCase()}
              </div>
            )}
            <span className="absolute left-1/2 top-[108px] flex size-9 -translate-x-1/2 items-center justify-center rounded-full border-4 border-white bg-[#0866FF] text-white">
              <Plus className="size-4" strokeWidth={2.6} />
            </span>
            <span className="absolute inset-x-1.5 bottom-2 text-center text-[12.5px] font-semibold text-[#050505]">
              Créer une story
            </span>
          </button>

          {allStories.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setViewing(s)}
              className="relative h-[185px] w-[112px] shrink-0 cursor-pointer overflow-hidden rounded-xl text-left shadow-[0_1px_2px_rgba(0,0,0,0.12)]"
              style={{ background: `linear-gradient(160deg, ${s.from}, ${s.to})` }}
            >
              {s.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.image} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center px-2.5 text-center text-xs font-medium text-white">
                  <span className="line-clamp-4">{s.text}</span>
                </div>
              )}
              <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15" />
              <Avatar className="absolute left-2.5 top-2.5 size-8 ring-[3px] ring-[#0866FF]">
                <AvatarFallback
                  style={{ backgroundColor: avatarColor(s.author) }}
                  className="text-xs font-semibold text-white"
                >
                  {s.author[0]}
                </AvatarFallback>
              </Avatar>
              <span className="absolute inset-x-2 bottom-2 truncate text-[12.5px] font-semibold text-white">
                {s.author}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Modale création de story */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
        >
          <div className="w-full max-w-[440px] rounded-xl bg-white p-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E4E6EB] pb-3">
              <h2 className="text-[18px] font-bold text-[#050505]">Créer une story</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex size-8 cursor-pointer items-center justify-center rounded-full bg-[#E4E6EB] text-[#65676B]"
              >
                <X className="size-4" />
              </button>
            </div>

            <div
              className="mt-4 flex h-56 flex-col items-center justify-center overflow-hidden rounded-xl p-4 text-white"
              style={{
                background: `linear-gradient(150deg, ${STORY_BG[bgIndex].from}, ${STORY_BG[bgIndex].to})`,
              }}
            >
              {storyImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={storyImage} alt="" className="max-h-full rounded-lg object-contain" />
              ) : (
                <textarea
                  value={storyText}
                  onChange={(e) => setStoryText(e.target.value)}
                  placeholder="Écrivez un message pour votre story..."
                  rows={4}
                  className="w-full resize-none bg-transparent text-center text-lg font-semibold text-white placeholder:text-white/75 outline-none"
                />
              )}
            </div>

            <div className="mt-3 flex items-center justify-between">
              <div className="flex gap-2">
                {STORY_BG.map((bg, i) => (
                  <button
                    key={bg.from}
                    type="button"
                    onClick={() => setBgIndex(i)}
                    aria-label="Couleur de fond"
                    className={`size-7 cursor-pointer rounded-full ${
                      bgIndex === i ? "ring-2 ring-[#0866FF] ring-offset-2" : ""
                    }`}
                    style={{ background: `linear-gradient(135deg, ${bg.from}, ${bg.to})` }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#F0F2F5] px-3 py-1.5 text-sm font-medium text-[#050505] hover:bg-[#E4E6EB]"
              >
                <ImageIcon className="size-4 text-[#45BD62]" />
                Photo
              </button>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
            </div>

            <button
              type="button"
              disabled={!storyText.trim() && !storyImage}
              onClick={publishStory}
              className="mt-4 h-10 w-full cursor-pointer rounded-lg bg-[#0866FF] text-[15px] font-semibold text-white hover:bg-[#005CE6] disabled:bg-[#E4E6EB] disabled:text-[#BCC0C4]"
            >
              Partager dans la story
            </button>
          </div>
        </div>
      )}

      {/* Visionneuse de story */}
      {viewing && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setViewing(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex h-[520px] w-full max-w-[340px] flex-col justify-between overflow-hidden rounded-2xl p-4 text-white shadow-2xl"
            style={{ background: `linear-gradient(160deg, ${viewing.from}, ${viewing.to})` }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold">{viewing.author}</p>
                <p className="text-xs text-white/80">{viewing.createdAt}</p>
              </div>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="flex size-8 cursor-pointer items-center justify-center rounded-full bg-black/30 text-white"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="my-auto text-center">
              {viewing.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={viewing.image} alt="" className="mx-auto max-h-80 rounded-lg object-contain" />
              )}
              {viewing.text && <p className="mt-3 text-lg font-semibold">{viewing.text}</p>}
            </div>

            <div />
          </div>
        </div>
      )}
    </>
  );
}
