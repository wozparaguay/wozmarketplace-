import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Star,
  ChevronRight,
  ChevronLeft,
  Instagram,
  ThumbsUp,
  ThumbsDown,
  Forward,
  Bookmark,
  MoreHorizontal,
  Repeat,
  Link2,
  Flag,
  Check,
  Gauge,
} from 'lucide-react';
import { Product, ProductVideo } from '@/app/context/CartContext';
import { useCountry } from '@/app/context/CountryContext';
import { VerifiedBadge } from '@/app/components/VerifiedBadge';
import { toast } from 'sonner';
import { publicAsset } from '@/app/utils/publicAsset';

interface ProductVideosSectionProps {
  product: Product;
  allProducts: Product[];
}

const VIDEO_LIKES_STORAGE_KEY = 'woz_video_likes_v1';
const VIDEO_DISLIKES_STORAGE_KEY = 'woz_video_dislikes_v1';
const VIDEO_SAVED_STORAGE_KEY = 'woz_video_saved_v1';

function parseDurationToSeconds(duration: string): number {
  const parts = duration.split(':').map(Number);
  if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  return 60;
}

function formatSeconds(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtube.com')) {
      const v = u.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}?autoplay=1`;
      if (u.pathname.includes('/shorts/')) {
        const id = u.pathname.split('/shorts/')[1]?.split('/')[0];
        if (id) return `https://www.youtube.com/embed/${id}?autoplay=1`;
      }
    }
    if (u.hostname === 'youtu.be') {
      const id = u.pathname.replace('/', '');
      if (id) return `https://www.youtube.com/embed/${id}?autoplay=1`;
    }
  } catch {
    return null;
  }
  return null;
}

function getInstagramEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (!u.hostname.includes('instagram.com')) return null;
    const match = u.pathname.match(/\/(reel|reels|p|tv)\/([A-Za-z0-9_-]+)/);
    if (!match) return null;
    const type = match[1] === 'reels' ? 'reel' : match[1];
    const shortcode = match[2];
    return `https://www.instagram.com/${type}/${shortcode}/embed/`;
  } catch {
    return null;
  }
}

function getBaseLikesForVideo(video: ProductVideo, index: number): number {
  if (typeof video.likes === 'number') return video.likes;
  let hash = 0;
  for (let i = 0; i < video.id.length; i++) {
    hash = (hash * 31 + video.id.charCodeAt(i)) % 1000;
  }
  return 42 + ((hash + index * 19) % 140);
}

function getSellerInstagramHandle(name: string): string {
  const cleaned = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  return cleaned || 'wozmarketplace';
}

