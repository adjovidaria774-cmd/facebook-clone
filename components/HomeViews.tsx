"use client";

import { useState } from "react";
import {
  Bookmark,
  Calendar,
  Check,
  Clock,
  Gamepad2,
  Play,
  Sparkles,
  UserMinus,
  UserPlus,
  UsersRound,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import PostCard from "@/components/PostCard";
import { MyAvatar, useProfile } from "@/components/ProfileProvider";
import { useSocial } from "@/components/SocialProvider";
import { avatarColor } from "@/lib/avatar";

export type HomeSection =
  | "home"
  | "friends"
  | "video"
  | "groups"
  | "games"
  | "saved"
  | "memories"
  | "events"
  | "profile"
  | "meta-ai"
  | "ads";

const GROUPS = [
  { id: "cuisine-benin", name: "Cuisine du Bénin & d’Afrique", members: "48 K membres" },
  { id: "tech-dev", name: "Développeurs Web & Next.js", members: "24 K membres" },
  { id: "etudes-revision", name: "Mémo Études & Entraide Examens", members: "61 K membres" },
  { id: "musique-afro", name: "Afro Vibes & Concerts", members: "105 K membres" },
];

const VIDEOS = [
  {
    id: "v1",
    title: "Réviser un chapitre en 20 minutes avec la méthode des fiches",
    author: "Mémo Études",
    views: "128 K vues",
    duration: "03:42",
    from: "#1D4ED8",
    to: "#0EA5E9",
  },
  {
    id: "v2",
    title: "Ambiance acoustique : sessions guitare & voix du soir",
    author: "Afro Vibes & Musique",
    views: "84 K vues",
    duration: "05:18",
    from: "#7C3AED",
    to: "#DB2777",
  },
];

const EVENTS = [
  { id: "e1", title: "Salon Tech & Innovation", date: "Sam. 12 déc. à 10:00", place: "Cotonou" },
  { id: "e2", title: "Concert Live de fin d’année", date: "Ven. 18 déc. à 20:00", place: "Palais des Congrès" },
];

export default function HomeViews({
  section,
  onBackHome,
  onOpenChat,
}: {
  section: Exclude<HomeSection, "home">;
  onBackHome: () => void;
  onOpenChat: (personId: string) => void;
}) {
  const { user } = useProfile();
  const {
    posts,
    friends,
    suggestions,
    savedPostIds,
    followedAuthors,
    joinedGroups,
    addFriend,
    removeFriend,
    toggleGroup,
    toggleLike,
    addComment,
    sharePost,
    toggleSavePost,
    toggleFollowAuthor,
    deletePost,
  } = useSocial();

  const [playingId, setPlayingId] = useState<string | null>(null);
  const [goingEvents, setGoingEvents] = useState<string[]>([]);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiReplies, setAiReplies] = useState<{ q: string; a: string }[]>([]);
  const [clicksCount, setClicksCount] = useState(0);

  if (section === "friends") {
    return (
      <div className="space-y-4">
        <section className="rounded-xl bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
          <h1 className="text-[20px] font-bold text-[#050505]">Suggestions d’ami(e)s</h1>
          {suggestions.length === 0 ? (
            <p className="mt-2 text-[14.5px] text-[#65676B]">
              Vous avez déjà ajouté toutes les suggestions disponibles.
            </p>
          ) : (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {suggestions.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 rounded-xl border border-[#E4E6EB] p-3"
                >
                  <Avatar className="size-14 shrink-0">
                    <AvatarFallback
                      style={{ backgroundColor: avatarColor(p.name) }}
                      className="text-lg font-semibold text-white"
                    >
                      {p.name[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-[#050505]">{p.name}</p>
                    <p className="truncate text-xs text-[#65676B]">{p.subtitle}</p>
                    <button
                      type="button"
                      onClick={() => addFriend(p.id)}
                      className="mt-2 flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0866FF] text-xs font-semibold text-white hover:bg-[#005CE6]"
                    >
                      <UserPlus className="size-3.5" /> Ajouter
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
          <h2 className="text-[18px] font-bold text-[#050505]">
            Vos ami(e)s ({friends.length})
          </h2>
          {friends.length === 0 ? (
            <p className="mt-2 text-[14.5px] text-[#65676B]">
              Aucun ami ajouté pour le moment. Ajoutez des personnes ci-dessus !
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {friends.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-[#E4E6EB] p-3"
                >
                  <div className="flex items-center gap-3">
                    <Avatar className="size-11">
                      <AvatarFallback
                        style={{ backgroundColor: avatarColor(p.name) }}
                        className="font-semibold text-white"
                      >
                        {p.name[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-[#050505]">{p.name}</p>
                      <p className="text-xs text-[#65676B]">{p.subtitle}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenChat(p.id)}
                      className="cursor-pointer rounded-lg bg-[#EBF5FF] px-3 py-1.5 text-xs font-semibold text-[#0064D1] hover:bg-[#DCEEFF]"
                    >
                      Message
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFriend(p.id)}
                      aria-label="Retirer"
                      className="cursor-pointer rounded-lg bg-[#E4E6EB] px-2.5 py-1.5 text-xs font-semibold text-[#050505] hover:bg-[#D8DADF]"
                    >
                      <UserMinus className="size-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    );
  }

  if (section === "video") {
    return (
      <div className="space-y-4">
        <div className="rounded-xl bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
          <h1 className="text-[20px] font-bold text-[#050505]">Vidéo & Reels</h1>
          <p className="text-sm text-[#65676B]">Cliquez sur une vidéo pour lancer l’aperçu.</p>
        </div>
        {VIDEOS.map((v) => {
          const isPlaying = playingId === v.id;
          return (
            <article
              key={v.id}
              className="overflow-hidden rounded-xl bg-white shadow-[0_1px_2px_rgba(0,0,0,0.1)]"
            >
              <div className="p-4 pb-2">
                <p className="font-semibold text-[#050505]">{v.author}</p>
                <p className="mt-1 text-[15px] text-[#050505]">{v.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setPlayingId(isPlaying ? null : v.id)}
                className="relative flex h-64 w-full cursor-pointer flex-col items-center justify-center text-white"
                style={{ background: `linear-gradient(135deg, ${v.from}, ${v.to})` }}
              >
                <span className="flex size-16 items-center justify-center rounded-full bg-black/45">
                  <Play className={`size-8 ${isPlaying ? "animate-pulse" : ""}`} />
                </span>
                <span className="mt-3 text-sm font-medium">
                  {isPlaying ? "Lecture en cours... (cliquez pour mettre en pause)" : `${v.views} · ${v.duration}`}
                </span>
              </button>
            </article>
          );
        })}
      </div>
    );
  }

  if (section === "groups") {
    return (
      <section className="rounded-xl bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
        <h1 className="text-[20px] font-bold text-[#050505]">Groupes</h1>
        <p className="mt-0.5 text-sm text-[#65676B]">
          Rejoignez des communautés selon vos centres d’intérêt.
        </p>
        <div className="mt-4 space-y-3">
          {GROUPS.map((g) => {
            const joined = joinedGroups.includes(g.id);
            return (
              <div
                key={g.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#E4E6EB] p-3"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-[#EBF5FF] text-[#0866FF]">
                    <UsersRound className="size-6" />
                  </span>
                  <div>
                    <p className="font-semibold text-[#050505]">{g.name}</p>
                    <p className="text-xs text-[#65676B]">{g.members}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleGroup(g.id)}
                  className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                    joined
                      ? "bg-[#E4E6EB] text-[#050505] hover:bg-[#D8DADF]"
                      : "bg-[#0866FF] text-white hover:bg-[#005CE6]"
                  }`}
                >
                  {joined ? "Membre" : "Rejoindre"}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  if (section === "games") {
    return (
      <section className="rounded-xl bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
        <div className="flex items-center gap-2.5">
          <Gamepad2 className="size-7 text-[#0866FF]" />
          <h1 className="text-[20px] font-bold text-[#050505]">Jeux rapides</h1>
        </div>
        <p className="mt-2 text-sm text-[#65676B]">
          Mini-défi instantané : combien de clics en détente ?
        </p>
        <div className="mt-4 flex items-center justify-between rounded-xl bg-[#F0F2F5] p-4">
          <div>
            <p className="text-sm text-[#65676B]">Score actuel</p>
            <p className="text-3xl font-bold text-[#0866FF]">{clicksCount}</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setClicksCount((c) => c + 1)}
              className="cursor-pointer rounded-lg bg-[#0866FF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#005CE6]"
            >
              +1 Point
            </button>
            <button
              type="button"
              onClick={() => setClicksCount(0)}
              className="cursor-pointer rounded-lg bg-[#E4E6EB] px-3 py-2 text-sm font-semibold text-[#050505] hover:bg-[#D8DADF]"
            >
              Réinitialiser
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (section === "saved") {
    const savedPosts = posts.filter((p) => savedPostIds.includes(p.id));
    return (
      <div className="space-y-4">
        <div className="rounded-xl bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
          <div className="flex items-center gap-2">
            <Bookmark className="size-6 text-[#A855F7]" />
            <h1 className="text-[20px] font-bold text-[#050505]">Enregistrements</h1>
          </div>
          <p className="mt-1 text-sm text-[#65676B]">
            Retrouvez ici les publications enregistrées via le menu « ••• ».
          </p>
        </div>

        {savedPosts.length === 0 ? (
          <div className="rounded-xl bg-white p-6 text-center text-sm text-[#65676B] shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
            Aucune publication enregistrée pour l’instant.
          </div>
        ) : (
          savedPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              saved
              followed={followedAuthors.includes(post.author)}
              onLike={toggleLike}
              onComment={addComment}
              onShare={sharePost}
              onToggleSave={toggleSavePost}
              onToggleFollow={toggleFollowAuthor}
              onDelete={deletePost}
            />
          ))
        )}
      </div>
    );
  }

  if (section === "profile") {
    const myPosts = posts.filter((p) => p.mine);
    return (
      <div className="space-y-4">
        <section className="overflow-hidden rounded-xl bg-white shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
          <div className="h-36 bg-gradient-to-r from-[#0866FF] to-[#60A5FA]" />
          <div className="px-5 pb-5">
            <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                <div className="rounded-full border-4 border-white bg-white">
                  <MyAvatar editable className="size-24" />
                </div>
                <div className="pb-1">
                  <h1 className="text-2xl font-bold text-[#050505]">
                    {user.firstName} {user.lastName}
                  </h1>
                  <p className="text-sm text-[#65676B]">
                    {friends.length} ami(e){friends.length > 1 ? "s" : ""} ·{" "}
                    {user.email ?? user.phone}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onBackHome}
                className="cursor-pointer rounded-lg bg-[#E4E6EB] px-4 py-2 text-sm font-semibold text-[#050505] hover:bg-[#D8DADF]"
              >
                Retour au fil
              </button>
            </div>
          </div>
        </section>

        {myPosts.length === 0 ? (
          <div className="rounded-xl bg-white p-6 text-center text-sm text-[#65676B] shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
            Vous n’avez pas encore publié de statut.
          </div>
        ) : (
          myPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              saved={savedPostIds.includes(post.id)}
              onLike={toggleLike}
              onComment={addComment}
              onShare={sharePost}
              onToggleSave={toggleSavePost}
              onDelete={deletePost}
            />
          ))
        )}
      </div>
    );
  }

  if (section === "events") {
    return (
      <section className="rounded-xl bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
        <div className="flex items-center gap-2">
          <Calendar className="size-6 text-[#EF4444]" />
          <h1 className="text-[20px] font-bold text-[#050505]">Événements à venir</h1>
        </div>
        <div className="mt-4 space-y-3">
          {EVENTS.map((ev) => {
            const going = goingEvents.includes(ev.id);
            return (
              <div
                key={ev.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#E4E6EB] p-3"
              >
                <div>
                  <p className="text-xs font-semibold uppercase text-[#EF4444]">{ev.date}</p>
                  <p className="font-semibold text-[#050505]">{ev.title}</p>
                  <p className="text-xs text-[#65676B]">{ev.place}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setGoingEvents((prev) =>
                      prev.includes(ev.id) ? prev.filter((x) => x !== ev.id) : [...prev, ev.id]
                    )
                  }
                  className={`flex cursor-pointer items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    going
                      ? "bg-[#EBF5FF] text-[#0866FF]"
                      : "bg-[#E4E6EB] text-[#050505] hover:bg-[#D8DADF]"
                  }`}
                >
                  {going && <Check className="size-3.5" />}
                  {going ? "Intéressé(e)" : "M’intéresse"}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  if (section === "meta-ai") {
    return (
      <section className="rounded-xl bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
        <div className="flex items-center gap-2">
          <Sparkles className="size-6 text-[#8B5CF6]" />
          <h1 className="text-[20px] font-bold text-[#050505]">Meta AI</h1>
        </div>
        <p className="mt-1 text-sm text-[#65676B]">
          Posez une question rapide ou demandez une idée de publication.
        </p>

        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="Ex: Donne-moi une idée de statut..."
            className="h-10 flex-1 rounded-full bg-[#F0F2F5] px-4 text-sm text-[#050505] outline-none"
          />
          <button
            type="button"
            onClick={() => {
              const q = aiPrompt.trim();
              if (!q) return;
              setAiReplies((prev) => [
                {
                  q,
                  a: `Voici une suggestion pour « ${q} » : partagez votre moment du jour avec une photo et demandez l’avis de vos ami(e)s en commentaire !`,
                },
                ...prev,
              ]);
              setAiPrompt("");
            }}
            className="cursor-pointer rounded-full bg-[#0866FF] px-4 text-sm font-semibold text-white hover:bg-[#005CE6]"
          >
            Envoyer
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {aiReplies.map((item, idx) => (
            <div key={idx} className="rounded-xl bg-[#F0F2F5] p-3 text-sm">
              <p className="font-semibold text-[#050505]">{item.q}</p>
              <p className="mt-1 text-[#65676B]">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-xl bg-white p-6 text-center shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
      <Clock className="mx-auto size-10 text-[#0866FF]" />
      <h1 className="mt-2 text-[19px] font-bold text-[#050505]">
        {section === "memories" ? "Souvenirs" : "Gestionnaire de publicités"}
      </h1>
      <p className="mt-1 text-sm text-[#65676B]">
        {section === "memories"
          ? `Aucun souvenir pour aujourd’hui, ${user.firstName}. Revenez bientôt !`
          : "Aucune campagne publicitaire active sur ce compte."}
      </p>
      <button
        type="button"
        onClick={onBackHome}
        className="mt-4 cursor-pointer rounded-lg bg-[#0866FF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#005CE6]"
      >
        Retour à l’accueil
      </button>
    </section>
  );
}
