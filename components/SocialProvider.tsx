"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useProfile } from "@/components/ProfileProvider";
import type { Post } from "@/components/PostCard";
import { loadItem, saveItem } from "@/lib/db";
import { PEOPLE, type Person } from "@/lib/people";

export type FeedPost = Post & {
  personId?: string;
  followable?: boolean;
};

export type UserStory = {
  id: string;
  author: string;
  text: string;
  image?: string;
  from: string;
  to: string;
  createdAt: string;
};

export type AppNotification = {
  id: string;
  text: string;
  time: string;
  read: boolean;
};

export type ChatMessage = {
  id: string;
  sender: "me" | "them";
  text: string;
  time: string;
};

type RememberStatus = "pending" | "ok" | "later";

type SocialContextType = {
  posts: FeedPost[];
  friends: Person[];
  suggestions: Person[];
  stories: UserStory[];
  savedPostIds: number[];
  followedAuthors: string[];
  joinedGroups: string[];
  notifications: AppNotification[];
  messages: Record<string, ChatMessage[]>;
  rememberPassword: RememberStatus;
  loaded: boolean;
  addPost: (text: string, image?: string, mood?: string) => void;
  toggleLike: (id: number) => void;
  addComment: (id: number, text: string) => void;
  deletePost: (id: number) => void;
  hidePost: (id: number) => void;
  toggleSavePost: (id: number) => void;
  toggleFollowAuthor: (author: string) => void;
  sharePost: (id: number) => void;
  addFriend: (personId: string) => void;
  removeFriend: (personId: string) => void;
  addStory: (text: string, from: string, to: string, image?: string) => void;
  toggleGroup: (groupId: string) => void;
  markAllNotificationsRead: () => void;
  sendMessage: (personId: string, text: string) => void;
  setRememberChoice: (choice: "ok" | "later") => void;
};

const SocialContext = createContext<SocialContextType | null>(null);

const INITIAL_DISCOVER_POSTS: FeedPost[] = [
  {
    id: 1001,
    author: "Mémo Études | Fiches de Révision",
    followable: true,
    time: "29 novembre à 11:00",
    text: "Tu as seulement 2h pour réviser ? Alors cette astuce pourrait te sauver avant ton prochain examen 📚 @studywithmarinette #profs #studytips #examen #revision",
    likes: 142,
    liked: false,
    shares: 18,
    comments: [
      { id: 1, author: "Amina Kossou", text: "La méthode des fiches synthétiques marche vraiment bien !" },
    ],
  },
  {
    id: 1002,
    author: "Afro Vibes & Musique",
    followable: true,
    time: "Hier à 19:45",
    text: "Top 5 des morceaux à écouter ce week-end pour se détendre entre amis 🎶 Dites-nous votre titre préféré en commentaire !",
    likes: 89,
    liked: false,
    shares: 11,
    comments: [],
  },
];

