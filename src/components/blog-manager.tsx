"use client";

import { useCallback, useEffect, useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowRight, Trash2, Plus, Key, X, Lock, AlertTriangle, GitBranch, LoaderCircle, Check } from "lucide-react";
import { Reveal } from "./reveal";
import { Button } from "./button";
import { VirtualList } from "./virtual-list";
import { createPostAction, deletePostAction, verifyPasscodeAction } from "@/app/blog/actions";

type PostMeta = {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  tags: string[];
  readingTime: string;
};

/** `pending` marks a post shown before the server has confirmed it. */
type PostRow = PostMeta & { pending?: boolean };

type Draft = { title: string; slug: string; date: string; excerpt: string; tags: string; content: string };

const emptyDraft: Draft = { title: "", slug: "", date: "", excerpt: "", tags: "", content: "" };

type Change = { type: "create"; post: PostMeta } | { type: "delete"; slug: string };

/** `draft` is set when a create failed, so the author can get their text back. */
type Notice = { kind: "success" | "error"; text: string; draft?: Draft };

/** Adds the post, replacing any with the same slug (as the server does), newest first. */
function withPost<T extends PostMeta>(posts: T[], post: T): T[] {
  return [post, ...posts.filter((p) => p.slug !== post.slug)].sort((a, b) => (a.date < b.date ? 1 : -1));
}

const slugify = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .substring(0, 50);

/** Same clean-up as createPostAction, so the optimistic row has the final slug. */
const cleanSlug = (slug: string) =>
  slug
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]/g, "-")
    .replace(/-+/g, "-");

