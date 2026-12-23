import {useEffect, useMemo, useState} from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Captions,
  Maximize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  formatDuration,
  type FarmVideoChapter,
  type FarmVideoTour,
} from '../data/agribusiness';

interface FarmVideoShowcaseProps {
  videos: FarmVideoTour[];
  activeVideoId: string;
  onSelectVideo: (videoId: string) => void;
  savedVideoIds: string[];
  onToggleSaveVideo: (videoId: string) => void;
  onInvestPlan: (planId: string) => void;
  fullscreenVideo: FarmVideoTour | null;
  onOpenFullscreen: (video: FarmVideoTour) => void;
  onCloseFullscreen: () => void;
}

const SPEED_OPTIONS = [1, 1.5, 2] as const;

function CinemaStage({
  video,
  isFullscreen = false,
  isSaved,
  onToggleSave,
  onInvestPlan,
  onOpenFullscreen,
  onCloseFullscreen,
}: {
  video: FarmVideoTour;
  isFullscreen?: boolean;
  isSaved: boolean;
  onToggleSave: () => void;
  onInvestPlan: (planId: string) => void;
  onOpenFullscreen?: () => void;
  onCloseFullscreen?: () => void;
}) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [showCaptions, setShowCaptions] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [speed, setSpeed] = useState<(typeof SPEED_OPTIONS)[number]>(1);

  useEffect(() => {
    setElapsedSec(0);
    setIsPlaying(true);
  }, [video.id]);

  // Smooth playback ticker honoring selected playback speed
  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = Math.max(250, Math.round(1000 / speed));
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= video.durationSec) return 0;
        return prev + 1;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, speed, video.durationSec]);

  const currentChapterIndex = useMemo(() => {
    let index = 0;
    for (let i = 0; i < video.chapters.length; i += 1) {
      if (elapsedSec >= video.chapters[i].timeSec) {
        index = i;
      }
    }
    return index;
  }, [video.chapters, elapsedSec]);

  const activeChapter: FarmVideoChapter = video.chapters[currentChapterIndex] ?? video.chapters[0];
  const progressPct = Math.min(100, (elapsedSec / Math.max(1, video.durationSec)) * 100);

  const handleJumpChapter = (delta: number) => {
    const nextIdx =
      (currentChapterIndex + delta + video.chapters.length) % video.chapters.length;
    setElapsedSec(video.chapters[nextIdx].timeSec);
    setIsPlaying(true);
  };

  const handleCycleSpeed = () => {
    const idx = SPEED_OPTIONS.indexOf(speed);
    setSpeed(SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length]);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[#84CC16]/30 bg-[#070A07] shadow-[0_32px_80px_-28px_rgba(0,0,0,0.94)]">
      {/* Main cinematic frame with smooth stacked cross-dissolve */}
      <div
        className={`relative w-full overflow-hidden bg-black ${
          isFullscreen ? 'aspect-[16/9] max-h-[68svh]' : 'aspect-[16/9]'
        }`}
      >
        {video.chapters.map((chapter, idx) => {
          const isCurrent = idx === currentChapterIndex;
          return (
            <img
              key={`${video.id}-${chapter.label}`}
              src={chapter.image}
              alt={chapter.label}
              referrerPolicy="no-referrer"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-in-out ${
                chapter.motion === 'zoom' ? 'cinema-motion-zoom' : 'cinema-motion-pan'
              } ${isPlaying ? '' : 'cinema-paused'} ${isCurrent ? 'opacity-100 z-0' : 'opacity-0 -z-10'}`}
            />
          );
        })}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/88 via-black/10 to-black/48"
        />

        {/* Top overlay info */}
        <div className="absolute inset-x-0 top-0 z-20 p-4 sm:p-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A3E635]">
              {video.category} · {video.location}
            </p>
            <h3 className="mt-1 font-display text-[20px] sm:text-[26px] font-semibold uppercase tracking-[0.02em] text-white leading-tight truncate">
              {video.title}
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleSave}
              aria-label={isSaved ? 'Remove video from saved' : 'Save farm video'}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-[#84CC16] border-[#84CC16] text-[#050805]'
                  : 'bg-black/55 border-white/20 text-white hover:border-[#84CC16]/70'
              }`}
            >
              {isSaved ? (
                <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Bookmark className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {isFullscreen && onCloseFullscreen ? (
              <button
                type="button"
                onClick={onCloseFullscreen}
                aria-label="Close cinema player"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/60 border border-white/25 text-white hover:border-white/60 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              onOpenFullscreen && (
                <button
                  type="button"
                  onClick={onOpenFullscreen}
                  aria-label="Open video in theater mode"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/55 border border-white/20 text-white hover:border-[#84CC16]/70 transition-colors cursor-pointer"
                >
                  <Maximize2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )
            )}
          </div>
        </div>

        {/* Center resume button when paused */}
        {!isPlaying && (
          <button
            type="button"
            onClick={() => setIsPlaying(true)}
            aria-label="Resume farm tour playback"
            className="absolute inset-0 z-20 m-auto h-16 w-16 flex items-center justify-center rounded-full bg-[#84CC16] text-[#050805] shadow-[0_12px_32px_rgba(0,0,0,0.65)] hover:bg-[#A3E635] transition-colors cursor-pointer"
          >
            <Play className="h-6 w-6 ml-0.5" aria-hidden="true" />
          </button>
        )}

        {/* Subtitles caption line */}
        {showCaptions && (
          <div className="absolute inset-x-4 sm:inset-x-6 bottom-4 sm:bottom-5 z-20 pointer-events-none flex justify-center">
            <p className="max-w-[70ch] rounded-lg bg-black/74 backdrop-blur-md border border-white/15 px-4 py-2 text-center text-[13px] sm:text-[14px] leading-snug text-[#F4F7F2]">
              <span className="font-semibold text-[#A3E635] mr-2">
                {activeChapter.label}:
              </span>
              {activeChapter.caption}
            </p>
          </div>
        )}
      </div>

      {/* Controls bar */}
      <div className="p-4 sm:p-5 bg-[#090C09] border-t border-white/10 space-y-4">
        <div className="space-y-1.5">
          <input
            type="range"
            min={0}
            max={video.durationSec}
            value={elapsedSec}
            aria-label="Seek video timeline"
            onChange={(event) => setElapsedSec(Number(event.target.value))}
            className="w-full agro-slider cursor-pointer"
            style={{
              background: `linear-gradient(to right, #84CC16 ${progressPct}%, rgba(255,255,255,0.16) ${progressPct}%)`,
            }}
          />
          <div className="flex items-center justify-between text-[12px] text-[#9CA3AF] tabular-nums">
            <span>{formatDuration(elapsedSec)}</span>
            <span>
              Scene {currentChapterIndex + 1}/{video.chapters.length} · {activeChapter.label}
            </span>
            <span>{video.durationLabel}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleJumpChapter(-1)}
              aria-label="Previous scene"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/[0.06] border border-white/10 text-white hover:border-[#84CC16]/50 transition-colors cursor-pointer"
            >
              <SkipBack className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#84CC16] px-4 py-2 text-[13px] font-semibold text-[#050805] hover:bg-[#A3E635] transition-colors whitespace-nowrap cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" /> Play
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => handleJumpChapter(1)}
              aria-label="Next scene"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/[0.06] border border-white/10 text-white hover:border-[#84CC16]/50 transition-colors cursor-pointer"
            >
              <SkipForward className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleCycleSpeed}
              aria-label={`Change playback speed, currently ${speed}x`}
              className="inline-flex h-10 min-w-[46px] items-center justify-center rounded-lg bg-white/[0.06] border border-white/10 px-2.5 text-[12px] font-semibold text-[#E2E8F0] hover:border-[#84CC16]/50 transition-colors tabular-nums cursor-pointer"
            >
              {speed}x
            </button>
            <button
              type="button"
              onClick={() => setShowCaptions((prev) => !prev)}
              aria-label={showCaptions ? 'Hide captions' : 'Show captions'}
              aria-pressed={showCaptions}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                showCaptions
                  ? 'bg-[#84CC16]/15 border-[#84CC16]/45 text-[#A3E635]'
                  : 'bg-white/[0.06] border-white/10 text-[#9CA3AF]'
              }`}
            >
              <Captions className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setIsMuted((prev) => !prev)}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              aria-pressed={isMuted}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/[0.06] border border-white/10 text-white hover:border-[#84CC16]/50 transition-colors cursor-pointer"
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4 text-[#9CA3AF]" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#A3E635]" aria-hidden="true" />
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => onInvestPlan(video.linkedPlanId)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#FACC15]/45 bg-[#FACC15]/10 px-4 py-2 text-[13px] font-semibold text-[#FEF08A] hover:bg-[#FACC15] hover:text-[#050805] transition-colors whitespace-nowrap cursor-pointer"
          >
            Invest in This Sector
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable horizontal strip for 3–5 chapters */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 pt-3 border-t border-white/10">
          {video.chapters.map((chapter, index) => {
            const active = index === currentChapterIndex;
            return (
              <button
                key={chapter.label}
                type="button"
                onClick={() => {
                  setElapsedSec(chapter.timeSec);
                  setIsPlaying(true);
                }}
                className={`text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#84CC16]/14 border-[#84CC16]/45 text-white'
                    : 'bg-white/[0.03] border-white/10 text-[#9CA3AF] hover:text-white hover:border-white/25'
                }`}
              >
                <span
                  className={`block text-[11px] tabular-nums ${
                    active ? 'text-[#A3E635] font-semibold' : 'text-[#9CA3AF]'
                  }`}
                >
                  0{index + 1} · {formatDuration(chapter.timeSec)}
                </span>
                <p className="mt-0.5 text-[12px] font-medium truncate">{chapter.label}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function FarmVideoShowcase({
  videos,
  activeVideoId,
  onSelectVideo,
  savedVideoIds,
  onToggleSaveVideo,
  onInvestPlan,
  fullscreenVideo,
  onOpenFullscreen,
  onCloseFullscreen,
}: FarmVideoShowcaseProps) {
  const activeVideo = videos.find((v) => v.id === activeVideoId) ?? videos[0];

  useEffect(() => {
    if (!fullscreenVideo) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseFullscreen();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreenVideo, onCloseFullscreen]);

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8">
          <CinemaStage
            video={activeVideo}
            isSaved={savedVideoIds.includes(activeVideo.id)}
            onToggleSave={() => onToggleSaveVideo(activeVideo.id)}
            onInvestPlan={onInvestPlan}
            onOpenFullscreen={() => onOpenFullscreen(activeVideo)}
          />
        </div>

        <div className="lg:col-span-4 space-y-3">
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#A3E635] mb-3">
            Virtual Field Tours ({videos.length})
          </p>
          {videos.map((video) => {
            const isActive = video.id === activeVideo.id;
            const isSaved = savedVideoIds.includes(video.id);
            return (
              <button
                key={video.id}
                type="button"
                onClick={() => onSelectVideo(video.id)}
                className={`group w-full text-left flex gap-3.5 p-3 rounded-xl border transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-[#84CC16]/12 border-[#84CC16]/50'
                    : 'bg-white/[0.03] border-white/10 hover:border-[#84CC16]/35'
                }`}
              >
                <div className="relative w-28 sm:w-32 aspect-[16/10] rounded-lg overflow-hidden shrink-0 bg-black">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${
                        isActive ? 'bg-[#84CC16] text-[#050805]' : 'bg-black/65 text-white'
                      }`}
                    >
                      <Play className="h-3.5 w-3.5 ml-0.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>

                <div className="min-w-0 flex flex-col justify-between py-0.5">
                  <div>
                    <p className="text-[11px] font-medium text-[#A3E635] uppercase tracking-[0.06em]">
                      {video.category}
                    </p>
                    <h4 className="mt-0.5 text-[14px] font-semibold text-white leading-snug line-clamp-2">
                      {video.title}
                    </h4>
                  </div>
                  <div className="flex items-center gap-2 text-[12px] text-[#9CA3AF] tabular-nums">
                    <span>{video.durationLabel}</span>
                    {isSaved && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#FACC15]">Saved</span>
                      </>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {fullscreenVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10 bg-black/90 backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          aria-label={fullscreenVideo.title}
          onClick={onCloseFullscreen}
        >
          <div
            className="w-full max-w-[1040px] max-h-[calc(100svh-2rem)] overflow-y-auto animate-modal-rise"
            onClick={(event) => event.stopPropagation()}
          >
            <CinemaStage
              video={fullscreenVideo}
              isFullscreen
              isSaved={savedVideoIds.includes(fullscreenVideo.id)}
              onToggleSave={() => onToggleSaveVideo(fullscreenVideo.id)}
              onInvestPlan={(planId) => {
                onCloseFullscreen();
                onInvestPlan(planId);
              }}
              onCloseFullscreen={onCloseFullscreen}
            />
          </div>
        </div>
      )}
    </>
  );
}