export function SocialProvider({ children }: { children: ReactNode }) {
  const { user } = useProfile();
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [friendIds, setFriendIds] = useState<string[]>([]);
  const [stories, setStories] = useState<UserStory[]>([]);
  const [savedPostIds, setSavedPostIds] = useState<number[]>([]);
  const [followedAuthors, setFollowedAuthors] = useState<string[]>([]);
  const [joinedGroups, setJoinedGroups] = useState<string[]>(["cuisine-benin"]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>({});
  const [rememberPassword, setRememberPassword] = useState<RememberStatus>("pending");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve()
      .then(() => setLoaded(false))
      .then(() =>
        Promise.all([
          loadItem<FeedPost[]>(`feed:${user.id}`),
          loadItem<string[]>(`friends:${user.id}`),
          loadItem<UserStory[]>(`stories:${user.id}`),
          loadItem<number[]>(`saved:${user.id}`),
          loadItem<string[]>(`followed:${user.id}`),
          loadItem<string[]>(`groups:${user.id}`),
          loadItem<AppNotification[]>(`notifs:${user.id}`),
          loadItem<Record<string, ChatMessage[]>>(`messages:${user.id}`),
          loadItem<RememberStatus>(`remember:${user.id}`),
        ])
      )
      .then(
        ([
          savedPosts,
          savedFriends,
          savedStories,
          savedIds,
          savedFollowed,
          savedGroups,
          savedNotifs,
          savedMessages,
          savedRemember,
        ]) => {
          if (cancelled) return;
          setPosts(savedPosts && savedPosts.length > 0 ? savedPosts : INITIAL_DISCOVER_POSTS);
          setFriendIds(savedFriends ?? []);
          setStories(savedStories ?? []);
          setSavedPostIds(savedIds ?? []);
          setFollowedAuthors(savedFollowed ?? []);
          setJoinedGroups(savedGroups ?? ["cuisine-benin"]);
          setNotifications(
            savedNotifs ?? [
              {
                id: "welcome-notif",
                text: `Bienvenue sur Facebook, ${user.firstName} ! Trouvez vos ami(e)s pour personnaliser votre fil.`,
                time: "À l’instant",
                read: false,
              },
            ]
          );
          setMessages(savedMessages ?? {});
          setRememberPassword(savedRemember ?? "pending");
          setLoaded(true);
        }
      )
      .catch(() => {
        if (!cancelled) {
          setPosts(INITIAL_DISCOVER_POSTS);
          setLoaded(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user.id, user.firstName]);

  useEffect(() => {
    if (!loaded) return;
    saveItem(`feed:${user.id}`, posts).catch(() => {});
  }, [posts, loaded, user.id]);

  useEffect(() => {
    if (!loaded) return;
    saveItem(`friends:${user.id}`, friendIds).catch(() => {});
  }, [friendIds, loaded, user.id]);

  useEffect(() => {
    if (!loaded) return;
    saveItem(`stories:${user.id}`, stories).catch(() => {});
  }, [stories, loaded, user.id]);

  useEffect(() => {
    if (!loaded) return;
    saveItem(`saved:${user.id}`, savedPostIds).catch(() => {});
  }, [savedPostIds, loaded, user.id]);

  useEffect(() => {
    if (!loaded) return;
    saveItem(`followed:${user.id}`, followedAuthors).catch(() => {});
  }, [followedAuthors, loaded, user.id]);

  useEffect(() => {
    if (!loaded) return;
    saveItem(`groups:${user.id}`, joinedGroups).catch(() => {});
  }, [joinedGroups, loaded, user.id]);

  useEffect(() => {
    if (!loaded) return;
    saveItem(`notifs:${user.id}`, notifications).catch(() => {});
  }, [notifications, loaded, user.id]);

  useEffect(() => {
    if (!loaded) return;
    saveItem(`messages:${user.id}`, messages).catch(() => {});
  }, [messages, loaded, user.id]);

  useEffect(() => {
    if (!loaded) return;
    saveItem(`remember:${user.id}`, rememberPassword).catch(() => {});
  }, [rememberPassword, loaded, user.id]);

  function pushNotification(text: string) {
    setNotifications((prev) => [
      { id: `${Date.now()}`, text, time: "À l’instant", read: false },
      ...prev,
    ]);
  }

  function addPost(text: string, image?: string, mood?: string) {
    const newPost: FeedPost = {
      id: Date.now(),
      author: `${user.firstName} ${user.lastName}`,
      mine: true,
      mood,
      time: "À l’instant",
      text,
      image,
      likes: 0,
      liked: false,
      shares: 0,
      comments: [],
    };
    setPosts((prev) => [newPost, ...prev]);
    pushNotification("Votre publication a été ajoutée à votre fil d’actualité.");
  }

  function toggleLike(id: number) {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 } : p
      )
    );
  }

  function addComment(id: number, text: string) {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              comments: [
                ...p.comments,
                { id: Date.now(), author: `${user.firstName} ${user.lastName}`, text },
              ],
            }
          : p
      )
    );
  }

  function deletePost(id: number) {
    setPosts((prev) => prev.filter((p) => p.id !== id));
    setSavedPostIds((prev) => prev.filter((x) => x !== id));
  }

  function hidePost(id: number) {
    setPosts((prev) => prev.filter((p) => p.id !== id));
  }

  function toggleSavePost(id: number) {
    setSavedPostIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]
    );
  }

  function toggleFollowAuthor(author: string) {
    setFollowedAuthors((prev) =>
      prev.includes(author) ? prev.filter((a) => a !== author) : [...prev, author]
    );
  }

  function sharePost(id: number) {
    const original = posts.find((p) => p.id === id);
    if (!original) return;
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, shares: (p.shares ?? 0) + 1 } : p))
    );
    pushNotification(`Vous avez partagé la publication de ${original.author}.`);
  }

  function addFriend(personId: string) {
    const person = PEOPLE.find((p) => p.id === personId);
    if (!person || friendIds.includes(personId)) return;
    setFriendIds((prev) => [...prev, personId]);
    setPosts((prev) => [...person.posts.map((p) => ({ ...p, personId })), ...prev]);
    pushNotification(`Vous et ${person.name} êtes maintenant ami(e)s.`);
  }

  function removeFriend(personId: string) {
    setFriendIds((prev) => prev.filter((id) => id !== personId));
    setPosts((prev) => prev.filter((p) => p.personId !== personId));
  }

  function addStory(text: string, from: string, to: string, image?: string) {
    const story: UserStory = {
      id: `${Date.now()}`,
      author: `${user.firstName} ${user.lastName}`,
      text,
      image,
      from,
      to,
      createdAt: "À l’instant",
    };
    setStories((prev) => [story, ...prev]);
    pushNotification("Votre story a été publiée.");
  }

  function toggleGroup(groupId: string) {
    setJoinedGroups((prev) =>
      prev.includes(groupId) ? prev.filter((g) => g !== groupId) : [...prev, groupId]
    );
  }

  function markAllNotificationsRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  function sendMessage(personId: string, text: string) {
    const clean = text.trim();
    if (!clean) return;
    const myMsg: ChatMessage = {
      id: `${Date.now()}`,
      sender: "me",
      text: clean,
      time: "À l’instant",
    };
    setMessages((prev) => ({
      ...prev,
      [personId]: [...(prev[personId] ?? []), myMsg],
    }));
  }

  function setRememberChoice(choice: "ok" | "later") {
    setRememberPassword(choice);
    if (choice === "ok") {
      saveItem(`remembered-account:${user.id}`, true).catch(() => {});
    }
  }

  const friends = PEOPLE.filter((p) => friendIds.includes(p.id));
  const suggestions = PEOPLE.filter((p) => !friendIds.includes(p.id));

  return (
    <SocialContext.Provider
      value={{
        posts,
        friends,
        suggestions,
        stories,
        savedPostIds,
        followedAuthors,
        joinedGroups,
        notifications,
        messages,
        rememberPassword,
        loaded,
        addPost,
        toggleLike,
        addComment,
        deletePost,
        hidePost,
        toggleSavePost,
        toggleFollowAuthor,
        sharePost,
        addFriend,
        removeFriend,
        addStory,
        toggleGroup,
        markAllNotificationsRead,
        sendMessage,
        setRememberChoice,
      }}
    >
      {children}
    </SocialContext.Provider>
  );
}

export function useSocial(): SocialContextType {
  const ctx = useContext(SocialContext);
  if (!ctx) throw new Error("useSocial doit être utilisé dans SocialProvider");
  return ctx;
}