// Client-safe Date formatter
function formatDateClient(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

const getPostKey = (p: PostRow) => p.slug;
const offline = () => ({ success: false, error: "Couldn't reach the server." });

type BlogManagerProps = {
  initialPosts: PostMeta[];
  storageMode?: "github" | "filesystem";
};

export function BlogManager({ initialPosts, storageMode = "filesystem" }: BlogManagerProps) {
  const [posts, setPosts] = useState<PostMeta[]>(initialPosts);
  // Rows on screen: confirmed posts plus changes in flight. React drops a change that fails.
  const [rows, applyChange] = useOptimistic<PostRow[], Change>(posts, (current, change) =>
    change.type === "create"
      ? withPost(current, { ...change.post, pending: true })
      : current.filter((p) => p.slug !== change.slug)
  );
  const [, startTransition] = useTransition();
  const [notice, setNotice] = useState<Notice | null>(null);

  const [isAdmin, setIsAdmin] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authInput, setAuthInput] = useState("");
  const [authError, setAuthError] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [isVerifying, setIsVerifying] = useState(false);

  const editDraft = (field: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { value } = e.target;
    setDraft((d) => {
      const next = { ...d, [field]: value };
      // The slug follows the title until the author edits it.
      if (field === "title" && d.slug === slugify(d.title)) next.slug = slugify(value);
      return next;
    });
  };

  const closeModals = useCallback(() => {
    setShowAuthModal(false);
    setShowCreateModal(false);
  }, []);

  useEffect(() => {
    if (!showAuthModal && !showCreateModal) return;
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && closeModals();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showAuthModal, showCreateModal, closeModals]);

  // Errors stay until dismissed.
  useEffect(() => {
    if (notice?.kind !== "success") return;
    const id = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(id);
  }, [notice]);

  // Load admin session on mount
  useEffect(() => {
    const saved = localStorage.getItem("blog_admin_passcode");
    if (saved) {
      verifyPasscodeAction(saved).then((res) => {
        if (res.success) {
          setPasscode(saved);
          setIsAdmin(true);
        } else {
          localStorage.removeItem("blog_admin_passcode");
        }
      });
    }
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    // Not optimistic: author tools open only after the server accepts the passcode.
    setIsVerifying(true);
    const res = await verifyPasscodeAction(authInput).catch(() => null);
    setIsVerifying(false);
    if (res?.success) {
      setPasscode(authInput);
      setIsAdmin(true);
      localStorage.setItem("blog_admin_passcode", authInput);
      setShowAuthModal(false);
      setAuthInput("");
    } else {
      setAuthError(res ? "Invalid passcode." : "Couldn't reach the server.");
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setPasscode("");
    localStorage.removeItem("blog_admin_passcode");
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const submitted = draft;
    const words = submitted.content.trim().split(/\s+/).filter(Boolean).length;
    const post: PostMeta = {
      title: submitted.title,
      slug: cleanSlug(submitted.slug),
      date: submitted.date || new Date().toISOString().split("T")[0],
      excerpt: submitted.excerpt,
      tags: submitted.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      readingTime: `${Math.max(1, Math.round(words / 200))} min read`,
    };

    setShowCreateModal(false);
    setDraft(emptyDraft);
    setNotice(null);

    startTransition(async () => {
      applyChange({ type: "create", post });
      const { readingTime: _, ...fields } = post;
      const res = await createPostAction(passcode, { ...fields, content: submitted.content }).catch(offline);
      startTransition(() => {
        if (res.success) {
          setPosts((current) => withPost(current, post));
          setNotice({ kind: "success", text: `Published "${post.title}".` });
        } else {
          setNotice({
            kind: "error",
            text: `"${post.title}" wasn't published: ${res.error || "unknown error"}`,
            draft: submitted,
          });
        }
      });
    });
  };

  const handleDelete = (post: PostMeta) => {
    if (!confirm(`Are you sure you want to delete post "${post.slug}"?`)) return;
    setNotice(null);

    startTransition(async () => {
      applyChange({ type: "delete", slug: post.slug });
      const res = await deletePostAction(passcode, post.slug).catch(offline);
      startTransition(() => {
        if (res.success) {
          setPosts((current) => current.filter((p) => p.slug !== post.slug));
          setNotice({ kind: "success", text: `Deleted "${post.title}".` });
        } else {
          setNotice({
            kind: "error",
            text: `"${post.title}" wasn't deleted, so it's back in the list: ${res.error || "unknown error"}`,
          });
        }
      });
    });
  };

  const reopenDraft = (saved: Draft) => {
    setDraft(saved);
    setNotice(null);
    setShowCreateModal(true);
  };

  return (
    <div>
      {/* Admin Action Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-surface2/40 p-4">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted">
          <Lock className="h-3.5 w-3.5" />
          <span>Author Tools</span>
          <span>·</span>
          <span className={isAdmin ? "text-crimson-bright font-bold" : "text-dim"}>
            {isAdmin ? "Admin Mode Active" : "ReadOnly Mode"}
          </span>
        </div>

        <div className="flex gap-3">
          {isAdmin ? (
            <>
              <button
                onClick={() => setShowCreateModal(true)}
                className="btn btn-primary btn-sm"
              >
                <Plus className="h-3.5 w-3.5" /> New Post
              </button>
              <button
                onClick={handleLogout}
                className="btn btn-outline btn-sm"
              >
                Exit
              </button>
            </>
          ) : (
            <button
              onClick={() => setShowAuthModal(true)}
              className="btn btn-outline btn-sm"
            >
              <Key className="h-3.5 w-3.5" /> Manage
            </button>
          )}
        </div>
      </div>

      {isAdmin && (
        <Reveal>
          {storageMode === "github" ? (
            <div className="mb-6 flex gap-3 rounded-xl border border-violet/20 bg-violet/5 p-4 text-[13px] leading-relaxed text-muted">
              <GitBranch className="h-5 w-5 shrink-0 text-violet-bright" />
              <div>
                <span className="font-display font-bold text-violet-bright">GitHub-backed storage:</span> Create and delete actions commit the post&apos;s <code className="font-mono text-ink">.mdx</code> file to your repository and go live on the next deployment. Safe on serverless hosts like Vercel.
              </div>
            </div>
          ) : (
            <div className="mb-6 flex gap-3 rounded-xl border border-crimson/20 bg-crimson/5 p-4 text-[13px] leading-relaxed text-muted">
              <AlertTriangle className="h-5 w-5 shrink-0 text-crimson-bright" />
              <div>
                <span className="font-display font-bold text-crimson-bright">Filesystem storage:</span> Create and delete actions write to the local filesystem — fully supported locally and on VPS/Node hosts with a persistent disk (Railway, Render, Fly). Changes <span className="font-semibold text-ink">will not persist on serverless platforms like Vercel</span>. To enable persistent editing there, set <code className="font-mono text-ink">GITHUB_TOKEN</code> and <code className="font-mono text-ink">GITHUB_REPO</code>.
              </div>
            </div>
          )}
        </Reveal>
      )}

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg/80 px-6 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" aria-label="Admin authorization" className="w-full max-w-sm rounded-2xl border border-line bg-surface p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Admin Authorization</h3>
              <button onClick={() => setShowAuthModal(false)} aria-label="Close" className="btn btn-ghost btn-icon -mr-2">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAuthSubmit} className="mt-6">
              <label className="block font-mono text-[10px] uppercase tracking-widest text-dim">
                Enter Admin Passcode
              </label>
              <input
                type="password"
                required
                autoFocus
                placeholder="••••••••"
                value={authInput}
                onChange={(e) => setAuthInput(e.target.value)}
                className="mt-2 w-full rounded-md border border-line bg-surface2 px-3 py-2 font-mono text-sm text-ink placeholder:text-dim/60 focus:border-violet-bright focus:outline-none"
              />
              {authError && <p role="alert" className="mt-2 font-mono text-[11px] text-crimson-bright">{authError}</p>}
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAuthModal(false)}
                  className="btn btn-ghost btn-sm"
                >
                  Cancel
                </button>
                <Button type="submit" pending={isVerifying} className="btn btn-primary btn-sm">
                  {isVerifying ? "Checking…" : "Authorize"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg/85 px-6 py-12 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" aria-label="Create new blog post" className="flex h-full max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-line bg-surface shadow-2xl">
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <h3 className="font-display text-lg font-bold">Create New Blog Post</h3>
              <button onClick={() => setShowCreateModal(false)} aria-label="Close" className="btn btn-ghost btn-icon -mr-2">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="flex flex-1 flex-col overflow-hidden px-6 py-4">
              <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest text-dim">Title</label>
                  <input
                    type="text"
                    required
                    autoFocus
                    placeholder="Wazuh vs Elastic: A detection engineering comparison"
                    value={draft.title}
                    onChange={editDraft("title")}
                    className="mt-1 w-full rounded-md border border-line bg-surface2 px-3 py-2 text-sm text-ink placeholder:text-dim/50 focus:border-violet-bright focus:outline-none"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-dim">Slug</label>
                    <input
                      type="text"
                      required
                      placeholder="wazuh-vs-elastic-detection"
                      value={draft.slug}
                      onChange={editDraft("slug")}
                      className="mt-1 w-full rounded-md border border-line bg-surface2 px-3 py-2 font-mono text-xs text-ink placeholder:text-dim/50 focus:border-violet-bright focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-dim">Date</label>
                    <input
                      type="date"
                      value={draft.date}
                      onChange={editDraft("date")}
                      className="mt-1 w-full rounded-md border border-line bg-surface2 px-3 py-2 font-mono text-xs text-ink focus:border-violet-bright focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest text-dim">Excerpt</label>
                  <textarea
                    rows={2}
                    placeholder="Brief description of the article..."
                    value={draft.excerpt}
                    onChange={editDraft("excerpt")}
                    className="mt-1 w-full rounded-md border border-line bg-surface2 px-3 py-2 text-sm text-ink placeholder:text-dim/50 focus:border-violet-bright focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest text-dim">Tags (Comma-separated)</label>
                  <input
                    type="text"
                    placeholder="Wazuh, SIEM, Detection"
                    value={draft.tags}
                    onChange={editDraft("tags")}
                    className="mt-1 w-full rounded-md border border-line bg-surface2 px-3 py-2 font-mono text-xs text-ink placeholder:text-dim/50 focus:border-violet-bright focus:outline-none"
                  />
                </div>

                <div className="flex flex-col flex-1 min-h-[220px]">
                  <label className="block font-mono text-[10px] uppercase tracking-widest text-dim mb-1">MDX Content</label>
                  <textarea
                    required
                    rows={8}
                    placeholder="Write your article in MDX format here..."
                    value={draft.content}
                    onChange={editDraft("content")}
                    className="w-full flex-1 rounded-md border border-line bg-surface2 p-3 font-mono text-xs text-ink placeholder:text-dim/50 focus:border-violet-bright focus:outline-none resize-none"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="btn btn-ghost btn-sm"
                >
                  Cancel
                </button>
                <Button type="submit" className="btn btn-primary btn-sm">
                  Create Post
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Blog Posts list */}
      {rows.length === 0 ? (
        <p className="font-mono text-sm text-dim">No posts yet.</p>
      ) : (
        <Reveal>
          <VirtualList
            items={rows}
            getKey={getPostKey}
            estimateSize={230}
            renderItem={(p) => <PostCard post={p} onDelete={isAdmin && !p.pending ? handleDelete : undefined} />}
          />
        </Reveal>
      )}

      <div role="status" className="fixed inset-x-6 bottom-6 z-50 flex justify-center">
        {notice && (
          <div
            className={`flex max-w-lg items-center gap-3 rounded-xl border bg-surface px-4 py-3 text-sm text-ink shadow-2xl ${
              notice.kind === "error" ? "border-crimson/40" : "border-violet/40"
            }`}
          >
            {notice.kind === "error" ? (
              <AlertTriangle aria-hidden className="h-4 w-4 shrink-0 text-crimson-bright" />
            ) : (
              <Check aria-hidden className="h-4 w-4 shrink-0 text-violet-bright" />
            )}
            <span className="min-w-0 break-words">{notice.text}</span>
            {notice.draft && (
              <Button onClick={() => reopenDraft(notice.draft!)} className="btn btn-outline btn-sm">
                Reopen draft
              </Button>
            )}
            <Button onClick={() => setNotice(null)} aria-label="Dismiss" className="btn btn-ghost btn-icon shrink-0">
              <X aria-hidden className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function PostCard({ post: p, onDelete }: { post: PostRow; onDelete?: (post: PostMeta) => void }) {
  const className = "block rounded-2xl border border-line bg-surface/50 p-6 pr-16 transition-all";
  const body = (
    <>
      <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-wider text-dim">
        <span>{formatDateClient(p.date)}</span>
        <span>·</span>
        <span>{p.readingTime}</span>
      </div>
      <h2 className="mt-3 font-display text-2xl font-semibold leading-tight group-hover:text-ink">{p.title}</h2>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">{p.excerpt}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {p.tags.map((t) => (
          <span key={t} className="rounded border border-line2 px-2.5 py-1 font-mono text-[11px] text-muted">
            {t}
          </span>
        ))}
      </div>
      <div className="mt-4 inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wider text-crimson-bright">
        {p.pending ? (
          <>
            <LoaderCircle aria-hidden className="h-3.5 w-3.5 animate-spin" /> Publishing…
          </>
        ) : (
          <>
            Read <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </>
        )}
      </div>
    </>
  );

  // The page for a pending post doesn't exist yet, so it isn't a link.
  if (p.pending) {
    return (
      <div aria-busy className={`${className} opacity-60`}>
        {body}
      </div>
    );
  }

  return (
    <div className="group relative">
      <Link
        href={`/blog/${p.slug}`}
        className={`${className} hover:-translate-y-0.5 hover:border-line2 active:translate-y-0 active:scale-[.99]`}
      >
        {body}
      </Link>
      {onDelete && (
        <Button
          onClick={() => onDelete(p)}
          aria-label={`Delete ${p.title}`}
          title="Delete Post"
          className="btn btn-danger btn-icon absolute right-5 top-5 z-20"
        >
          <Trash2 aria-hidden className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
