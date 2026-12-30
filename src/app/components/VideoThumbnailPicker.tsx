import { useState, useRef, useEffect } from 'react';
import {
  Video,
  Trash2,
  Image as ImageIcon,
  Film,
  Upload,
  Check,
  Sparkles,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Link2,
} from 'lucide-react';
import { ProductVideo } from '@/app/context/CartContext';
import { Input } from '@/app/components/ui/input';
import { Button } from '@/app/components/ui/button';
import { toast } from 'sonner';

interface VideoThumbnailPickerProps {
  videos: ProductVideo[];
  fallbackImage?: string;
  autoExpandId?: string | null;
  onUpdateVideo: (id: string, updates: Partial<ProductVideo>) => void;
  onRemoveVideo: (id: string) => void;
}

interface QuickFrame {
  time: number;
  dataUrl: string;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

function isPlayableDirectVideo(url?: string): boolean {
  if (!url) return false;
  if (url.startsWith('blob:') || url.startsWith('data:video/') || url.startsWith('/')) {
    return true;
  }
  try {
    const parsed = new URL(url, window.location.origin);
    if (
      parsed.hostname.includes('youtube.com') ||
      parsed.hostname === 'youtu.be' ||
      parsed.hostname.includes('instagram.com')
    ) {
      return false;
    }
    return true;
  } catch {
    return true;
  }
}

function captureVideoFrame(video: HTMLVideoElement, maxSide = 720): string | null {
  if (!video.videoWidth || !video.videoHeight) return null;
  const scale = Math.min(1, maxSide / Math.max(video.videoWidth, video.videoHeight));
  const width = Math.max(1, Math.round(video.videoWidth * scale));
  const height = Math.max(1, Math.round(video.videoHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  try {
    ctx.drawImage(video, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', 0.84);
  } catch {
    return null;
  }
}

function compressImageFile(file: File, maxSide = 840): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Imagen no válida'));
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

interface SingleVideoEditorProps {
  video: ProductVideo;
  fallbackImage?: string;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onUpdate: (updates: Partial<ProductVideo>) => void;
  onRemove: () => void;
}

const SingleVideoEditor = ({
  video,
  fallbackImage,
  isExpanded,
  onToggleExpand,
  onUpdate,
  onRemove,
}: SingleVideoEditorProps) => {
  const canPickFromVideo = isPlayableDirectVideo(video.videoUrl);
  const [mode, setMode] = useState<'frame' | 'custom'>(
    video.thumbnailSource === 'custom'
      ? 'custom'
      : canPickFromVideo
      ? 'frame'
      : 'custom'
  );
  const [customUrl, setCustomUrl] = useState('');
  const [videoDuration, setVideoDuration] = useState(0);
  const [scrubTime, setScrubTime] = useState(video.thumbnailTime ?? 0);
  const [quickFrames, setQuickFrames] = useState<QuickFrame[]>([]);
  const [loadingFrames, setLoadingFrames] = useState(false);
  const [captureError, setCaptureError] = useState(false);

  const previewVideoRef = useRef<HTMLVideoElement | null>(null);

  // Extract 5 representative quick frames when frame mode is opened
  useEffect(() => {
    if (!isExpanded || mode !== 'frame' || !canPickFromVideo || !video.videoUrl) return;
    if (quickFrames.length > 0) return;

    let cancelled = false;
    setLoadingFrames(true);
    setCaptureError(false);

    const extractor = document.createElement('video');
    extractor.crossOrigin = 'anonymous';
    extractor.muted = true;
    extractor.playsInline = true;
    extractor.preload = 'auto';
    extractor.src = video.videoUrl;

    const extractSamples = async () => {
      try {
        await new Promise<void>((resolve, reject) => {
          extractor.onloadedmetadata = () => resolve();
          extractor.onerror = () => reject(new Error('load failed'));
        });

        const dur = extractor.duration;
        if (!isFinite(dur) || dur <= 0) {
          if (!cancelled) setLoadingFrames(false);
          return;
        }
        if (!cancelled) {
          setVideoDuration(dur);
        }

        const ratios = [0.08, 0.28, 0.5, 0.72, 0.9];
        const results: QuickFrame[] = [];

        for (const r of ratios) {
          if (cancelled) break;
          const target = Math.max(0.1, Math.min(dur - 0.1, dur * r));
          await new Promise<void>((resolve) => {
            const onSeeked = () => {
              extractor.removeEventListener('seeked', onSeeked);
              resolve();
            };
            extractor.addEventListener('seeked', onSeeked);
            extractor.currentTime = target;
          });
          const frame = captureVideoFrame(extractor, 360);
          if (!frame) {
            if (!cancelled) setCaptureError(true);
            break;
          }
          results.push({ time: target, dataUrl: frame });
        }

        if (!cancelled) {
          setQuickFrames(results);
          setLoadingFrames(false);
        }
      } catch {
        if (!cancelled) {
          setCaptureError(true);
          setLoadingFrames(false);
        }
      }
    };

    extractSamples();

    return () => {
      cancelled = true;
      extractor.src = '';
    };
  }, [isExpanded, mode, canPickFromVideo, video.videoUrl, quickFrames.length]);

  const handleScrubChange = (nextTime: number) => {
    setScrubTime(nextTime);
    if (previewVideoRef.current && isFinite(nextTime)) {
      previewVideoRef.current.currentTime = nextTime;
    }
  };

  const handleCaptureCurrentFrame = () => {
    const vidEl = previewVideoRef.current;
    if (!vidEl) return;
    const dataUrl = captureVideoFrame(vidEl, 720);
    if (!dataUrl) {
      setCaptureError(true);
      toast.error('Este enlace externo bloquea la captura directa. Puedes subir una imagen propia.');
      return;
    }
    onUpdate({
      thumbnail: dataUrl,
      thumbnailSource: 'frame',
      thumbnailTime: scrubTime,
    });
    toast.success(`Miniatura guardada en ${formatTime(scrubTime)}`);
  };

  const handlePickQuickFrame = (frame: QuickFrame) => {
    setScrubTime(frame.time);
    if (previewVideoRef.current) {
      previewVideoRef.current.currentTime = frame.time;
    }
    // Capture high-res if preview video is ready at that time, otherwise use extracted frame immediately
    onUpdate({
      thumbnail: frame.dataUrl,
      thumbnailSource: 'frame',
      thumbnailTime: frame.time,
    });
    toast.success(`Miniatura seleccionada (${formatTime(frame.time)})`);
  };

  const handleUploadCustomImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Selecciona una imagen válida (JPG, PNG o WebP)');
      return;
    }
    try {
      const compressed = await compressImageFile(file, 840);
      onUpdate({
        thumbnail: compressed,
        thumbnailSource: 'custom',
        thumbnailTime: undefined,
      });
      toast.success('Miniatura personalizada cargada');
    } catch {
      toast.error('No se pudo procesar la imagen');
    } finally {
      e.target.value = '';
    }
  };

  const handleApplyCustomUrl = () => {
    const trimmed = customUrl.trim();
    if (!trimmed) {
      toast.error('Pega una URL de imagen válida');
      return;
    }
    onUpdate({
      thumbnail: trimmed,
      thumbnailSource: 'custom',
      thumbnailTime: undefined,
    });
    setCustomUrl('');
    toast.success('Miniatura personalizada aplicada');
  };

  const activeThumb = video.thumbnail || fallbackImage || '';
  const sourceLabel =
    video.thumbnailSource === 'custom'
      ? 'Imagen propia'
      : video.thumbnailSource === 'frame'
      ? `Video (${formatTime(video.thumbnailTime ?? 0)})`
      : 'Portada actual';

  return (
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
      {/* Compact Video Summary Row */}
      <div className="flex items-center justify-between gap-3 p-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="relative w-20 h-14 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 shrink-0 flex items-center justify-center">
            {activeThumb ? (
              <img
                src={activeThumb}
                alt={video.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-[50%_22%]"
              />
            ) : (
              <Video className="w-5 h-5 text-gray-400" />
            )}
            <span className="absolute bottom-1 right-1 bg-black/75 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded tabular-nums">
              {video.duration}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-gray-900 truncate">{video.title}</p>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <span className="text-[11px] font-medium text-gray-500">
                Miniatura: <span className="text-gray-800">{sourceLabel}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleExpand}
            className={`inline-flex items-center gap-1.5 px-3 h-9 rounded-lg border text-xs font-semibold transition-colors ${
              isExpanded
                ? 'bg-gray-900 border-gray-900 text-white'
                : 'bg-white border-gray-200 text-gray-800 hover:bg-gray-50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Miniatura</span>
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onRemove}
            aria-label="Eliminar video"
            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Expandable Clickbait / Thumbnail Chooser */}
      {isExpanded && (
        <div className="border-t border-gray-200 bg-gray-50/60 p-4 space-y-4">
          {/* Header + Mode Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wide text-gray-700">
                Portada / Miniatura del video (Clickbait)
              </h4>
              <p className="text-xs text-gray-500 mt-0.5">
                Elige un fotograma exacto del video o sube tu propia imagen de portada.
              </p>
            </div>

            <div className="inline-flex rounded-lg border border-gray-200 bg-white p-0.5 self-start sm:self-auto">
              <button
                type="button"
                disabled={!canPickFromVideo}
                onClick={() => setMode('frame')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  mode === 'frame'
                    ? 'bg-gray-900 text-white'
                    : canPickFromVideo
                    ? 'text-gray-700 hover:bg-gray-100'
                    : 'text-gray-300 cursor-not-allowed'
                }`}
              >
                <Film className="w-3.5 h-3.5" />
                <span>Parte del video</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('custom')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  mode === 'custom'
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Imagen propia</span>
              </button>
            </div>
          </div>

          {/* MODE 1: SELECT FRAME FROM VIDEO */}
          {mode === 'frame' && canPickFromVideo && video.videoUrl && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              {/* Live Video Frame Preview */}
              <div className="md:col-span-5 bg-white border border-gray-200 rounded-xl p-2.5 flex flex-col items-center">
                <div className="w-full max-w-[220px] aspect-[9/16] max-h-[300px] rounded-lg overflow-hidden bg-gray-900 flex items-center justify-center">
                  <video
                    ref={previewVideoRef}
                    src={video.videoUrl}
                    crossOrigin="anonymous"
                    muted
                    playsInline
                    preload="auto"
                    onLoadedMetadata={(e) => {
                      const vid = e.currentTarget;
                      if (isFinite(vid.duration) && vid.duration > 0) {
                        setVideoDuration(vid.duration);
                        const initial = Math.min(video.thumbnailTime ?? 0.5, vid.duration);
                        vid.currentTime = initial;
                        setScrubTime(initial);
                      }
                    }}
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="mt-2 text-[11px] font-medium text-gray-500 tabular-nums">
                  Instante seleccionado: <strong className="text-gray-900">{formatTime(scrubTime)}</strong>
                  {videoDuration > 0 ? ` / ${formatTime(videoDuration)}` : ''}
                </span>
              </div>

              {/* Scrubber + Quick Frame Strip + Capture CTA */}
              <div className="md:col-span-7 space-y-4">
                <div className="bg-white border border-gray-200 rounded-xl p-3.5 space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-gray-800">
                    <span>Desliza para elegir el momento exacto</span>
                    <span className="tabular-nums text-[#009400]">{formatTime(scrubTime)}</span>
                  </div>
                  <input
                    type="range"
                    aria-label="Seleccionar instante del video"
                    min={0}
                    max={videoDuration || 1}
                    step={0.05}
                    value={Math.min(scrubTime, videoDuration || 1)}
                    onChange={(e) => handleScrubChange(Number(e.target.value))}
                    className="w-full h-1.5 accent-[#009400] cursor-pointer"
                  />

                  <Button
                    type="button"
                    onClick={handleCaptureCurrentFrame}
                    className="w-full h-10 bg-[#009400] hover:bg-[#007d00] text-white font-semibold text-xs"
                  >
                    <Check className="w-4 h-4 mr-1.5" />
                    Usar este instante ({formatTime(scrubTime)}) como miniatura
                  </Button>

                  {captureError && (
                    <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-2">
                      Este enlace externo no permite extraer fotogramas por seguridad del navegador. Cambia a <strong>Imagen propia</strong> para subir tu portada.
                    </p>
                  )}
                </div>

                {/* Auto-Extracted Quick Pick Frames */}
                <div className="bg-white border border-gray-200 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-800">
                      Fotogramas sugeridos del video
                    </span>
                    {loadingFrames && (
                      <span className="text-[11px] text-gray-400">Generando vistas...</span>
                    )}
                  </div>

                  {quickFrames.length > 0 ? (
                    <div className="grid grid-cols-5 gap-2">
                      {quickFrames.map((frame, idx) => {
                        const isSelected =
                          video.thumbnailSource === 'frame' &&
                          Math.abs((video.thumbnailTime ?? -1) - frame.time) < 0.25;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handlePickQuickFrame(frame)}
                            className={`relative aspect-[3/4] rounded-lg overflow-hidden border-2 transition-colors ${
                              isSelected
                                ? 'border-[#009400]'
                                : 'border-gray-200 hover:border-gray-400'
                            }`}
                          >
                            <img
                              src={frame.dataUrl}
                              alt={`Fotograma ${formatTime(frame.time)}`}
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute bottom-1 inset-x-1 bg-black/70 text-white text-[10px] font-medium rounded text-center tabular-nums">
                              {formatTime(frame.time)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : !loadingFrames && !captureError ? (
                    <p className="text-xs text-gray-500">
                      Usa la barra superior para moverte al instante deseado y capturar la portada.
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          )}

          {/* MODE 2: CUSTOM OWN IMAGE */}
          {mode === 'custom' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              {/* Current Miniatura Preview */}
              <div className="md:col-span-4 bg-white border border-gray-200 rounded-xl p-3 space-y-2">
                <span className="text-[11px] font-semibold text-gray-500 block">
                  Vista previa de miniatura
                </span>
                <div className="aspect-[16/10] w-full rounded-lg overflow-hidden bg-gray-100 border border-gray-200 flex items-center justify-center">
                  {activeThumb ? (
                    <img
                      src={activeThumb}
                      alt="Vista previa de miniatura"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-[50%_22%]"
                    />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-gray-300" />
                  )}
                </div>
              </div>

              {/* Upload or URL Controls */}
              <div className="md:col-span-8 bg-white border border-gray-200 rounded-xl p-3.5 space-y-3">
                <div>
                  <label className="cursor-pointer block">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadCustomImage}
                      className="hidden"
                    />
                    <div className="flex items-center justify-center gap-2 w-full h-11 px-4 rounded-lg border border-dashed border-gray-300 hover:border-[#009400] hover:bg-green-50/40 text-xs font-semibold text-gray-700 transition-colors">
                      <Upload className="w-4 h-4 text-[#009400]" />
                      <span>Subir imagen propia desde tu dispositivo (JPG, PNG, WebP)</span>
                    </div>
                  </label>
                </div>

                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Link2 className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <Input
                      type="url"
                      value={customUrl}
                      onChange={(e) => setCustomUrl(e.target.value)}
                      placeholder="O pega el enlace directo de una imagen..."
                      className="h-9 pl-8 text-xs"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleApplyCustomUrl}
                    className="h-9 px-3 text-xs font-semibold shrink-0"
                  >
                    Aplicar
                  </Button>
                </div>

                {fallbackImage && (
                  <button
                    type="button"
                    onClick={() => {
                      onUpdate({
                        thumbnail: fallbackImage,
                        thumbnailSource: 'default',
                        thumbnailTime: undefined,
                      });
                      toast.success('Se restauró la imagen principal del producto');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-gray-900 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Usar foto principal del producto</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const VideoThumbnailPicker = ({
  videos,
  fallbackImage,
  autoExpandId,
  onUpdateVideo,
  onRemoveVideo,
}: VideoThumbnailPickerProps) => {
  const [expandedId, setExpandedId] = useState<string | null>(autoExpandId ?? null);

  useEffect(() => {
    if (autoExpandId) {
      setExpandedId(autoExpandId);
    }
  }, [autoExpandId]);

  if (videos.length === 0) return null;

  return (
    <div className="space-y-3 pt-2">
      {videos.map((vid) => (
        <SingleVideoEditor
          key={vid.id}
          video={vid}
          fallbackImage={fallbackImage}
          isExpanded={expandedId === vid.id}
          onToggleExpand={() =>
            setExpandedId((prev) => (prev === vid.id ? null : vid.id))
          }
          onUpdate={(updates) => onUpdateVideo(vid.id, updates)}
          onRemove={() => onRemoveVideo(vid.id)}
        />
      ))}
    </div>
  );
};
