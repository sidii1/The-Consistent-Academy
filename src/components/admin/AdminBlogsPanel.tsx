import { useState, type ReactNode } from "react";
import { useInfiniteQuery, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  updateDoc,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import DOMPurify from "dompurify";
import { BookOpen, Check, EyeOff, Pencil, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import RichTextEditor from "@/components/ui/rich-text-editor";
import { db } from "@/lib/firebase";
import { htmlToText, parseSpaced } from "@/lib/htmlText";
import { dateText, webUrl } from "./format";
import { Button, ButtonLink, DetailDialog, Empty, Filters, INPUT, LoadError, Loading, Panel, Segmented, Sheet } from "./ui";

type BlogStatus = "pending" | "approved" | "rejected";

interface AdminBlog {
  id: string;
  title: string;
  content: string;
  author: string;
  coverImageUrl?: string;
  /** Firestore timestamp; missing on some old posts. */
  createdAt?: unknown;
}

type Cursor = QueryDocumentSnapshot<DocumentData> | null;

interface BlogPage {
  blogs: AdminBlog[];
  nextCursor: Cursor;
}

const PAGE_SIZE = 10;

const LISTS: { value: BlogStatus; label: string }[] = [
  { value: "pending", label: "Waiting" },
  { value: "approved", label: "Published" },
  { value: "rejected", label: "Rejected" },
];

const EMPTY_TEXT: Record<BlogStatus, string> = {
  pending: "No posts are waiting for review.",
  approved: "No posts are published yet.",
  rejected: "No rejected posts.",
};

const loadPage = async (status: BlogStatus, after: Cursor): Promise<BlogPage> => {
  const snap = await getDocs(
    query(
      collection(db, "blogs"),
      where("status", "==", status),
      orderBy("createdAt", "desc"),
      ...(after ? [startAfter(after)] : []),
      limit(PAGE_SIZE),
    ),
  );
  return {
    blogs: snap.docs.map((d) => {
      const { title = "", content = "", author = "", coverImageUrl, createdAt } = d.data();
      return { id: d.id, title, content, author, coverImageUrl, createdAt };
    }),
    nextCursor: snap.docs.length === PAGE_SIZE ? snap.docs[snap.docs.length - 1] : null,
  };
};

/** Same sanitising as the public post page: spacing repaired first, DOMPurify last. */
const articleHtml = (html: string) => DOMPurify.sanitize(parseSpaced(html).innerHTML);

/** Same rule as the submission form in Blog.tsx. */
const excerptOf = (text: string) => (text.length > 150 ? text.substring(0, 150).trimEnd() + "…" : text);

const EditForm = ({
  blog,
  busy,
  onSave,
  onCancel,
}: {
  blog: AdminBlog;
  busy: boolean;
  onSave: (title: string, content: string) => void;
  onCancel: () => void;
}) => {
  const [title, setTitle] = useState(blog.title);
  const [content, setContent] = useState(blog.content);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(title.trim(), content.trim());
      }}
      className="space-y-4"
    >
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-neo-muted">Title</span>
        <input required value={title} onChange={(e) => setTitle(e.target.value)} className={INPUT} />
      </label>
      <div>
        <p className="mb-1.5 text-sm font-medium text-neo-muted">Post</p>
        <RichTextEditor content={content} onChange={setContent} placeholder="Write the post here" minHeight="220px" />
      </div>
      <div className="flex flex-wrap gap-2.5">
        <Button type="submit" variant="primary" disabled={busy}>
          {busy ? "Saving…" : "Save changes"}
        </Button>
        <Button disabled={busy} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
};

