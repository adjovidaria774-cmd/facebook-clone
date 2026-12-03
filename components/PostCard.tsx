"use client";

import { useState } from "react";
import {
  Bookmark,
  Globe,
  MessageCircle,
  MoreHorizontal,
  Share2,
  ThumbsUp,
  Trash2,
  X,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { avatarColor } from "@/lib/avatar";
import { MyAvatar } from "@/components/ProfileProvider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export type PostComment = { id: number; author: string; text: string };

export type Post = {
  id: number;
  author: string;
  mine?: boolean;
  followable?: boolean;
  mood?: string;
  time: string;
  text: string;
  image?: string;
  likes: number;
  liked: boolean;
  shares?: number;
  comments: PostComment[];
};

type Props = {
  post: Post;
  saved?: boolean;
  followed?: boolean;
  onLike: (id: number) => void;
  onComment: (id: number, text: string) => void;
  onShare?: (id: number) => void;
  onToggleSave?: (id: number) => void;
  onToggleFollow?: (author: string) => void;
  onHide?: (id: number) => void;
  onDelete: (id: number) => void;
};

export default function PostCard({
  post,
  saved = false,
  followed = false,
  onLike,
  onComment,
  onShare,
  onToggleSave,
  onToggleFollow,
  onHide,
  onDelete,
}: Props) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [shareNote, setShareNote] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  function sendComment() {
    const clean = commentText.trim();
    if (!clean) return;
    onComment(post.id, clean);
    setCommentText("");
    setShowComments(true);
  }

  function handleShare() {
    onShare?.(post.id);
    setShareNote(true);
    window.setTimeout(() => setShareNote(false), 2500);
  }

  const actionClass =
    "flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md py-2 text-[14.5px] font-semibold text-[#65676B] transition-colors hover:bg-[#F0F2F5]";

  return (
    <article className="rounded-xl bg-white shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
      {/* En-tête */}
      <div className="flex items-start justify-between px-4 pt-3 pb-2">
        <div className="flex items-center gap-2.5">
          {post.mine ? (
            <MyAvatar className="size-10" />
          ) : (
            <Avatar className="size-10">
              <AvatarFallback
                style={{ backgroundColor: avatarColor(post.author) }}
                className="font-semibold text-white"
              >
                {post.author[0]}
              </AvatarFallback>
            </Avatar>
          )}

          <div>
            <div className="flex flex-wrap items-center gap-1.5 text-[15px] leading-snug">
              <span className="font-semibold text-[#050505]">{post.author}</span>
              {post.mood && <span className="text-[#65676B]">— {post.mood}</span>}
              {post.followable && onToggleFollow && (
                <>
                  <span className="text-[#65676B]">·</span>
                  <button
                    type="button"
                    onClick={() => onToggleFollow(post.author)}
                    className="cursor-pointer font-semibold text-[#0866FF] hover:underline"
                  >
                    {followed ? "Suivi(e)" : "Suivre"}
                  </button>
                </>
              )}
            </div>
            <div className="flex items-center gap-1 text-[13px] text-[#65676B]">
              <span>{post.time}</span>
              <span>·</span>
              <Globe className="size-3.5" />
            </div>
          </div>
        </div>

        <div className="relative flex items-center gap-1">
          <button
            type="button"
            aria-label="Plus d’options"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex size-8 cursor-pointer items-center justify-center rounded-full text-[#65676B] hover:bg-[#F0F2F5]"
          >
            <MoreHorizontal className="size-5" />
          </button>

          {onHide && (
            <button
              type="button"
              aria-label="Masquer la publication"
              onClick={() => onHide(post.id)}
              className="flex size-8 cursor-pointer items-center justify-center rounded-full text-[#65676B] hover:bg-[#F0F2F5]"
            >
              <X className="size-5" />
            </button>
          )}

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-full z-40 mt-1 w-56 rounded-xl border border-[#E4E6EB] bg-white p-1.5 shadow-lg">
                {onToggleSave && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onToggleSave(post.id);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[14px] font-medium text-[#050505] hover:bg-[#F0F2F5]"
                  >
                    <Bookmark className="size-4 text-[#65676B]" />
                    {saved ? "Retirer des enregistrements" : "Enregistrer la publication"}
                  </button>
                )}
                {post.mine && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setConfirmDelete(true);
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[14px] font-medium text-[#E41E3F] hover:bg-[#F0F2F5]"
                  >
                    <Trash2 className="size-4" />
                    Supprimer la publication
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Contenu */}
      {post.text && (
        <p className="whitespace-pre-wrap px-4 pb-3 text-[15px] leading-[1.4] text-[#050505]">
          {post.text}
        </p>
      )}
      {post.image && !imageFailed && (
        <div className="bg-[#F0F2F5]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.image}
            alt=""
            onError={() => setImageFailed(true)}
            className="mx-auto max-h-[520px] w-full object-cover"
          />
        </div>
      )}

      {/* Compteurs */}
      {(post.likes > 0 || post.comments.length > 0 || (post.shares ?? 0) > 0) && (
        <div className="flex items-center justify-between px-4 py-2 text-[13.5px] text-[#65676B]">
          <span className="flex items-center gap-1.5">
            {post.likes > 0 && (
              <>
                <span className="flex size-5 items-center justify-center rounded-full bg-[#0866FF] text-white">
                  <ThumbsUp className="size-3" />
                </span>
                <span>{post.likes}</span>
              </>
            )}
          </span>
          <div className="flex gap-3">
            {post.comments.length > 0 && (
              <button
                type="button"
                onClick={() => setShowComments((v) => !v)}
                className="cursor-pointer hover:underline"
              >
                {post.comments.length} commentaire{post.comments.length > 1 ? "s" : ""}
              </button>
            )}
            {(post.shares ?? 0) > 0 && (
              <span>
                {post.shares} partage{(post.shares ?? 0) > 1 ? "s" : ""}
              </span>
            )}
          </div>
        </div>
      )}

      <div className="px-4">
        <div className="border-t border-[#CED0D4]/60" />
      </div>

      {/* Actions */}
      <div className="flex gap-1 px-2 py-1">
        <button
          type="button"
          onClick={() => onLike(post.id)}
          className={`${actionClass} ${post.liked ? "text-[#0866FF]" : ""}`}
        >
          <ThumbsUp className="size-5" /> J’aime
        </button>
        <button
          type="button"
          onClick={() => setShowComments((v) => !v)}
          className={actionClass}
        >
          <MessageCircle className="size-5" /> Commenter
        </button>
        <button type="button" onClick={handleShare} className={actionClass}>
          <Share2 className="size-5" /> Partager
        </button>
      </div>

      {shareNote && (
        <p className="px-4 pb-2 text-xs font-medium text-[#0866FF]">
          Publication partagée !
        </p>
      )}

      {/* Commentaires */}
      {showComments && (
        <div className="space-y-2.5 border-t border-[#CED0D4]/60 px-4 py-3">
          {post.comments.map((c) => (
            <div key={c.id} className="flex gap-2">
              <Avatar className="size-8 shrink-0">
                <AvatarFallback
                  style={{ backgroundColor: avatarColor(c.author) }}
                  className="text-xs font-semibold text-white"
                >
                  {c.author[0]}
                </AvatarFallback>
              </Avatar>
              <div className="rounded-2xl bg-[#F0F2F5] px-3 py-2 text-[14px]">
                <p className="font-semibold text-[#050505]">{c.author}</p>
                <p className="text-[#050505]">{c.text}</p>
              </div>
            </div>
          ))}

          <div className="flex items-center gap-2">
            <MyAvatar className="size-8 shrink-0" />
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendComment()}
              placeholder="Écrire un commentaire..."
              className="h-9 flex-1 rounded-full bg-[#F0F2F5] px-3.5 text-[14px] text-[#050505] placeholder:text-[#65676B] outline-none"
            />
            <button
              type="button"
              onClick={sendComment}
              className="cursor-pointer rounded-full bg-[#0866FF] px-3.5 py-1.5 text-[13px] font-semibold text-white hover:bg-[#005CE6]"
            >
              Envoyer
            </button>
          </div>
        </div>
      )}

      {/* Confirmation suppression */}
      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent className="border-[#E4E6EB] bg-white text-[#050505]">
          <DialogHeader>
            <DialogTitle>Supprimer la publication ?</DialogTitle>
            <DialogDescription className="text-[#65676B]">
              Cette publication sera définitivement supprimée de votre fil.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="cursor-pointer rounded-lg bg-[#E4E6EB] px-4 py-2 text-sm font-semibold text-[#050505] hover:bg-[#D8DADF]"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmDelete(false);
                onDelete(post.id);
              }}
              className="cursor-pointer rounded-lg bg-[#E41E3F] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              Supprimer
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </article>
  );
}
