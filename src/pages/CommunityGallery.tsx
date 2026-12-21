import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Flame,
  GitFork,
  Heart,
  Loader2,
  MousePointer,
  Search,
  Sparkles,
  Clock,
  RefreshCw,
} from "lucide-react";
import { DocumentData, QueryDocumentSnapshot } from "firebase/firestore";
import {
  CommunityCursor,
  fetchCommunityGallery,
  fetchUserUpvotedSet,
  forkCommunityCursor,
  toggleCursorUpvote,
} from "../db/community.ts";
import { ProjectData } from "../types.ts";

interface CommunityGalleryProps {
  user?: any;
  onLogin: () => void;
  onForkProject: (project: ProjectData) => void;
  onNavigateHome: () => void;
}

const CommunityPreviewThumb: React.FC<{ item: CommunityCursor }> = ({ item }) => {
  const [frameIdx, setFrameIdx] = useState(0);
  const inlineFrames = item.inline_frames;

  useEffect(() => {
    if (!inlineFrames || inlineFrames.length <= 1) return;
    const ms = Math.max(40, Math.round(1000 / Math.max(1, item.fps || 10)));
    const id = window.setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % inlineFrames.length);
    }, ms);
    return () => window.clearInterval(id);
  }, [inlineFrames, item.fps]);

  const src =
    inlineFrames && inlineFrames.length > 0
      ? inlineFrames[frameIdx % inlineFrames.length]?.image_data
      : item.preview_url;

  return src ? (
    <img
      src={src}
      alt={item.title}
      className="w-12 h-12 object-contain relative z-10 select-none pointer-events-none group-hover:scale-110 transition-transform duration-200"
      style={{ imageRendering: "pixelated" }}
    />
  ) : (
    <MousePointer className="w-8 h-8 text-[#E8793A]/70 relative z-10" />
  );
};