/** Admin > Blog posts: review submissions, and edit, take down or delete posts. */
export const AdminBlogsPanel = () => {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<BlogStatus>("pending");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [readingId, setReadingId] = useState<string | null>(null);
  /** Id of the post an action is running on. */
  const [busy, setBusy] = useState<string | null>(null);

  const listKey = ["adminBlogs", status];
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isFetchNextPageError, isLoading, isError, refetch } = useInfiniteQuery({
    queryKey: listKey,
    queryFn: ({ pageParam }) => loadPage(status, pageParam),
    getNextPageParam: (last) => last.nextCursor,
    initialPageParam: null as Cursor,
  });

  const blogs = data?.pages.flatMap((p) => p.blogs) ?? [];
  const reading = blogs.find((b) => b.id === readingId);

  /** Changes the posts in the list on screen without loading it again. */
  const patchList = (change: (blogs: AdminBlog[]) => AdminBlog[]) =>
    queryClient.setQueryData<InfiniteData<BlogPage, Cursor>>(
      listKey,
      (old) => old && { ...old, pages: old.pages.map((p) => ({ ...p, blogs: change(p.blogs) })) },
    );

  /** The public list, and with `lists` the panel's other two, are out of date. */
  const refreshOthers = (lists: boolean) => {
    void queryClient.invalidateQueries({ queryKey: ["approvedBlogs"] });
    if (lists) {
      void queryClient.invalidateQueries({
        predicate: ({ queryKey }) => queryKey[0] === "adminBlogs" && queryKey[1] !== status,
      });
    }
  };

  const run = async (id: string, action: () => Promise<void>, failure: string) => {
    if (busy) return;
    setBusy(id);
    try {
      await action();
    } catch (err) {
      console.error(err);
      toast.error(failure);
    } finally {
      setBusy(null);
    }
  };

  const leaveList = (id: string) => {
    setReadingId(null);
    patchList((list) => list.filter((b) => b.id !== id));
    refreshOthers(true);
  };

  const move = (blog: AdminBlog, to: BlogStatus, done: string) =>
    run(
      blog.id,
      async () => {
        await updateDoc(doc(db, "blogs", blog.id), { status: to });
        leaveList(blog.id);
        toast.success(done);
      },
      "Could not update the post.",
    );

  const remove = (blog: AdminBlog) => {
    if (!window.confirm(`Delete "${blog.title}"? This cannot be undone.`)) return;
    run(
      blog.id,
      async () => {
        await deleteDoc(doc(db, "blogs", blog.id));
        leaveList(blog.id);
        toast.success("Post deleted.");
      },
      "Could not delete the post.",
    );
  };

  const save = (blog: AdminBlog, title: string, content: string) => {
    const text = htmlToText(content);
    if (!title || !text) {
      toast.error(title ? "The post is empty. Write something first." : "Give the post a title.");
      return;
    }
    run(
      blog.id,
      async () => {
        await updateDoc(doc(db, "blogs", blog.id), { title, content, excerpt: excerptOf(text) });
        patchList((list) => list.map((b) => (b.id === blog.id ? { ...b, title, content } : b)));
        refreshOthers(false);
        setEditingId(null);
        toast.success("Post saved.");
      },
      "Could not save the post.",
    );
  };

  const actions = (blog: AdminBlog): ReactNode => {
    const blocked = busy !== null;
    return (
      <>
        {status !== "approved" && (
          <Button variant="primary" disabled={blocked} onClick={() => move(blog, "approved", "The post is published.")}>
            <Check size={16} aria-hidden="true" /> {status === "pending" ? "Approve" : "Publish"}
          </Button>
        )}
        {status === "approved" && <ButtonLink href={`${window.location.origin}/blog/${blog.id}`}>View on site</ButtonLink>}
        <Button
          disabled={blocked}
          onClick={() => {
            setReadingId(null);
            setEditingId(blog.id);
          }}
        >
          <Pencil size={16} aria-hidden="true" /> Edit
        </Button>
        {status === "pending" && (
          <Button disabled={blocked} onClick={() => move(blog, "rejected", "The post is rejected.")}>
            <X size={16} aria-hidden="true" /> Reject
          </Button>
        )}
        {status === "approved" && (
          <Button disabled={blocked} onClick={() => move(blog, "rejected", "The post is taken down. You can find it under Rejected.")}>
            <EyeOff size={16} aria-hidden="true" /> Take down
          </Button>
        )}
        <Button variant="danger" disabled={blocked} onClick={() => remove(blog)}>
          <Trash2 size={16} aria-hidden="true" /> Delete
        </Button>
      </>
    );
  };

  return (
    <Panel title="Blog posts" description="Posts written by visitors appear on the blog once you approve them.">
      <Filters>
        <Segmented
          label="Posts to show"
          value={status}
          options={LISTS}
          onChange={(next) => {
            setStatus(next);
            setEditingId(null);
            setReadingId(null);
          }}
        />
      </Filters>

      {isLoading ? (
        <Loading>Loading posts…</Loading>
      ) : isError && !data ? (
        <LoadError onRetry={() => void refetch()}>Could not load the posts.</LoadError>
      ) : blogs.length === 0 && !hasNextPage ? (
        <Empty>{EMPTY_TEXT[status]}</Empty>
      ) : (
        <ul className="space-y-4">
          {blogs.map((blog) => {
            const cover = webUrl(blog.coverImageUrl);
            return (
              <li key={blog.id}>
                <Sheet>
                  {editingId === blog.id ? (
                    <EditForm
                      blog={blog}
                      busy={busy === blog.id}
                      onSave={(title, content) => save(blog, title, content)}
                      onCancel={() => setEditingId(null)}
                    />
                  ) : (
                    <>
                      <div className="flex items-start gap-4">
                        <div className="min-w-0 flex-1">
                          <h2 className="text-lg font-semibold leading-snug text-tone-ink">{blog.title}</h2>
                          <p className="mt-0.5 text-sm">
                            <span className="font-medium text-tone-who">{blog.author || "No name"}</span>
                            <span className="text-neo-muted">, </span>
                            <span className="text-tone-when">{dateText(blog.createdAt)}</span>
                          </p>
                          <p className="mt-2 line-clamp-3 max-w-[44rem] text-[0.9375rem] leading-relaxed text-neo-muted">
                            {htmlToText(blog.content)}
                          </p>
                        </div>
                        {cover && (
                          <img
                            src={cover}
                            alt=""
                            loading="lazy"
                            className="h-24 w-36 shrink-0 rounded-neo-inner object-cover max-md:h-16 max-md:w-20"
                          />
                        )}
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2.5">
                        <Button onClick={() => setReadingId(blog.id)}>
                          <BookOpen size={16} aria-hidden="true" /> Read
                        </Button>
                        {actions(blog)}
                      </div>
                    </>
                  )}
                </Sheet>
              </li>
            );
          })}
        </ul>
      )}

      {hasNextPage && (
        <div className="mt-5 flex flex-col items-center gap-2">
          {isFetchNextPageError && <p role="alert" className="text-sm text-red-700">Could not load more posts. Try again.</p>}
          <Button disabled={isFetchingNextPage} onClick={() => void fetchNextPage()}>
            {isFetchingNextPage ? "Loading…" : "Load more"}
          </Button>
        </div>
      )}

      {reading && (
        <DetailDialog
          title={reading.title}
          subtitle={`${reading.author || "No name"}, ${dateText(reading.createdAt)}`}
          onClose={() => setReadingId(null)}
          actions={actions(reading)}
        >
          {webUrl(reading.coverImageUrl) && (
            <img src={webUrl(reading.coverImageUrl)!} alt="" className="mb-4 max-h-72 w-full rounded-neo-inner object-cover" />
          )}
          <div className="blog-content leading-relaxed text-neo-fg" dangerouslySetInnerHTML={{ __html: articleHtml(reading.content) }} />
        </DetailDialog>
      )}
    </Panel>
  );
};
