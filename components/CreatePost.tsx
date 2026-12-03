"use client";

import { useRef, useState } from "react";
import { Image as ImageIcon, Smile, Video, X } from "lucide-react";
import { MyAvatar, useProfile } from "@/components/ProfileProvider";

const MOODS = [
  "😊 se sent heureux(se)",
  "🎉 célèbre une bonne nouvelle",
  "📚 est en train de réviser",
  "🎶 écoute de la musique",
  "🔥 est motivé(e)",
];

type Props = {
  onPublish: (text: string, image?: string, mood?: string) => void;
};

export default function CreatePost({ onPublish }: Props) {
  const { user } = useProfile();
  const [modalOpen, setModalOpen] = useState(false);
  const [text, setText] = useState("");
  const [mood, setMood] = useState("");
  const [showMoodPicker, setShowMoodPicker] = useState(false);
  const [image, setImage] = useState<string | undefined>(undefined);
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImage(reader.result as string);
      setModalOpen(true);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function handlePublish() {
    const clean = text.trim();
    if (!clean && !image && !mood) return;
    onPublish(clean, image, mood || undefined);
    setText("");
    setMood("");
    setShowMoodPicker(false);
    setImage(undefined);
    setModalOpen(false);
  }

  const canPublish = text.trim() !== "" || image !== undefined || mood !== "";

  return (
    <>
      <div className="rounded-xl bg-white px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
        <div className="flex items-center gap-2.5">
          <MyAvatar className="size-10 shrink-0" />
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="h-10 flex-1 cursor-pointer rounded-full bg-[#F0F2F5] px-4 text-left text-[15px] text-[#65676B] transition-colors hover:bg-[#E4E6EB]"
          >
            Quoi de neuf, {user.firstName} ?
          </button>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              aria-label="Vidéo en direct"
              title="Vidéo en direct"
              onClick={() => {
                setMood("🎥 est en direct");
                setModalOpen(true);
              }}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full text-[#F3425F] hover:bg-[#F0F2F5]"
            >
              <Video className="size-6" />
            </button>

            <button
              type="button"
              aria-label="Photo/vidéo"
              title="Photo/vidéo"
              onClick={() => fileRef.current?.click()}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full text-[#45BD62] hover:bg-[#F0F2F5]"
            >
              <ImageIcon className="size-6" />
            </button>

            <button
              type="button"
              aria-label="Humeur/activité"
              title="Humeur/activité"
              onClick={() => {
                setShowMoodPicker(true);
                setModalOpen(true);
              }}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full text-[#F7B928] hover:bg-[#F0F2F5]"
            >
              <Smile className="size-6" />
            </button>
          </div>
        </div>
      </div>

      <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
        >
          <div className="w-full max-w-[500px] rounded-xl bg-white shadow-[0_12px_28px_rgba(0,0,0,0.2)]">
            <div className="relative flex h-14 items-center justify-center border-b border-[#E4E6EB]">
              <h2 className="text-[18px] font-bold text-[#050505]">Créer une publication</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Fermer"
                className="absolute right-3 flex size-9 cursor-pointer items-center justify-center rounded-full bg-[#E4E6EB] text-[#65676B] hover:bg-[#D8DADF]"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-4">
              <div className="flex items-center gap-2.5">
                <MyAvatar className="size-10" />
                <div>
                  <p className="text-[15px] font-semibold text-[#050505]">
                    {user.firstName} {user.lastName}
                    {mood && <span className="font-normal text-[#65676B]"> — {mood}</span>}
                  </p>
                  <span className="inline-block rounded bg-[#E4E6EB] px-2 py-0.5 text-xs font-semibold text-[#050505]">
                    Public
                  </span>
                </div>
              </div>

              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={`Quoi de neuf, ${user.firstName} ?`}
                rows={4}
                autoFocus
                className="mt-3 w-full resize-none border-0 bg-transparent text-[17px] text-[#050505] placeholder:text-[#65676B] outline-none"
              />

              {image && (
                <div className="relative mt-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image}
                    alt="Aperçu"
                    className="max-h-60 w-full rounded-lg border border-[#E4E6EB] object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setImage(undefined)}
                    aria-label="Retirer la photo"
                    className="absolute right-2 top-2 flex size-8 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#050505] shadow hover:bg-white"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              )}

              {showMoodPicker && (
                <div className="mt-2 flex flex-wrap gap-1.5 rounded-lg border border-[#E4E6EB] p-2">
                  {MOODS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMood((cur) => (cur === m ? "" : m))}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium ${
                        mood === m
                          ? "bg-[#EBF5FF] text-[#0866FF]"
                          : "bg-[#F0F2F5] text-[#050505] hover:bg-[#E4E6EB]"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-3 flex items-center justify-between rounded-lg border border-[#CED0D4] px-3 py-2">
                <span className="text-[14px] font-semibold text-[#050505]">
                  Ajouter à votre publication
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    aria-label="Photo"
                    className="flex size-9 cursor-pointer items-center justify-center rounded-full text-[#45BD62] hover:bg-[#F0F2F5]"
                  >
                    <ImageIcon className="size-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMoodPicker((v) => !v)}
                    aria-label="Humeur"
                    className="flex size-9 cursor-pointer items-center justify-center rounded-full text-[#F7B928] hover:bg-[#F0F2F5]"
                  >
                    <Smile className="size-5" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={!canPublish}
                onClick={handlePublish}
                className="mt-4 h-10 w-full cursor-pointer rounded-lg bg-[#0866FF] text-[15px] font-semibold text-white hover:bg-[#005CE6] disabled:cursor-not-allowed disabled:bg-[#E4E6EB] disabled:text-[#BCC0C4]"
              >
                Publier
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
