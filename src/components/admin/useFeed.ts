import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { toMs } from "./format";

export interface FeedRecord {
  id: string;
  createdAt?: unknown;
  [key: string]: unknown;
}

export interface Feed {
  state: "loading" | "ready" | "error";
  /** Newest first. */
  rows: FeedRecord[];
}

const WAITING: Feed = { state: "loading", rows: [] };

/** Every document of an admin-only collection, kept up to date. */
export const useFeed = (name: string): Feed => {
  const [feed, setFeed] = useState<Feed>(WAITING);
  useEffect(
    () =>
      onSnapshot(
        collection(db, name),
        (snap) =>
          setFeed({
            state: "ready",
            rows: snap.docs
              .map((d): FeedRecord => ({ ...d.data({ serverTimestamps: "estimate" }), id: d.id }))
              .sort((a, b) => toMs(b.createdAt) - toMs(a.createdAt)),
          }),
        (err) => {
          console.error(`Could not load ${name}:`, err);
          setFeed({ state: "error", rows: [] });
        },
      ),
    [name],
  );
  return feed;
};