export const CommunityGallery: React.FC<CommunityGalleryProps> = ({
  user,
  onLogin,
  onForkProject,
  onNavigateHome,
}) => {
  const [sortBy, setSortBy] = useState<"latest" | "popular">("latest");
  const [items, setItems] = useState<CommunityCursor[]>([]);
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [forkingId, setForkingId] = useState<string | null>(null);
  const [upvotedIds, setUpvotedIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isRealUser = Boolean(user && user.uid && !user.uid.startsWith("guest_"));

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 4000);
  };

  const loadPage = async (reset: boolean) => {
    if (reset) {
      setLoading(true);
      setErrorMsg(null);
    } else {
      setLoadingMore(true);
    }

    try {
      const page = await fetchCommunityGallery({
        sortBy,
        pageSize: 12,
        cursorDoc: reset ? null : lastDoc,
      });

      const merged = reset ? page.items : [...items, ...page.items];
      setItems(merged);
      setLastDoc(page.lastDoc);
      setHasMore(page.hasMore);

      if (isRealUser && page.items.length > 0) {
        const votes = await fetchUserUpvotedSet(
          page.items.map((i) => i.id),
          user.uid
        );
        setUpvotedIds((prev) => {
          const next = reset ? new Set<string>() : new Set(prev);
          votes.forEach((v) => next.add(v));
          return next;
        });
      }
    } catch (err: any) {
      console.error("Failed to load community gallery:", err);
      setErrorMsg("Could not load the Community Gallery right now. Please check your connection and try again.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    loadPage(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortBy, user?.uid]);

  const handleUpvote = async (item: CommunityCursor) => {
    if (!isRealUser) {
      showToast("Sign in with Google to upvote community cursors.");
      onLogin();
      return;
    }

    try {
      const result = await toggleCursorUpvote(item.id, user.uid);
      setUpvotedIds((prev) => {
        const next = new Set(prev);
        if (result.upvoted) next.add(item.id);
        else next.delete(item.id);
        return next;
      });
      setItems((prev) =>
        prev.map((c) => (c.id === item.id ? { ...c, upvotes: result.upvotes } : c))
      );
    } catch (err: any) {
      showToast(err?.message || "Could not update upvote.");
    }
  };

  const handleFork = async (item: CommunityCursor) => {
    setForkingId(item.id);
    try {
      const forkedProject = await forkCommunityCursor(item, user?.uid || null);
      showToast(`Forked "${item.title}" into Studio Timeline!`);
      onForkProject(forkedProject);
    } catch (err: any) {
      showToast(err?.message || "Failed to fork this cursor.");
    } finally {
      setForkingId(null);
    }
  };

  const filteredItems = items.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.creator_name.toLowerCase().includes(q) ||
      (item.tags || []).some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen flex flex-col text-[#F3EDE7]">
      {/* Header */}
      <header className="sticky top-0 z-20 px-4 sm:px-6 py-4 bg-[#1C1512]/90 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={onNavigateHome}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-[#B8ADA3] hover:text-white transition-colors cursor-pointer"
              title="Back to Home"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#E8793A]" />
                <span>Explore Community Gallery</span>
              </h1>
              <p className="text-[11px] text-[#B8ADA3]">
                Discover, upvote, and fork Windows cursors directly into your Studio timeline.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => loadPage(true)}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[#B8ADA3] hover:text-white transition-colors cursor-pointer"
              title="Refresh gallery"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            {!isRealUser && (
              <button
                onClick={onLogin}
                className="px-3.5 py-2 rounded-lg bg-[#E8793A] hover:bg-[#F2925C] text-[#1C1512] font-bold text-xs transition-all cursor-pointer"
              >
                Google Sign-In to Publish
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Filter Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="inline-flex p-1 rounded-xl bg-black/40 border border-white/10 w-fit">
            <button
              onClick={() => setSortBy("latest")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                sortBy === "latest"
                  ? "bg-[#E8793A] text-[#1C1512]"
                  : "text-[#B8ADA3] hover:text-white"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Latest</span>
            </button>
            <button
              onClick={() => setSortBy("popular")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                sortBy === "popular"
                  ? "bg-[#E8793A] text-[#1C1512]"
                  : "text-[#B8ADA3] hover:text-white"
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Most Upvoted</span>
            </button>
          </div>

          <div className="relative flex-1 sm:max-w-xs">
            <Search className="w-3.5 h-3.5 text-[#B8ADA3] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, tag, or creator..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white placeholder-[#B8ADA3]/60 focus:outline-none focus:border-[#E8793A]"
            />
          </div>
        </div>

        {/* Error */}
        {errorMsg && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-200">
            {errorMsg}
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-[#B8ADA3]">
            <Loader2 className="w-8 h-8 animate-spin text-[#E8793A]" />
            <span className="text-xs font-medium">Loading community cursors...</span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="py-16 px-6 text-center rounded-2xl bg-white/[0.02] border border-dashed border-white/10 space-y-3">
            <MousePointer className="w-9 h-9 text-[#E8793A]/70 mx-auto" />
            <h2 className="text-sm font-bold text-white">No cursors published yet</h2>
            <p className="text-xs text-[#B8ADA3] max-w-md mx-auto">
              Open any cursor inside the Editor, click <strong>Save</strong>, and toggle{" "}
              <strong>Publish to Community</strong> to share the first creation!
            </p>
            <button
              onClick={onNavigateHome}
              className="mt-2 px-4 py-2 rounded-xl bg-[#E8793A] hover:bg-[#F2925C] text-[#1C1512] font-bold text-xs cursor-pointer"
            >
              Create a Cursor
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map((item) => {
              const isUpvoted = upvotedIds.has(item.id);
              return (
                <article
                  key={item.id}
                  className="group p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.05] border border-white/10 hover:border-[#E8793A]/50 transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    {/* Preview Box */}
                    <div className="w-full h-32 rounded-xl bg-neutral-950/70 border border-white/5 flex items-center justify-center relative overflow-hidden">
                      <div
                        className="absolute inset-0 opacity-40 pointer-events-none"
                        style={{
                          backgroundImage:
                            "linear-gradient(45deg, #1b1b1b 25%, transparent 25%), linear-gradient(-45deg, #1b1b1b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1b1b1b 75%), linear-gradient(-45deg, transparent 75%, #1b1b1b 75%)",
                          backgroundSize: "10px 10px",
                          backgroundPosition: "0 0, 0 5px, 5px -5px, -5px 0",
                        }}
                      />
                      <CommunityPreviewThumb item={item} />
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/70 border border-white/10 text-[10px] font-mono text-[#E8793A] font-bold">
                        {item.fps} FPS • {item.frame_count}f
                      </span>
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/70 border border-white/10 text-[9px] font-mono text-[#B8ADA3]">
                        HS {item.hotspot_x},{item.hotspot_y}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-white truncate">{item.title}</h3>
                      <p className="text-[11px] text-[#B8ADA3] line-clamp-2 min-h-[2.4em]">
                        {item.description || `Custom animated cursor by ${item.creator_name}.`}
                      </p>
                    </div>

                    {item.tags?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {item.tags.slice(0, 4).map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono text-[#D6CAC0]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Creator & Actions */}
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {item.creator_photo ? (
                        <img
                          src={item.creator_photo}
                          alt={item.creator_name}
                          className="w-6 h-6 rounded-full object-cover border border-white/15 flex-shrink-0"
                        />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-[#E8793A]/20 text-[#FFA873] flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                          {item.creator_name?.[0]?.toUpperCase() || "C"}
                        </div>
                      )}
                      <span className="text-[11px] text-[#D6CAC0] truncate">
                        {item.creator_name}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => handleUpvote(item)}
                        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                          isUpvoted
                            ? "bg-pink-500/20 border-pink-400/50 text-pink-300"
                            : "bg-white/5 hover:bg-white/10 border-white/10 text-[#D6CAC0]"
                        }`}
                        title={isUpvoted ? "Remove upvote" : "Upvote cursor"}
                      >
                        <Heart className={`w-3.5 h-3.5 ${isUpvoted ? "fill-current" : ""}`} />
                        <span>{item.upvotes || 0}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleFork(item)}
                        disabled={forkingId === item.id}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#E8793A] hover:bg-[#F2925C] disabled:opacity-50 text-[#1C1512] text-[11px] font-bold transition-all cursor-pointer"
                        title="Fork / Remix into Editor Timeline"
                      >
                        {forkingId === item.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <GitFork className="w-3.5 h-3.5" />
                        )}
                        <span>Fork</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination Load More */}
        {hasMore && !loading && (
          <div className="flex justify-center pt-4">
            <button
              onClick={() => loadPage(false)}
              disabled={loadingMore}
              className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {loadingMore ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#E8793A]" />
                  <span>Loading more...</span>
                </>
              ) : (
                <span>Load More Cursors</span>
              )}
            </button>
          </div>
        )}
      </main>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-neutral-900 border border-white/10 text-xs font-semibold text-white shadow-2xl">
          {toast}
        </div>
      )}
    </div>
  );
};
