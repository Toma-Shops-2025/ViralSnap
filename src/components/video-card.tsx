import { useState, useEffect } from "react";
import {
  Heart,
  MessageCircle,
  Share2,
  Link2,
  MoreVertical,
  Gift,
  Plus,
  HeartOff,
} from "lucide-react";
import {
  markCreatorNotInterested,
  markVideoNotInterested,
} from "@/lib/feed-signals";
import { Link, useNavigate } from "@tanstack/react-router";
import { compact } from "@/lib/format";
import { getVideoPlaybackUrl, getVideoPosterUrl } from "@/lib/video";
import { VideoPlayer } from "./video-player";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { ReportDialog } from "./report-dialog";
import { CommentsSheet } from "./comments-sheet";
import { GiftDialog } from "./gift-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface VideoCardProps {
  video: any;
  isActive: boolean;
  isNear?: boolean;
  isMuted: boolean;
  volume?: number;
  loop?: boolean;
  playbackRate?: number;
  onEnded?: () => void;
  clearDisplay?: boolean;
  showCaptions?: boolean;
  allowAutoplay?: boolean;
  onNotInterested?: () => void;
}

export function VideoCard({
  video,
  isActive,
  isNear = false,
  isMuted,
  volume = 1,
  loop = true,
  playbackRate = 1,
  onEnded,
  clearDisplay = false,
  showCaptions = true,
  allowAutoplay = true,
  onNotInterested,
}: VideoCardProps) {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(video.like_count || 0);
  const [comments, setComments] = useState(video.comment_count || 0);
  const [following, setFollowing] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [captionExpanded, setCaptionExpanded] = useState(false);

  useEffect(() => {
    setCaptionExpanded(false);
  }, [video.id]);

  // Check initial like/follow status
  useEffect(() => {
    if (!user || !video) return;

    const checkStatus = async () => {
      const { data: like } = await supabase
        .from("likes")
        .select("id")
        .eq("video_id", video.id)
        .eq("user_id", user.id)
        .maybeSingle();
      setLiked(!!like);

      const { data: follow } = await supabase
        .from("follows")
        .select("id")
        .eq("following_id", video.creator_id)
        .eq("follower_id", user.id)
        .maybeSingle();
      setFollowing(!!follow);
    };

    checkStatus();
  }, [user, video]);

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      navigate({ to: "/welcome" });
      return;
    }

    const newLiked = !liked;
    setLiked(newLiked);
    setLikes((prev: number) => (newLiked ? prev + 1 : prev - 1));

    if (newLiked) {
      await supabase.from("likes").insert({ video_id: video.id, user_id: user.id });
    } else {
      await supabase.from("likes").delete().eq("video_id", video.id).eq("user_id", user.id);
    }
  };

  const handleFollow = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      navigate({ to: "/welcome" });
      return;
    }

    if (following) return;
    setFollowing(true);
    const { error } = await supabase.from("follows").insert({
      follower_id: user.id,
      following_id: video.creator_id,
    });
    if (error) {
      setFollowing(false);
      toast.error("Failed to follow");
    }
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.share) {
      navigator.share({
        title: video.title || "Check out this video on ViralSnap",
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard");
    }
  };

  const playbackUrl = getVideoPlaybackUrl(video);
  const posterUrl = getVideoPosterUrl(video);
  const captionText = `${video.title ?? ""} ${video.caption ?? ""}`.trim();
  const captionLikelyTruncated = captionText.length > 72;

  return (
    <div className="relative h-[100dvh] w-full shrink-0 snap-start snap-always bg-black">
      <VideoPlayer
        url={playbackUrl}
        poster={posterUrl}
        isActive={isActive}
        isNear={isNear}
        isMuted={isMuted}
        volume={volume}
        loop={loop}
        playbackRate={playbackRate}
        onEnded={onEnded}
        allowAutoplay={allowAutoplay}
      />

      {/* side actions */}
      {!clearDisplay && (
      <div className="absolute bottom-24 right-3 z-20 flex flex-col items-center gap-6">
        <div className="relative mb-2">
          <Link to="/u/$username" params={{ username: video.creator.username }}>
            <div className="h-12 w-12 overflow-hidden rounded-full border-2 border-white shadow-lg">
              {video.creator.avatar_url ? (
                <img
                  src={video.creator.avatar_url}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gray-400 to-gray-600 text-white font-bold">
                  {video.creator.display_name?.[0].toUpperCase()}
                </div>
              )}
            </div>
          </Link>
          {!following && video.creator_id !== user?.id && (
            <button
              onClick={handleFollow}
              className="absolute -bottom-2 left-1/2 grid h-5 w-5 -translate-x-1/2 place-items-center rounded-full bg-primary text-white ring-2 ring-black"
            >
              <Plus className="h-3 w-3" />
            </button>
          )}
        </div>

        <button
          onClick={handleLike}
          className="group flex flex-col items-center gap-1"
        >
          <div className={`rounded-full p-2.5 transition-all ${liked ? 'bg-primary shadow-glow' : 'bg-black/30 backdrop-blur-md hover:bg-black/50'}`}>
            <Heart className={`h-6 w-6 ${liked ? "fill-white text-white" : "text-white"}`} />
          </div>
          <span className="text-xs font-bold text-white drop-shadow-md">
            {compact(likes)}
          </span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setCommentsOpen(true);
          }}
          className="flex flex-col items-center gap-1"
        >
          <div className="rounded-full bg-black/30 p-2.5 backdrop-blur-md hover:bg-black/50 transition-colors">
            <MessageCircle className="h-6 w-6 text-white" />
          </div>
          <span className="text-xs font-bold text-white drop-shadow-md">
            {compact(comments)}
          </span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (!user) {
              navigate({ to: "/welcome" });
              return;
            }
            if (video.creator_id === user.id) {
              toast.info("You can't gift your own post");
              return;
            }
            setGiftOpen(true);
          }}
          className="flex flex-col items-center gap-1"
        >
          <div className="rounded-full bg-black/30 p-2.5 backdrop-blur-md hover:bg-black/50 transition-colors">
            <Gift className="h-6 w-6 text-gold" />
          </div>
          <span className="text-xs font-bold text-white drop-shadow-md">Gift</span>
        </button>

        {/* Always visible — was hidden on your own posts / clipped under Share */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="More options"
              onClick={(e) => e.stopPropagation()}
              className="flex flex-col items-center gap-1"
            >
              <div className="rounded-full bg-black/30 p-2.5 backdrop-blur-md hover:bg-black/50 transition-colors">
                <MoreVertical className="h-6 w-6 text-white" />
              </div>
              <span className="text-xs font-bold text-white drop-shadow-md">More</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            side="left"
            className="z-[80] min-w-[11rem]"
            onClick={(e) => e.stopPropagation()}
          >
            {video.creator_id === user?.id ? (
              <DropdownMenuItem disabled>This is your video</DropdownMenuItem>
            ) : (
              <>
                <DropdownMenuItem
                  onSelect={() => {
                    markVideoNotInterested(video.id);
                    onNotInterested?.();
                    toast.success("We'll show fewer videos like this");
                  }}
                >
                  <HeartOff className="mr-2 h-4 w-4" />
                  Not interested
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => {
                    if (!user) {
                      navigate({ to: "/welcome" });
                      return;
                    }
                    setReportOpen(true);
                  }}
                >
                  Report video
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => {
                    if (!user) {
                      navigate({ to: "/welcome" });
                      return;
                    }
                    const creatorId = video.creator_id || video.creator?.id;
                    if (!creatorId) return;
                    navigate({
                      to: "/report/user/$userId",
                      params: { userId: creatorId },
                      search: { username: video.creator?.username },
                    });
                  }}
                >
                  Report creator
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => {
                    const creatorId = video.creator_id || video.creator?.id;
                    if (!creatorId) return;
                    markCreatorNotInterested(creatorId);
                    onNotInterested?.();
                    toast.success(
                      `We'll show less from @${video.creator?.username ?? "this creator"}`,
                    );
                  }}
                >
                  <HeartOff className="mr-2 h-4 w-4" />
                  Not interested in creator
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-rose-400 focus:text-rose-400"
                  onSelect={() => {
                    if (!user) {
                      navigate({ to: "/welcome" });
                      return;
                    }
                    const creatorId = video.creator_id || video.creator?.id;
                    if (!creatorId) return;
                    navigate({
                      to: "/block/$userId",
                      params: { userId: creatorId },
                      search: { username: video.creator?.username },
                    });
                  }}
                >
                  Block creator
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <button
          onClick={handleShare}
          className="flex flex-col items-center gap-1"
        >
          <div className="rounded-full bg-black/30 p-2.5 backdrop-blur-md hover:bg-black/50 transition-colors">
            <Share2 className="h-6 w-6 text-white" />
          </div>
          <span className="text-xs font-bold text-white drop-shadow-md">Share</span>
        </button>
      </div>
      )}

      {/* Bottom metadata — short gradient band so the frame stays visible */}
      {!clearDisplay && (
        <>
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[9] h-28 bg-gradient-to-t from-black/85 via-black/45 to-transparent sm:h-32"
            aria-hidden
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-4 pb-12 pr-16">
            <div className="space-y-1.5">
              {video.product_url && (
                <a
                  href={video.product_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pointer-events-auto inline-flex max-w-full items-center gap-2 rounded-full border border-white/10 bg-black/50 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md"
                >
                  <Link2 className="h-3.5 w-3.5 shrink-0 text-gold" />
                  <span className="truncate">
                    {video.product_cta || video.product_title || "Visit link"}
                  </span>
                </a>
              )}
              <Link
                to="/u/$username"
                params={{ username: video.creator.username }}
                className="pointer-events-auto block font-display text-base font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] hover:underline"
              >
                @{video.creator.username}
              </Link>
              {(video.caption || video.title) && (
                <div className="min-w-0">
                  {showCaptions ? (
                    <button
                      type="button"
                      aria-expanded={captionExpanded}
                      onClick={(e) => {
                        e.stopPropagation();
                        setCaptionExpanded((v) => !v);
                      }}
                      className="pointer-events-auto w-full text-left text-sm leading-snug text-white/95 [text-shadow:0_1px_3px_rgba(0,0,0,0.95)]"
                    >
                      <span className={captionExpanded ? "" : "line-clamp-2"}>
                        {video.title && (
                          <span className="font-bold">{video.title} </span>
                        )}
                        {video.caption}
                      </span>
                      {!captionExpanded && captionLikelyTruncated && (
                        <span className="mt-0.5 block text-xs font-semibold text-white/70">
                          Tap for full caption
                        </span>
                      )}
                    </button>
                  ) : (
                    <p className="line-clamp-2 text-sm leading-snug text-white/90 [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">
                      {video.title && <span className="font-bold">{video.title} </span>}
                      {video.caption}
                    </p>
                  )}
                </div>
              )}
              {video.tags && video.tags.length > 0 && (
                <div className="flex flex-wrap gap-x-2 gap-y-0.5">
                  {video.tags.map((tag: string) => (
                    <Link
                      key={tag}
                      to="/"
                      className="pointer-events-auto text-sm font-bold text-primary drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] hover:underline"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      <ReportDialog
        open={reportOpen}
        onOpenChange={setReportOpen}
        targetType="post"
        targetId={video.id}
      />

      <CommentsSheet
        open={commentsOpen}
        onOpenChange={setCommentsOpen}
        videoId={video.id}
        onCommentAdded={() => setComments((n: number) => n + 1)}
      />

      <GiftDialog
        open={giftOpen}
        onOpenChange={setGiftOpen}
        receiverId={video.creator_id}
        receiverName={video.creator?.username ?? "creator"}
        videoId={video.id}
      />
    </div>
  );
}