const ProductVideosSection = ({
  product,
  allProducts,
}: ProductVideosSectionProps) => {
  const navigate = useNavigate();
  const { formatPrice } = useCountry();

  const videos: ProductVideo[] =
    product.videos && product.videos.length > 0 ? product.videos : [];

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [videoAspectMode, setVideoAspectMode] = useState<'9:16' | '1.91:1'>('9:16');
  const [totalDuration, setTotalDuration] = useState(
    parseDurationToSeconds(videos[0]?.duration || '0:45')
  );

  // Persistent functional likes, dislikes & saved videos per video ID
  const [likedVideoIds, setLikedVideoIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(VIDEO_LIKES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [dislikedVideoIds, setDislikedVideoIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(VIDEO_DISLIKES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [savedVideoIds, setSavedVideoIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(VIDEO_SAVED_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [isLooping, setIsLooping] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [availableViewportHeight, setAvailableViewportHeight] = useState<number>(0);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    try {
      localStorage.setItem(VIDEO_LIKES_STORAGE_KEY, JSON.stringify(likedVideoIds));
    } catch {
      // ignore storage errors
    }
  }, [likedVideoIds]);

  useEffect(() => {
    try {
      localStorage.setItem(VIDEO_DISLIKES_STORAGE_KEY, JSON.stringify(dislikedVideoIds));
    } catch {
      // ignore storage errors
    }
  }, [dislikedVideoIds]);

  useEffect(() => {
    try {
      localStorage.setItem(VIDEO_SAVED_STORAGE_KEY, JSON.stringify(savedVideoIds));
    } catch {
      // ignore storage errors
    }
  }, [savedVideoIds]);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const moreMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const measureAvailableHeight = () => {
      const mobile = window.innerWidth < 768;
      setIsMobileViewport(mobile);

      const viewportH = window.visualViewport?.height || window.innerHeight || 0;
      if (!viewportH) return;

      let topChrome = 0;
      const headerEl = document.querySelector('header');
      if (headerEl) {
        const rect = headerEl.getBoundingClientRect();
        if (rect.height > 0) topChrome = Math.max(topChrome, rect.height);
      }
      document.querySelectorAll<HTMLElement>('.sticky.top-0').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.height > 0 && rect.height < 220) {
          topChrome = Math.max(topChrome, rect.height);
        }
      });

      let bottomChrome = 0;
      const footerEl = document.querySelector('footer');
      if (footerEl) {
        const style = window.getComputedStyle(footerEl);
        if (style.display !== 'none' && style.position === 'fixed') {
          bottomChrome = footerEl.getBoundingClientRect().height;
        }
      }

      const clearance = bottomChrome > 0 ? 12 : 24;
      setAvailableViewportHeight(
        Math.max(300, Math.floor(viewportH - topChrome - bottomChrome - clearance))
      );
    };

    measureAvailableHeight();
    window.addEventListener('resize', measureAvailableHeight);
    window.addEventListener('orientationchange', measureAvailableHeight);
    window.visualViewport?.addEventListener('resize', measureAvailableHeight);

    return () => {
      window.removeEventListener('resize', measureAvailableHeight);
      window.removeEventListener('orientationchange', measureAvailableHeight);
      window.visualViewport?.removeEventListener('resize', measureAvailableHeight);
    };
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, activeIndex]);

  const activeVideo = videos[activeIndex] || videos[0];
  const youtubeEmbed = activeVideo?.videoUrl
    ? getYouTubeEmbedUrl(activeVideo.videoUrl)
    : null;
  const instagramEmbed = activeVideo?.videoUrl
    ? getInstagramEmbedUrl(activeVideo.videoUrl)
    : null;
  const hasNativeVideo = Boolean(
    activeVideo?.videoUrl && !youtubeEmbed && !instagramEmbed
  );

  const isVideoLiked = (id: string) => likedVideoIds.includes(id);
  const isVideoDisliked = (id: string) => dislikedVideoIds.includes(id);
  const isVideoSaved = (id: string) => savedVideoIds.includes(id);

  const getVideoLikesCount = (video: ProductVideo, idx: number) => {
    const base = getBaseLikesForVideo(video, idx);
    return base + (isVideoLiked(video.id) ? 1 : 0);
  };

  const handleToggleVideoLike = (videoId: string) => {
    setLikedVideoIds((prev) => {
      if (prev.includes(videoId)) {
        return prev.filter((id) => id !== videoId);
      }
      return [...prev, videoId];
    });
    setDislikedVideoIds((prev) => prev.filter((id) => id !== videoId));
  };

  const handleToggleVideoDislike = (videoId: string) => {
    setDislikedVideoIds((prev) => {
      if (prev.includes(videoId)) {
        return prev.filter((id) => id !== videoId);
      }
      return [...prev, videoId];
    });
    setLikedVideoIds((prev) => prev.filter((id) => id !== videoId));
  };

  const handleToggleVideoSave = (videoId: string) => {
    setSavedVideoIds((prev) => {
      const exists = prev.includes(videoId);
      toast.success(exists ? 'Video quitado de guardados' : 'Video guardado');
      return exists ? prev.filter((id) => id !== videoId) : [...prev, videoId];
    });
  };

  useEffect(() => {
    setActiveIndex(0);
    setIsPlaying(false);
    setCurrentTime(0);
  }, [product.id]);

  useEffect(() => {
    setCurrentTime(0);
    setTotalDuration(parseDurationToSeconds(activeVideo?.duration || '0:45'));
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.playbackRate = playbackRate;
    }
  }, [activeIndex, activeVideo?.id, activeVideo?.duration]);

  useEffect(() => {
    if (!isPlaying || hasNativeVideo || youtubeEmbed || instagramEmbed) return;
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= totalDuration) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, hasNativeVideo, youtubeEmbed, instagramEmbed, totalDuration]);

  const handleTogglePlay = () => {
    if (hasNativeVideo && videoRef.current) {
      if (!videoRef.current.paused) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const handleSeek = (val: number) => {
    setCurrentTime(val);
    if (hasNativeVideo && videoRef.current) {
      videoRef.current.currentTime = val;
    }
  };

  const handleSelectVideo = (index: number) => {
    setActiveIndex(index);
    setIsPlaying(true);
  };

  const handleShareVideo = () => {
    if (navigator.share) {
      navigator.share({
        title: activeVideo.title,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Enlace del video copiado');
    }
  };

  if (!activeVideo) {
    return null;
  }

  const featuredProducts: Product[] = (() => {
    const ids = activeVideo.featuredProductIds || [product.id];
    const matched = ids
      .map((fid) => allProducts.find((p) => p.id === fid))
      .filter((p): p is Product => Boolean(p));

    const extras = allProducts.filter(
      (p) => !matched.some((m) => m.id === p.id)
    );
    return [...matched, ...extras].slice(0, 4);
  })();

  const scrollCarousel = (dir: 'left' | 'right') => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({
      left: dir === 'right' ? 280 : -280,
      behavior: 'smooth',
    });
  };

  const remainingTime = Math.max(0, totalDuration - currentTime);
  const progressPercent =
    totalDuration > 0 ? Math.min(100, Math.max(0, (currentTime / totalDuration) * 100)) : 0;
  const activeLiked = isVideoLiked(activeVideo.id);
  const activeDisliked = isVideoDisliked(activeVideo.id);
  const activeSaved = isVideoSaved(activeVideo.id);
  const activeLikesCount = getVideoLikesCount(activeVideo, activeIndex);
  const activeDescription =
    activeVideo.description ||
    `Demostración real de ${product.name} presentada por ${activeVideo.creatorName}. Descubre sus terminaciones, rendimiento y funciones clave antes de comprar.`;
  const activeInstagramHandle = (
    activeVideo.creatorInstagram ||
    (activeVideo.creatorName === product.vendorName ? product.vendorInstagram : undefined) ||
    getSellerInstagramHandle(activeVideo.creatorName)
  ).replace(/^@/, '');

  return (
    <section className="mb-12">
      {/* Header Row */}
      <div className="mb-4">
        <h2 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight">
          Videos de productos
        </h2>
      </div>

      {/* Mobile: 100% Full-Width Vertical Reel | Desktop & Tablet (md+): YouTube Watch Page Space Occupation (8/4) */}
      <div className="bg-white">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-7 items-start">
          {/* LEFT PRIMARY COLUMN (YouTube-style 67% width on md+) */}
          <div className="md:col-span-8 flex flex-col bg-white min-w-0">
            {/* Mobile: 9:16 / 1.91:1 full container width | Desktop: 16:9 YouTube Theater Stage */}
            {hasNativeVideo ? (
              <div className="w-full bg-white scroll-mt-[120px]">
                <div
                  className={`relative w-full overflow-hidden group rounded-2xl ${
                    videoAspectMode === '9:16'
                      ? 'aspect-[9/16] max-h-[calc(100dvh-180px)] bg-transparent md:aspect-video md:max-h-[520px] md:bg-zinc-950'
                      : 'aspect-[1.91/1] md:aspect-video md:max-h-[520px] md:bg-zinc-950'
                  }`}
                  style={
                    isMobileViewport && videoAspectMode === '9:16' && availableViewportHeight > 0
                      ? { maxHeight: `${availableViewportHeight}px` }
                      : undefined
                  }
                >
                  {/* Desktop-only YouTube-style subtle ambient backdrop behind vertical videos */}
                  {videoAspectMode === '9:16' && activeVideo.thumbnail && (
                    <img
                      src={activeVideo.thumbnail}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="hidden md:block absolute inset-0 w-full h-full object-cover blur-3xl opacity-35 scale-110 pointer-events-none"
                    />
                  )}

                  <video
                    ref={videoRef}
                    src={activeVideo.videoUrl}
                    poster={activeVideo.thumbnail}
                    muted={isMuted}
                    loop={isLooping}
                    playsInline
                    preload="metadata"
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                    onLoadedMetadata={(e) => {
                      const vid = e.currentTarget;
                      if (isFinite(vid.duration) && vid.duration > 0) {
                        setTotalDuration(vid.duration);
                      }
                      if (vid.videoWidth && vid.videoHeight) {
                        const ratio = vid.videoWidth / vid.videoHeight;
                        setVideoAspectMode(ratio > 1.15 ? '1.91:1' : '9:16');
                      }
                    }}
                    onEnded={() => setIsPlaying(false)}
                    onClick={handleTogglePlay}
                    className={`relative z-[1] w-full h-full object-center cursor-pointer block ${
                      videoAspectMode === '9:16'
                        ? 'object-cover md:object-contain'
                        : 'object-cover'
                    }`}
                  />

                  {/* Minimalist Center Play Overlay */}
                  {!isPlaying && (
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      aria-label="Reproducir video"
                      className="absolute inset-0 z-10 m-auto w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-black/45 hover:bg-black/60 backdrop-blur-[2px] border border-white/85 text-white flex items-center justify-center transition-transform hover:scale-105"
                    >
                      <Play className="w-5 h-5 fill-white ml-0.5" />
                    </button>
                  )}

                  {/* Ultra-Minimalist Bottom Controls */}
                  <div className="absolute bottom-0 inset-x-0 z-10 bg-gradient-to-t from-black/60 via-black/20 to-transparent px-3.5 pb-2.5 pt-6 flex items-center gap-2.5 text-white">
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
                      className="text-white/90 hover:text-white transition-colors shrink-0 p-0.5"
                    >
                      {isPlaying ? (
                        <Pause className="w-3.5 h-3.5 fill-current" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current" />
                      )}
                    </button>

                    <div className="relative flex-1 h-5 flex items-center cursor-pointer group/bar">
                      <div className="w-full h-[2px] group-hover/bar:h-[3px] bg-white/30 rounded-full overflow-hidden transition-all">
                        <div
                          className="h-full bg-white/95 rounded-full transition-[width] duration-75"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                      <input
                        type="range"
                        aria-label="Progreso del video"
                        min={0}
                        max={totalDuration || 1}
                        step={0.1}
                        value={Math.min(currentTime, totalDuration)}
                        onChange={(e) => handleSeek(Number(e.target.value))}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                    </div>

                    <span className="text-[10px] font-normal tabular-nums tracking-tight shrink-0 text-white/80">
                      -{formatSeconds(remainingTime)}
                    </span>

                    <button
                      type="button"
                      onClick={() => setIsMuted((v) => !v)}
                      aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
                      className="text-white/90 hover:text-white transition-colors shrink-0 p-0.5"
                    >
                      {isMuted ? (
                        <VolumeX className="w-3.5 h-3.5" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ) : instagramEmbed ? (
              <div className="w-full bg-white scroll-mt-[120px]">
                <div
                  className="relative w-full aspect-[9/16] max-h-[calc(100dvh-180px)] md:aspect-video md:max-h-[520px] md:bg-zinc-950 rounded-2xl overflow-hidden bg-transparent"
                  style={
                    isMobileViewport && availableViewportHeight > 0
                      ? { maxHeight: `${availableViewportHeight}px` }
                      : undefined
                  }
                >
                  <iframe
                    src={instagramEmbed}
                    title={activeVideo.title}
                    className="absolute left-1/2 -translate-x-1/2 -top-[56px] w-[144%] h-[calc(100%+190px)] border-0"
                    scrolling="no"
                    sandbox="allow-scripts allow-same-origin allow-presentation"
                    allow="autoplay; encrypted-media; picture-in-picture"
                  />
                </div>
              </div>
            ) : (
              <div className="relative bg-black aspect-video sm:aspect-[16/10] w-full rounded-2xl overflow-hidden group">
                {youtubeEmbed && isPlaying ? (
                  <iframe
                    src={youtubeEmbed}
                    title={activeVideo.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div
                    onClick={handleTogglePlay}
                    className="relative w-full h-full flex items-center justify-center bg-black cursor-pointer overflow-hidden"
                  >
                    <img
                      src={activeVideo.thumbnail}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-30 scale-110"
                    />
                    <div className="relative h-full aspect-[9/16] max-w-full bg-zinc-900 overflow-hidden">
                      <img
                        src={activeVideo.thumbnail}
                        alt={activeVideo.title}
                        referrerPolicy="no-referrer"
                        className={`w-full h-full object-cover transition-transform duration-700 ${
                          isPlaying ? 'scale-105' : 'scale-100'
                        }`}
                      />
                      {captionsOn && isPlaying && (
                        <div className="absolute bottom-14 inset-x-3 text-center">
                          <span className="inline-block bg-black/75 text-white text-xs px-2.5 py-1 rounded-md leading-snug">
                            {activeVideo.title}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Minimalist Center Play Overlay */}
                {!isPlaying && (
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    aria-label="Reproducir video"
                    className="absolute inset-0 m-auto w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-black/40 hover:bg-black/55 backdrop-blur-[2px] border border-white/80 text-white flex items-center justify-center transition-transform hover:scale-105"
                  >
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </button>
                )}

                {/* Ultra-Minimalist Bottom Player Controls */}
                {!(youtubeEmbed && isPlaying) && (
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent px-3 pb-2 pt-5 flex items-center gap-2 text-white">
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
                      className="text-white/90 hover:text-white transition-colors shrink-0 p-0.5"
                    >
                      {isPlaying ? (
                        <Pause className="w-3.5 h-3.5 fill-current" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current" />
                      )}
                    </button>

                    <div className="relative flex-1 h-5 flex items-center cursor-pointer group/bar">
                      <div className="w-full h-[2px] group-hover/bar:h-[3px] bg-white/30 rounded-full overflow-hidden transition-all">
                        <div
                          className="h-full bg-white/95 rounded-full transition-[width] duration-75"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                      <input
                        type="range"
                        aria-label="Progreso del video"
                        min={0}
                        max={totalDuration || 1}
                        step={0.1}
                        value={Math.min(currentTime, totalDuration)}
                        onChange={(e) => handleSeek(Number(e.target.value))}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                    </div>

                    <span className="text-[10px] font-normal tabular-nums tracking-tight shrink-0 text-white/80">
                      -{formatSeconds(remainingTime)}
                    </span>

                    <button
                      type="button"
                      onClick={() => setCaptionsOn((v) => !v)}
                      className={`px-1 py-0.5 rounded text-[9px] font-medium border transition-colors shrink-0 ${
                        captionsOn
                          ? 'bg-white/25 border-white/80 text-white'
                          : 'border-white/40 text-white/70'
                      }`}
                    >
                      CC
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsMuted((v) => !v)}
                      aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
                      className="text-white/90 hover:text-white transition-colors shrink-0 p-0.5"
                    >
                      {isMuted ? (
                        <VolumeX className="w-3.5 h-3.5" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Clean Structured Video Details Below Frame: Title + Verified Seller + Functional Likes + Description */}
            <div className="pt-4 pb-3 bg-white space-y-3">
              {/* Video Title */}
              <h3 className="text-[15px] sm:text-base font-semibold text-gray-900 leading-snug">
                {activeVideo.title}
              </h3>

              {/* Seller Verified Row + Functional Like & Share Actions */}
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 text-gray-800 font-semibold text-xs flex items-center justify-center shrink-0">
                    {activeVideo.creatorName.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-semibold text-gray-900 truncate">
                        {activeVideo.creatorName}
                      </span>
                      <VerifiedBadge colorClass="text-blue-500" className="w-4 h-4 shrink-0" />
                    </div>
                    <a
                      href={`https://www.instagram.com/${activeInstagramHandle}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Instagram de ${activeVideo.creatorName}`}
                      className="inline-flex items-center gap-1 mt-0.5 text-xs font-medium text-gray-600 hover:text-[#E1306C] transition-colors leading-tight"
                    >
                      <Instagram className="w-3.5 h-3.5 text-[#E1306C] shrink-0" />
                      <span>@{activeInstagramHandle}</span>
                    </a>
                  </div>
                </div>

                {/* Functional Action Bar (IMG_3055 style: Like | Dislike pill + Share + Bookmark + More) */}
                <div className="flex items-center gap-2 shrink-0">
                  {/* Combined Like | Dislike Pill */}
                  <div className="inline-flex items-center h-9 rounded-full bg-[#F2F2F2] text-gray-900 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => handleToggleVideoLike(activeVideo.id)}
                      aria-pressed={activeLiked}
                      aria-label={activeLiked ? 'Quitar me gusta' : 'Me gusta'}
                      className="inline-flex items-center gap-1.5 h-full pl-3.5 pr-3 hover:bg-gray-200/80 transition-colors"
                    >
                      <ThumbsUp
                        className={`w-[17px] h-[17px] stroke-[1.9] transition-transform ${
                          activeLiked ? 'fill-gray-900 text-gray-900 scale-105' : 'text-gray-900'
                        }`}
                      />
                      <span className="text-[13px] font-medium tabular-nums text-gray-900">
                        {activeLikesCount}
                      </span>
                    </button>

                    <span className="w-px h-5 bg-gray-300 shrink-0" aria-hidden="true" />

                    <button
                      type="button"
                      onClick={() => handleToggleVideoDislike(activeVideo.id)}
                      aria-pressed={activeDisliked}
                      aria-label={activeDisliked ? 'Quitar no me gusta' : 'No me gusta'}
                      className="inline-flex items-center justify-center h-full pl-3 pr-3.5 hover:bg-gray-200/80 transition-colors"
                    >
                      <ThumbsDown
                        className={`w-[17px] h-[17px] stroke-[1.9] transition-transform ${
                          activeDisliked ? 'fill-gray-900 text-gray-900 scale-105' : 'text-gray-900'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Circular Share Button */}
                  <button
                    type="button"
                    onClick={handleShareVideo}
                    aria-label="Compartir video"
                    className="w-9 h-9 rounded-full bg-[#F2F2F2] hover:bg-gray-200/80 text-gray-900 flex items-center justify-center transition-colors shrink-0"
                  >
                    <Forward className="w-[18px] h-[18px] stroke-[1.9]" />
                  </button>

                  {/* Circular Bookmark / Save Button */}
                  <button
                    type="button"
                    onClick={() => handleToggleVideoSave(activeVideo.id)}
                    aria-pressed={activeSaved}
                    aria-label={activeSaved ? 'Quitar video de guardados' : 'Guardar video'}
                    className="w-9 h-9 rounded-full bg-[#F2F2F2] hover:bg-gray-200/80 text-gray-900 flex items-center justify-center transition-colors shrink-0"
                  >
                    <Bookmark
                      className={`w-[17px] h-[17px] stroke-[1.9] transition-transform ${
                        activeSaved ? 'fill-gray-900 text-gray-900 scale-105' : 'text-gray-900'
                      }`}
                    />
                  </button>

                  {/* Circular More Options Button + Functional Menu */}
                  <div className="relative shrink-0" ref={moreMenuRef}>
                    <button
                      type="button"
                      onClick={() => setShowMoreMenu((v) => !v)}
                      aria-expanded={showMoreMenu}
                      aria-label="Más opciones del video"
                      className="w-9 h-9 rounded-full bg-[#F2F2F2] hover:bg-gray-200/80 text-gray-900 flex items-center justify-center transition-colors"
                    >
                      <MoreHorizontal className="w-[18px] h-[18px] stroke-[2]" />
                    </button>

                    {showMoreMenu && (
                      <div className="absolute right-0 top-11 z-30 w-52 bg-white border border-gray-200 rounded-xl shadow-lg py-1.5 text-[13px] text-gray-800">
                        {hasNativeVideo && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setIsLooping((v) => !v);
                                setShowMoreMenu(false);
                              }}
                              className="w-full px-3.5 py-2 hover:bg-gray-50 flex items-center justify-between gap-2 text-left"
                            >
                              <span className="flex items-center gap-2.5">
                                <Repeat className="w-4 h-4 text-gray-600" />
                                <span>Repetir en bucle</span>
                              </span>
                              {isLooping && <Check className="w-4 h-4 text-[#00D100]" />}
                            </button>

                            <div className="px-3.5 py-2 border-y border-gray-100 my-1">
                              <div className="flex items-center gap-2 text-xs text-gray-500 mb-1.5">
                                <Gauge className="w-3.5 h-3.5" />
                                <span>Velocidad</span>
                              </div>
                              <div className="grid grid-cols-4 gap-1">
                                {[0.75, 1, 1.25, 1.5].map((rate) => (
                                  <button
                                    key={rate}
                                    type="button"
                                    onClick={() => {
                                      setPlaybackRate(rate);
                                      setShowMoreMenu(false);
                                    }}
                                    className={`py-1 rounded-md text-xs font-medium transition-colors ${
                                      playbackRate === rate
                                        ? 'bg-gray-900 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                                  >
                                    {rate === 1 ? '1x' : `${rate}x`}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(window.location.href);
                            toast.success('Enlace copiado');
                            setShowMoreMenu(false);
                          }}
                          className="w-full px-3.5 py-2 hover:bg-gray-50 flex items-center gap-2.5 text-left"
                        >
                          <Link2 className="w-4 h-4 text-gray-600" />
                          <span>Copiar enlace</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            toast.success('Gracias, revisaremos este video');
                            setShowMoreMenu(false);
                          }}
                          className="w-full px-3.5 py-2 hover:bg-gray-50 flex items-center gap-2.5 text-left text-gray-700"
                        >
                          <Flag className="w-4 h-4 text-gray-500" />
                          <span>Reportar video</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Clean Video Description on pure white (no gray box) */}
              <p className="text-xs sm:text-[13px] text-gray-600 leading-relaxed pt-0.5">
                {activeDescription}
              </p>
            </div>

            {/* Shoppable Products Strip Below Details — Equal-Height Leveled Cards, Non-Overlapping Controls */}
            <div className="pt-3 pb-1 bg-white">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold text-gray-500">
                  Productos destacados
                </span>
                {featuredProducts.length > 2 && (
                  <div className="hidden sm:flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => scrollCarousel('left')}
                      aria-label="Anterior"
                      className="w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4 text-gray-700" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollCarousel('right')}
                      aria-label="Siguiente"
                      className="w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors"
                    >
                      <ChevronRight className="w-4 h-4 text-gray-700" />
                    </button>
                  </div>
                )}
              </div>

              <div
                className="flex items-stretch gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide"
                ref={carouselRef}
              >
                {featuredProducts.map((item) => {
                  const stars = Math.round(item.rating ?? 4.8);
                  const count = item.reviewsCount ?? 10;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(`/producto/${item.id}`)}
                      className="snap-start flex items-stretch gap-3 p-3 rounded-xl border border-gray-200 hover:border-gray-300 bg-white text-left w-[250px] sm:w-[265px] shrink-0 transition-colors"
                    >
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-50 border border-gray-100 shrink-0 self-center">
                        <img
                          src={publicAsset(item.image)}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1 flex flex-col justify-between py-0.5">
                        <p className="text-xs font-semibold text-gray-900 line-clamp-2 leading-snug min-h-[32px]">
                          {item.name}
                        </p>
                        <div className="mt-1.5 space-y-1">
                          <div className="flex items-center gap-1">
                            <div className="flex">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-3 h-3 ${
                                    s <= stars
                                      ? 'fill-[#FFC107] text-[#FFC107]'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-[11px] text-gray-500 tabular-nums">{count}</span>
                          </div>
                          <p className="text-xs sm:text-sm font-bold text-gray-900 tabular-nums leading-none">
                            {formatPrice(item.price)}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT SIDEBAR COLUMN (YouTube-style 33% Up-Next Playlist on md+) */}
          <div className="md:col-span-4 border-t border-gray-100 md:border-t-0 md:border-l md:border-gray-100 pt-4 md:pt-0 md:pl-5 bg-white flex flex-col">
            <div className="pb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900">
                Videos de este producto
              </h3>
              <span className="text-xs font-medium text-gray-500 tabular-nums">
                {videos.length} {videos.length === 1 ? 'video' : 'videos'}
              </span>
            </div>

            <div className="space-y-2 max-h-[480px] overflow-y-auto flex-1">
              {videos.map((vid, idx) => {
                const isActive = idx === activeIndex;
                const liked = isVideoLiked(vid.id);
                const likesCount = getVideoLikesCount(vid, idx);
                return (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => handleSelectVideo(idx)}
                    className={`w-full flex items-start gap-3 p-2 rounded-xl text-left transition-colors ${
                      isActive ? 'bg-gray-50 border border-gray-200' : 'hover:bg-gray-50/70 border border-transparent'
                    }`}
                  >
                    <div
                      className={`relative w-[104px] h-[64px] rounded-lg overflow-hidden bg-zinc-900 shrink-0 ${
                        isActive ? 'ring-2 ring-[#00D100]' : 'border border-gray-200'
                      }`}
                    >
                      <img
                        src={vid.thumbnail}
                        alt={vid.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-[50%_22%]"
                      />
                      <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded inline-flex items-center gap-0.5 tabular-nums">
                        <Play className="w-2.5 h-2.5 fill-white" />
                        {vid.duration}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 py-0.5">
                      <p
                        className={`text-xs leading-snug line-clamp-2 ${
                          isActive ? 'font-semibold text-gray-900' : 'font-medium text-gray-800'
                        }`}
                      >
                        {vid.title}
                      </p>
                      <div className="flex items-center justify-between gap-2 mt-1.5">
                        <span className="inline-flex items-center gap-1 text-[11px] text-gray-500 truncate">
                          <span className="truncate">{vid.creatorName}</span>
                          <VerifiedBadge colorClass="text-blue-500" className="w-3 h-3 shrink-0" />
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-gray-400 tabular-nums shrink-0">
                          <ThumbsUp
                            className={`w-3 h-3 ${
                              liked ? 'fill-gray-900 text-gray-900' : 'text-gray-400'
                            }`}
                          />
                          {likesCount}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductVideosSection;
