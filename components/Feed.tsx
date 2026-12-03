"use client";

import CreatePost from "@/components/CreatePost";
import Stories from "@/components/Stories";
import PostCard from "@/components/PostCard";
import FriendSuggestions from "@/components/FriendSuggestions";
import RememberPasswordCard from "@/components/RememberPasswordCard";
import { useSocial } from "@/components/SocialProvider";

export default function Feed({ searchQuery = "" }: { searchQuery?: string }) {
  const {
    posts,
    savedPostIds,
    followedAuthors,
    rememberPassword,
    loaded,
    addPost,
    toggleLike,
    addComment,
    sharePost,
    toggleSavePost,
    toggleFollowAuthor,
    hidePost,
    deletePost,
    setRememberChoice,
  } = useSocial();

  if (!loaded) return null;

  const q = searchQuery.trim().toLowerCase();
  const visiblePosts = q
    ? posts.filter(
        (p) =>
          p.text.toLowerCase().includes(q) ||
          p.author.toLowerCase().includes(q)
      )
    : posts;

  return (
    <div className="space-y-4">
      {!q && rememberPassword === "pending" && (
        <RememberPasswordCard
          onOk={() => setRememberChoice("ok")}
          onLater={() => setRememberChoice("later")}
        />
      )}

      <CreatePost onPublish={addPost} />

      {!q && <Stories />}

      <div className="xl:hidden">
        <FriendSuggestions layout="cards" />
      </div>

      {visiblePosts.length === 0 ? (
        <div className="rounded-xl bg-white p-6 text-center text-[15px] text-[#65676B] shadow-[0_1px_2px_rgba(0,0,0,0.1)]">
          {q
            ? `Aucun résultat trouvé pour « ${searchQuery} ».`
            : "Aucune publication pour le moment. Écrivez quelque chose pour commencer !"}
        </div>
      ) : (
        visiblePosts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            saved={savedPostIds.includes(post.id)}
            followed={followedAuthors.includes(post.author)}
            onLike={toggleLike}
            onComment={addComment}
            onShare={sharePost}
            onToggleSave={toggleSavePost}
            onToggleFollow={toggleFollowAuthor}
            onHide={hidePost}
            onDelete={deletePost}
          />
        ))
      )}
    </div>
  );
}
