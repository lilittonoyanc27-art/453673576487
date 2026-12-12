import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  FastForward,
  LocateFixed,
  Pause,
  Play,
  RotateCcw,
  Rewind,
  Search,
  SkipForward,
  Upload,
  Volume2,
  Youtube,
} from 'lucide-react';
import {
  EPISODES,
  getEpisodeMeta,
  loadSubtitlesForEpisode,
  QUICK_WORD_GLOSSARY,
} from './episodesMeta';
import { ALL_VOCABULARY } from './vocabData';
import {
  formatSeconds,
  type EpisodeId,
  type SavedWord,
  type SubtitleLine,
  type UserProgress,
} from './types';

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        config: {
          videoId: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: (event: { target: YTPlayer }) => void;
            onStateChange?: (event: { data: number; target: YTPlayer }) => void;
            onError?: (event: { data: number }) => void;
          };
        }
      ) => YTPlayer;
      PlayerState: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
        BUFFERING: number;
        CUED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState?: () => number;
  setPlaybackRate: (rate: number) => void;
  loadVideoById: (videoId: string, startSeconds?: number) => void;
  destroy: () => void;
}

interface TimedSubtitleLine extends SubtitleLine {
  effectiveStart: number;
  effectiveEnd: number;
}

interface VideoPlayerViewProps {
  episodeId: EpisodeId;
  initialSeekSeconds: number | null;
  onClearInitialSeek: () => void;
  onSelectEpisode: (id: EpisodeId) => void;
  progress: UserProgress;
  onPositionUpdate: (episodeId: EpisodeId, seconds: number) => void;
  onToggleSaveWord: (word: SavedWord) => void;
}

const PLAYBACK_RATES = [0.5, 0.75, 1, 1.25, 1.5];
const SYNC_OFFSET_STORAGE_KEY = 'muneca_brava_sync_offset_v1';

function loadSavedOffsets(): Record<number, number> {
  try {
    const raw = localStorage.getItem(SYNC_OFFSET_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveOffsetForEpisode(epId: EpisodeId, offset: number): void {
  try {
    const all = loadSavedOffsets();
    all[epId] = offset;
    localStorage.setItem(SYNC_OFFSET_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore storage errors
  }
}

let ytApiLoadPromise: Promise<boolean> | null = null;
function loadYouTubeAPI(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.YT && window.YT.Player) return Promise.resolve(true);
  if (ytApiLoadPromise) return ytApiLoadPromise;

  ytApiLoadPromise = new Promise((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      if (!ok) ytApiLoadPromise = null;
      resolve(ok);
    };

    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prev) prev();
      finish(true);
    };

    const existing = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existing) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = () => finish(false);
      document.head.appendChild(tag);
    }

    const checkTimer = window.setInterval(() => {
      if (window.YT && window.YT.Player) {
        window.clearInterval(checkTimer);
        finish(true);
      }
    }, 150);

    window.setTimeout(() => {
      window.clearInterval(checkTimer);
      finish(Boolean(window.YT && window.YT.Player));
    }, 9000);
  });

  return ytApiLoadPromise;
}

function normalizeToken(token: string): string {
  return token
    .toLowerCase()
    .replace(/^[¡¿"«'.,;:!?()—-]+|[¡¿"»'.,;:!?()—-]+$/g, '');
}

/**
 * Computes precise non-overlapping sub-second start/end windows for all subtitle lines:
 * - Distributes lines that share an identical integer second so none are skipped.
 * - Caps display duration so long music/silent intervals do not freeze an old subtitle on screen.
 */
function buildTimedSubtitles(lines: SubtitleLine[]): TimedSubtitleLine[] {
  if (lines.length === 0) return [];
  const starts: number[] = new Array(lines.length);

  let i = 0;
  while (i < lines.length) {
    const baseSec = lines[i].seconds;
    let j = i + 1;
    while (j < lines.length && lines[j].seconds === baseSec) {
      j++;
    }
    const groupCount = j - i;
    if (groupCount === 1) {
      starts[i] = baseSec;
    } else {
      const nextSec = j < lines.length ? lines[j].seconds : baseSec + groupCount * 1.2;
      const availableSpan = Math.max(0.8, Math.min(nextSec - baseSec, groupCount * 1.2));
      const step = availableSpan / groupCount;
      for (let k = 0; k < groupCount; k++) {
        starts[i + k] = baseSec + k * step;
      }
    }
    i = j;
  }

  return lines.map((line, idx) => {
    const start = starts[idx];
    const nextStart = idx + 1 < lines.length ? starts[idx + 1] : start + 8;
    const naturalDuration = Math.max(4.2, Math.min(10.5, line.es.length * 0.13 + 2.8));
    const end = Math.min(nextStart, start + naturalDuration);
    return {
      ...line,
      effectiveStart: start,
      effectiveEnd: Math.max(start + 0.6, end),
    };
  });
}

export const VideoPlayerView: React.FC<VideoPlayerViewProps> = ({
  episodeId,
  initialSeekSeconds,
  onClearInitialSeek,
  onSelectEpisode,
  progress,
  onPositionUpdate,
  onToggleSaveWord,
}) => {
  const episode = getEpisodeMeta(episodeId);

  const [subtitles, setSubtitles] = useState<SubtitleLine[]>([]);
  const [loadingSubs, setLoadingSubs] = useState(true);
  const [currentTime, setCurrentTime] = useState<number>(initialSeekSeconds ?? 0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [autoPause, setAutoPause] = useState(false);
  const [showAllTranslations, setShowAllTranslations] = useState(false);
  const [syncOffset, setSyncOffset] = useState<number>(
    () => loadSavedOffsets()[episodeId] ?? 0
  );

  // Per-line revealed Armenian translations (clicking opens translation WITHOUT pausing video)
  const [revealedLineIds, setRevealedLineIds] = useState<Record<number, boolean>>({});
  const [selectedWordInfo, setSelectedWordInfo] = useState<{
    word: string;
    hy: string;
    exampleEs?: string;
  } | null>(null);

  // Video source mode: youtube | local | reader
  const [playerMode, setPlayerMode] = useState<'youtube' | 'local' | 'reader'>('youtube');
  const [ytReady, setYtReady] = useState(false);
  const [ytError, setYtError] = useState<string | null>(null);
  const [ytRetryNonce, setYtRetryNonce] = useState(0);
  const [localVideoUrl, setLocalVideoUrl] = useState<string | null>(null);
  const [localVideoName, setLocalVideoName] = useState<string>('');

  // Right sidebar filters & manual-scroll detection
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyReview, setOnlyReview] = useState(false);
  const [userScrolledList, setUserScrolledList] = useState(false);

  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayer | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const listContainerRef = useRef<HTMLDivElement | null>(null);
  const activeItemRef = useRef<HTMLDivElement | null>(null);

  // Mutable refs for glitch-free 100ms sync polling without tearing down intervals
  const currentTimeRef = useRef<number>(currentTime);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const playbackRateRef = useRef<number>(playbackRate);
  const autoPauseRef = useRef<boolean>(autoPause);
  const syncOffsetRef = useRef<number>(syncOffset);
  const seekLockUntilRef = useRef<number>(0);
  const lastAutoPausedIndexRef = useRef<number>(-1);
  const lastSavedSecRef = useRef<number>(currentTime);
  const manualScrollUntilRef = useRef<number>(0);
  const isProgrammaticScrollRef = useRef<boolean>(false);

  currentTimeRef.current = currentTime;
  isPlayingRef.current = isPlaying;
  playbackRateRef.current = playbackRate;
  autoPauseRef.current = autoPause;
  syncOffsetRef.current = syncOffset;

  const timedSubtitles = useMemo(() => buildTimedSubtitles(subtitles), [subtitles]);
  const timedSubtitlesRef = useRef<TimedSubtitleLine[]>(timedSubtitles);
  timedSubtitlesRef.current = timedSubtitles;

  // Build lookup dictionary combining quick glossary + all 120 vocabulary items
  const wordDictionary = useMemo(() => {
    const dict: Record<string, { hy: string; exampleEs?: string }> = {};
    for (const [k, v] of Object.entries(QUICK_WORD_GLOSSARY)) {
      dict[k] = { hy: v };
    }
    for (const item of ALL_VOCABULARY) {
      const key = normalizeToken(item.es);
      dict[key] = { hy: item.hy, exampleEs: item.exampleEs };
      const firstWord = normalizeToken(item.es.split(' ')[0]);
      if (firstWord.length > 3 && !dict[firstWord]) {
        dict[firstWord] = { hy: `${item.es}: ${item.hy}`, exampleEs: item.exampleEs };
      }
    }
    return dict;
  }, []);

  // Load subtitles & reset episode state cleanly when episode changes (starts at 00:00 unless deep-linked)
  useEffect(() => {
    let active = true;
    const startSec = initialSeekSeconds ?? 0;

    setLoadingSubs(true);
    setRevealedLineIds({});
    setSelectedWordInfo(null);
    setSearchQuery('');
    setOnlyReview(false);
    setUserScrolledList(false);
    setIsPlaying(false);
    setCurrentTime(startSec);
    currentTimeRef.current = startSec;
    lastSavedSecRef.current = startSec;
    lastAutoPausedIndexRef.current = -1;
    setSyncOffset(loadSavedOffsets()[episodeId] ?? 0);

    loadSubtitlesForEpisode(episodeId).then((lines) => {
      if (!active) return;
      setSubtitles(lines);
      setLoadingSubs(false);
    });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [episodeId]);

  // Effective synchronized time (video playback clock + user's fine-tune offset)
  const effectiveTime = Math.max(0, currentTime + syncOffset);

  // Compute active subtitle index based on effectiveTime (binary search for speed & accuracy)
  const activeIndex = useMemo(() => {
    if (timedSubtitles.length === 0) return -1;
    if (effectiveTime < timedSubtitles[0].effectiveStart - 0.15) return -1;

    let lo = 0;
    let hi = timedSubtitles.length - 1;
    let ans = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (timedSubtitles[mid].effectiveStart <= effectiveTime + 0.15) {
        ans = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return ans;
  }, [timedSubtitles, effectiveTime]);

  const activeLine: TimedSubtitleLine | null =
    activeIndex >= 0 ? timedSubtitles[activeIndex] : null;

  const isInSpokenWindow = useMemo(() => {
    if (!activeLine) return false;
    return effectiveTime <= activeLine.effectiveEnd + 0.25;
  }, [activeLine, effectiveTime]);

  const nextLine: TimedSubtitleLine | null = useMemo(() => {
    if (timedSubtitles.length === 0) return null;
    if (activeIndex < 0) return timedSubtitles[0];
    return activeIndex + 1 < timedSubtitles.length ? timedSubtitles[activeIndex + 1] : null;
  }, [timedSubtitles, activeIndex]);

  // Clear selected word tooltip when moving to a new subtitle line
  useEffect(() => {
    setSelectedWordInfo(null);
  }, [activeLine?.id]);

  // Helper: Pause video across any mode
  const pausePlayback = useCallback(() => {
    setIsPlaying(false);
    if (playerMode === 'youtube' && ytPlayerRef.current) {
      try {
        ytPlayerRef.current.pauseVideo();
      } catch {
        // ignore
      }
    } else if (playerMode === 'local' && localVideoRef.current) {
      localVideoRef.current.pause();
    }
  }, [playerMode]);

  // Helper: Resume video from current position (used by Continuar when paused)
  const resumePlayback = useCallback(() => {
    setIsPlaying(true);
    if (playerMode === 'youtube' && ytPlayerRef.current) {
      try {
        ytPlayerRef.current.playVideo();
      } catch {
        // ignore
      }
    } else if (playerMode === 'local' && localVideoRef.current) {
      localVideoRef.current.play().catch(() => {});
    }
  }, [playerMode]);

  // Helper: Seek to exact seconds (with brief seek-lock so YouTube buffer doesn't snap back)
  const seekToSeconds = useCallback(
    (sec: number, autoPlay = false) => {
      const clamped = Math.max(0, sec);
      seekLockUntilRef.current = Date.now() + 750;
      currentTimeRef.current = clamped;
      setCurrentTime(clamped);
      lastAutoPausedIndexRef.current = -1;
      onPositionUpdate(episodeId, clamped);

      if (playerMode === 'youtube' && ytPlayerRef.current) {
        try {
          ytPlayerRef.current.seekTo(clamped, true);
          if (autoPlay) ytPlayerRef.current.playVideo();
        } catch {
          // ignore
        }
      } else if (playerMode === 'local' && localVideoRef.current) {
        localVideoRef.current.currentTime = clamped;
        if (autoPlay) localVideoRef.current.play().catch(() => {});
      }
      if (autoPlay) setIsPlaying(true);
    },
    [episodeId, onPositionUpdate, playerMode]
  );

  // Clicking "Reproducir" ALWAYS starts playback from the very beginning (00:00)
  const playFromBeginning = useCallback(() => {
    seekToSeconds(0, true);
  }, [seekToSeconds]);

  const adjustSyncOffset = useCallback(
    (delta: number) => {
      setSyncOffset((prev) => {
        const next = Math.round((prev + delta) * 10) / 10;
        const clamped = Math.max(-15, Math.min(15, next));
        saveOffsetForEpisode(episodeId, clamped);
        return clamped;
      });
    },
    [episodeId]
  );

  const resetSyncOffset = useCallback(() => {
    setSyncOffset(0);
    saveOffsetForEpisode(episodeId, 0);
  }, [episodeId]);

  // Initialize / update YouTube IFrame Player with enablejsapi + origin for reliable time sync
  useEffect(() => {
    if (playerMode !== 'youtube') {
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // ignore
        }
        ytPlayerRef.current = null;
      }
      setYtReady(false);
      return;
    }

    let cancelled = false;
    setYtError(null);
    setYtReady(false);

    loadYouTubeAPI().then((loaded) => {
      if (cancelled) return;
      if (!loaded || !window.YT || !window.YT.Player || !ytContainerRef.current) {
        setYtError(
          'No se pudo cargar el reproductor de YouTube en este entorno. Podés reintentar, subir tu propio archivo de vídeo o usar el modo de lectura sincronizada.'
        );
        return;
      }

      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // ignore
        }
        ytPlayerRef.current = null;
      }

      ytContainerRef.current.innerHTML = '';
      const hostDiv = document.createElement('div');
      ytContainerRef.current.appendChild(hostDiv);

      const startAt = initialSeekSeconds !== null ? initialSeekSeconds : 0;

      const playerVars: Record<string, number | string> = {
        enablejsapi: 1,
        rel: 0,
        modestbranding: 1,
        playsinline: 1,
        cc_load_policy: 0,
        start: Math.floor(startAt),
      };
      if (typeof window !== 'undefined' && window.location.origin.startsWith('http')) {
        playerVars.origin = window.location.origin;
      }

      try {
        ytPlayerRef.current = new window.YT.Player(hostDiv, {
          videoId: episode.youtubeId,
          playerVars,
          events: {
            onReady: (event) => {
              if (cancelled) return;
              setYtReady(true);
              try {
                event.target.setPlaybackRate(playbackRateRef.current);
              } catch {
                // ignore
              }
              if (initialSeekSeconds !== null) {
                seekLockUntilRef.current = Date.now() + 750;
                event.target.seekTo(initialSeekSeconds, true);
                currentTimeRef.current = initialSeekSeconds;
                setCurrentTime(initialSeekSeconds);
                onClearInitialSeek();
              } else {
                currentTimeRef.current = 0;
                setCurrentTime(0);
              }
            },
            onStateChange: (event) => {
              if (cancelled || !window.YT) return;
              if (event.data === window.YT.PlayerState.PLAYING) {
                setIsPlaying(true);
              } else if (
                event.data === window.YT.PlayerState.PAUSED ||
                event.data === window.YT.PlayerState.ENDED
              ) {
                setIsPlaying(false);
              }
            },
            onError: () => {
              if (cancelled) return;
              setYtError(
                'La inserción de este vídeo de YouTube no está disponible en este momento. Cargá el vídeo desde tu dispositivo o activá el modo de lectura sincronizada.'
              );
            },
          },
        });
      } catch {
        setYtError(
          'No se pudo iniciar el reproductor de YouTube. Podés cargar el archivo de vídeo desde tu equipo.'
        );
      }
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [episode.youtubeId, playerMode, ytRetryNonce]);

  // Handle external deep-link seek (from Vocabulary, Quizzes, Grammar)
  useEffect(() => {
    if (initialSeekSeconds !== null) {
      seekToSeconds(initialSeekSeconds, false);
      onClearInitialSeek();
    }
  }, [initialSeekSeconds, seekToSeconds, onClearInitialSeek]);

  // Apply playback rate to active player
  useEffect(() => {
    if (playerMode === 'youtube' && ytPlayerRef.current && ytReady) {
      try {
        ytPlayerRef.current.setPlaybackRate(playbackRate);
      } catch {
        // ignore
      }
    } else if (playerMode === 'local' && localVideoRef.current) {
      localVideoRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, playerMode, ytReady]);

  // High-precision 100ms sync loop (never recreated on currentTime changes)
  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = Date.now();
      let t = currentTimeRef.current;
      let updated = false;

      if (playerMode === 'youtube' && ytPlayerRef.current && ytReady) {
        if (now >= seekLockUntilRef.current) {
          try {
            const ytTime = ytPlayerRef.current.getCurrentTime();
            if (typeof ytTime === 'number' && !isNaN(ytTime)) {
              if (Math.abs(ytTime - t) >= 0.04) {
                t = ytTime;
                currentTimeRef.current = t;
                setCurrentTime(t);
                updated = true;
              }
            }
            if (ytPlayerRef.current.getPlayerState && window.YT) {
              const st = ytPlayerRef.current.getPlayerState();
              const playingNow = st === window.YT.PlayerState.PLAYING;
              if (playingNow !== isPlayingRef.current) {
                setIsPlaying(playingNow);
              }
            }
          } catch {
            // ignore transient player read errors
          }
        }
      } else if (playerMode === 'local' && localVideoRef.current) {
        if (now >= seekLockUntilRef.current) {
          const lt = localVideoRef.current.currentTime;
          if (Math.abs(lt - t) >= 0.04) {
            t = lt;
            currentTimeRef.current = t;
            setCurrentTime(t);
            updated = true;
          }
        }
      } else if (playerMode === 'reader' && isPlayingRef.current) {
        t = t + 0.1 * playbackRateRef.current;
        currentTimeRef.current = t;
        setCurrentTime(t);
        updated = true;
      }

      // Auto-pause ONLY when user explicitly enables the "Pausa automática" toggle
      if (autoPauseRef.current && isPlayingRef.current) {
        const list = timedSubtitlesRef.current;
        const effT = Math.max(0, t + syncOffsetRef.current);
        let idx = -1;
        for (let i = 0; i < list.length; i++) {
          if (list[i].effectiveStart <= effT + 0.15) {
            idx = i;
          } else {
            break;
          }
        }
        if (idx >= 0 && lastAutoPausedIndexRef.current !== idx) {
          const line = list[idx];
          const next = list[idx + 1];
          const pauseAt = next
            ? Math.min(line.effectiveEnd, next.effectiveStart - 0.15)
            : line.effectiveEnd;
          if (effT >= pauseAt && effT < pauseAt + 1.2) {
            lastAutoPausedIndexRef.current = idx;
            pausePlayback();
            setRevealedLineIds((prev) => ({ ...prev, [line.id]: true }));
          }
        }
      }

      // Persist position every ~4 seconds
      if (updated && Math.abs(t - lastSavedSecRef.current) >= 4) {
        lastSavedSecRef.current = t;
        onPositionUpdate(episodeId, t);
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [episodeId, onPositionUpdate, pausePlayback, playerMode, ytReady]);

  // Accurate container-relative auto-scroll using getBoundingClientRect()
  const scrollToActiveLine = useCallback((smooth = true) => {
    const container = listContainerRef.current;
    const item = activeItemRef.current;
    if (!container || !item) return;

    const containerRect = container.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    const targetTop =
      container.scrollTop +
      (itemRect.top - containerRect.top) -
      container.clientHeight / 2 +
      itemRect.height / 2;

    isProgrammaticScrollRef.current = true;
    container.scrollTo({
      top: Math.max(0, targetTop),
      behavior: smooth ? 'smooth' : 'auto',
    });
    window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 450);
  }, []);

  useEffect(() => {
    if (searchQuery.trim() || onlyReview) return;
    if (Date.now() < manualScrollUntilRef.current) return;
    scrollToActiveLine(true);
  }, [activeIndex, searchQuery, onlyReview, scrollToActiveLine]);

  const handleListUserScroll = () => {
    if (isProgrammaticScrollRef.current) return;
    manualScrollUntilRef.current = Date.now() + 4500;
    setUserScrolledList(true);
  };

  const handleRecenterList = () => {
    manualScrollUntilRef.current = 0;
    setUserScrolledList(false);
    scrollToActiveLine(true);
  };

  // Speak phrase in Argentine Spanish via Web Speech API
  const speakSpanish = useCallback((text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'es-AR';
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
  }, []);

  // Clicking ANY Spanish subtitle toggles its Armenian translation WITHOUT pausing the video
  const handleToggleSubtitleTranslation = useCallback((line: SubtitleLine) => {
    setRevealedLineIds((prev) => ({
      ...prev,
      [line.id]: !prev[line.id],
    }));
    setSelectedWordInfo(null);
  }, []);

  const handleRepeatLine = useCallback(
    (line?: SubtitleLine | null) => {
      const target = line ?? activeLine;
      if (!target) return;
      const targetVideoSec = Math.max(0, target.seconds - syncOffsetRef.current);
      seekToSeconds(targetVideoSec, true);
      if (playerMode === 'reader' || ytError) {
        speakSpanish(target.es);
      }
    },
    [activeLine, playerMode, seekToSeconds, speakSpanish, ytError]
  );

  const handlePrevPhrase = useCallback(() => {
    if (timedSubtitles.length === 0) return;
    const prevIdx = Math.max(0, activeIndex - 1);
    const line = timedSubtitles[prevIdx];
    seekToSeconds(Math.max(0, line.seconds - syncOffsetRef.current), isPlayingRef.current);
  }, [activeIndex, seekToSeconds, timedSubtitles]);

  const handleNextPhrase = useCallback(() => {
    if (timedSubtitles.length === 0) return;
    const nextIdx = Math.min(timedSubtitles.length - 1, activeIndex + 1);
    const line = timedSubtitles[nextIdx];
    seekToSeconds(Math.max(0, line.seconds - syncOffsetRef.current), isPlayingRef.current);
  }, [activeIndex, seekToSeconds, timedSubtitles]);

  const handleWordInspect = (rawWord: string, line: SubtitleLine) => {
    const clean = normalizeToken(rawWord);
    if (!clean) return;
    const found = wordDictionary[clean];
    setSelectedWordInfo({
      word: clean,
      hy: found
        ? found.hy
        : `Տես ամբողջ նախադասության թարգմանությունը՝ «${line.hy}»`,
      exampleEs: found?.exampleEs ?? line.es,
    });
  };

  const handleLocalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localVideoUrl) URL.revokeObjectURL(localVideoUrl);
    const url = URL.createObjectURL(file);
    setLocalVideoUrl(url);
    setLocalVideoName(file.name);
    setPlayerMode('local');
    setYtError(null);
  };

  const filteredSubtitles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return timedSubtitles.filter((line) => {
      if (onlyReview && !line.needsReview) return false;
      if (!q) return true;
      return line.es.toLowerCase().includes(q) || line.time.includes(q);
    });
  }, [timedSubtitles, searchQuery, onlyReview]);

  const displayedBannerLine = isInSpokenWindow ? activeLine : null;
  const isBannerTranslationOpen =
    displayedBannerLine !== null &&
    (Boolean(revealedLineIds[displayedBannerLine.id]) || showAllTranslations);

  const isWordSaved = (word: string) =>
    progress.savedWords.some((w) => w.es.toLowerCase() === word.toLowerCase());

  return (
    <div className="space-y-6 pb-16">
      {/* Episode Switcher & Mode Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#2B1A17]/12 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          {EPISODES.map((ep) => {
            const active = ep.id === episodeId;
            return (
              <button
                key={ep.id}
                type="button"
                onClick={() => onSelectEpisode(ep.id)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#6B1D2F] text-[#FAF5EE]'
                    : 'bg-white border border-[#2B1A17]/15 text-[#2B1A17] hover:border-[#6B1D2F] hover:text-[#6B1D2F]'
                }`}
              >
                {ep.title}
              </button>
            );
          })}
          <span className="text-xs text-[#5C433D] ml-1 hidden sm:inline">
            {episode.subtitle} · {subtitles.length} líneas
          </span>
        </div>

        {/* Source mode switcher + Local upload alternative */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPlayerMode('youtube')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              playerMode === 'youtube'
                ? 'bg-[#2B1A17] text-[#FAF5EE]'
                : 'bg-white border border-[#2B1A17]/15 text-[#5C433D] hover:text-[#2B1A17]'
            }`}
          >
            <Youtube className="w-3.5 h-3.5" />
            YouTube
          </button>

          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-white border border-[#2B1A17]/15 text-[#2B1A17] hover:border-[#6B1D2F] hover:text-[#6B1D2F] cursor-pointer transition-colors whitespace-nowrap shrink-0">
            <Upload className="w-3.5 h-3.5" />
            Subir vídeo local
            <input
              type="file"
              accept="video/*"
              onChange={handleLocalFileChange}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => setPlayerMode('reader')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              playerMode === 'reader'
                ? 'bg-[#2B1A17] text-[#FAF5EE]'
                : 'bg-white border border-[#2B1A17]/15 text-[#5C433D] hover:text-[#2B1A17]'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            Modo lectura y audio
          </button>
        </div>
      </div>

      {/* Main Split Workspace: Left = Video + Interactive Subtitle + Controls | Right = Full Transcript */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (7/12) */}
        <div className="xl:col-span-7 space-y-5">
          {/* Video Stage */}
          <div className="rounded-xl overflow-hidden bg-[#1D110F] border border-[#2B1A17]/20 shadow-sm">
            {playerMode === 'youtube' && (
              <div className="relative aspect-video w-full bg-[#1D110F]">
                <div
                  ref={ytContainerRef}
                  className="w-full h-full [&>iframe]:w-full [&>iframe]:h-full"
                />
                {ytError && (
                  <div className="absolute inset-0 bg-[#2B1A17]/95 p-6 flex flex-col items-center justify-center text-center space-y-4">
                    <AlertCircle className="w-10 h-10 text-[#C49A45]" />
                    <div className="max-w-md space-y-2">
                      <h3 className="font-editorial text-xl text-[#FAF5EE]">
                        YouTube no disponible en este momento
                      </h3>
                      <p className="text-sm text-[#F3DCE1]/85 leading-relaxed">
                        {ytError}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => setYtRetryNonce((n) => n + 1)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#6B1D2F] text-[#FAF5EE] text-sm font-semibold hover:bg-[#4E1221] cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Reintentar YouTube
                      </button>
                      <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C49A45] text-[#2B1A17] text-sm font-semibold hover:bg-[#D5AE5C] cursor-pointer">
                        <Upload className="w-4 h-4" />
                        Cargar vídeo local
                        <input
                          type="file"
                          accept="video/*"
                          onChange={handleLocalFileChange}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setPlayerMode('reader')}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#F3DCE1]/40 text-[#FAF5EE] text-sm font-medium hover:bg-[#FAF5EE]/10 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                        Lectura sincronizada
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {playerMode === 'local' && (
              <div className="relative aspect-video w-full bg-black flex flex-col items-center justify-center">
                {localVideoUrl ? (
                  <video
                    ref={localVideoRef}
                    src={localVideoUrl}
                    controls
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="p-8 text-center space-y-4">
                    <p className="text-[#FAF5EE] font-editorial text-xl">
                      Cargá el archivo de vídeo de {episode.title}
                    </p>
                    <p className="text-sm text-[#F3DCE1]/80 max-w-md">
                      Los subtítulos interactivos y la traducción al armenio se sincronizarán automáticamente con tu archivo local.
                    </p>
                    <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C49A45] text-[#2B1A17] text-sm font-semibold hover:bg-[#D5AE5C] cursor-pointer">
                      <Upload className="w-4 h-4" />
                      Seleccionar archivo de vídeo
                      <input
                        type="file"
                        accept="video/*"
                        onChange={handleLocalFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}
              </div>
            )}

            {playerMode === 'reader' && (
              <div className="relative aspect-video w-full bg-gradient-to-br from-[#4E1221] via-[#6B1D2F] to-[#2B1A17] p-8 flex flex-col justify-between text-[#FAF5EE]">
                <div className="flex items-center justify-between text-xs text-[#F3DCE1]/80 font-mono tabular-nums">
                  <span>{episode.title} · Modo lectura y audio</span>
                  <span>
                    {formatSeconds(currentTime)} / {episode.durationLabel}
                  </span>
                </div>
                <div className="text-center space-y-3 my-auto">
                  <p className="font-editorial text-3xl sm:text-4xl leading-snug text-[#FAF5EE]">
                    {displayedBannerLine?.es ??
                      (nextLine
                        ? `Próxima frase en ${nextLine.time}`
                        : 'Pulsa Reproducir para comenzar el capítulo')}
                  </p>
                  {displayedBannerLine && (
                    <button
                      type="button"
                      onClick={() => speakSpanish(displayedBannerLine.es)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FAF5EE]/15 hover:bg-[#FAF5EE]/25 text-sm font-medium text-[#FAF5EE] transition-colors cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      Escuchar pronunciación argentina
                    </button>
                  )}
                </div>
                <div className="space-y-2">
                  <input
                    type="range"
                    min={0}
                    max={
                      subtitles.length > 0
                        ? subtitles[subtitles.length - 1].seconds + 10
                        : 2300
                    }
                    value={Math.floor(currentTime)}
                    onChange={(e) => seekToSeconds(Number(e.target.value), false)}
                    aria-label="Línea de tiempo del capítulo"
                    className="w-full accent-[#C49A45] cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-[#F3DCE1]/70">
                    <span>Podés avanzar o retroceder libremente por todo el episodio</span>
                    <button
                      type="button"
                      onClick={() => setPlayerMode('youtube')}
                      className="underline hover:text-[#C49A45] cursor-pointer"
                    >
                      Volver a YouTube
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Subtle footer strip inside video frame */}
            <div className="px-4 py-2.5 bg-[#2B1A17] text-[#F3DCE1]/85 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 font-mono tabular-nums">
                <span>{formatSeconds(currentTime)}</span>
                <span aria-hidden="true">/</span>
                <span>{episode.durationLabel}</span>
                {syncOffset !== 0 && (
                  <span className="text-[#C49A45]">
                    ({syncOffset > 0 ? `+${syncOffset.toFixed(1)}s` : `${syncOffset.toFixed(1)}s`})
                  </span>
                )}
                {localVideoName && playerMode === 'local' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate max-w-[180px]">{localVideoName}</span>
                  </>
                )}
              </div>
              <span className="text-[#C49A45]">
                Haz clic en cualquier frase en español para ver la traducción al armenio
              </span>
            </div>
          </div>

          {/* LARGE ACTIVE INTERACTIVE SUBTITLE PANEL BELOW VIDEO */}
          <div className="rounded-xl bg-white border border-[#6B1D2F]/25 p-6 sm:p-7 space-y-4 shadow-sm">
            <div className="flex items-center justify-between text-xs sm:text-sm text-[#9B7528]">
              <span className="font-medium">
                {episode.title} — Subtítulo sincronizado
              </span>
              <div className="flex items-center gap-2 font-mono tabular-nums">
                {displayedBannerLine ? (
                  <span>{displayedBannerLine.time}</span>
                ) : (
                  <span>{formatSeconds(effectiveTime)}</span>
                )}
                {displayedBannerLine?.needsReview && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#6B1D2F] font-sans font-medium">
                      Revisar transcripción
                    </span>
                  </>
                )}
              </div>
            </div>

            {displayedBannerLine ? (
              <div className="space-y-4">
                {/* Clickable extra-large Spanish subtitle (does NOT pause video) */}
                <button
                  type="button"
                  onClick={() => handleToggleSubtitleTranslation(displayedBannerLine)}
                  className="w-full text-left group cursor-pointer rounded-lg p-3 -m-3 hover:bg-[#FAF5EE] transition-colors focus-visible:outline-2 focus-visible:outline-[#6B1D2F]"
                  title="Haz clic para ver la traducción al armenio sin detener el vídeo"
                >
                  <p className="font-editorial text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#2B1A17] group-hover:text-[#6B1D2F] leading-snug transition-colors">
                    {displayedBannerLine.es}
                  </p>
                  {!isBannerTranslationOpen && (
                    <p className="text-sm text-[#9B7528] mt-2.5">
                      Toca la frase para ver la traducción al armenio y explorar las palabras
                    </p>
                  )}
                </button>

                {/* Revealed Armenian Translation + Word Explorer */}
                {isBannerTranslationOpen && (
                  <div className="pt-3 border-t border-[#2B1A17]/10 space-y-4">
                    <div className="rounded-lg bg-[#F3DCE1]/55 border border-[#C47A8A]/35 px-5 py-4">
                      <p className="font-hy text-xl sm:text-2xl font-medium text-[#6B1D2F] leading-relaxed">
                        {displayedBannerLine.hy}
                      </p>
                    </div>

                    {/* Interactive Word-by-Word Study */}
                    <div className="space-y-2.5">
                      <p className="text-sm text-[#5C433D]">
                        Toca cualquier palabra desconocida para estudiarla o guardarla:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {displayedBannerLine.es.split(/\s+/).map((token, idx) => {
                          const clean = normalizeToken(token);
                          const hasDef = Boolean(wordDictionary[clean]);
                          const isSelected = selectedWordInfo?.word === clean;
                          return (
                            <button
                              key={`${displayedBannerLine.id}-${idx}`}
                              type="button"
                              onClick={() => handleWordInspect(token, displayedBannerLine)}
                              className={`px-3 py-1.5 rounded-md text-base transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-[#6B1D2F] text-[#FAF5EE] font-medium'
                                  : hasDef
                                  ? 'bg-[#FAF5EE] border border-[#C49A45]/60 text-[#2B1A17] hover:border-[#6B1D2F]'
                                  : 'bg-[#FAF5EE]/60 border border-[#2B1A17]/10 text-[#4A332D] hover:border-[#6B1D2F]'
                              }`}
                            >
                              {token}
                            </button>
                          );
                        })}
                      </div>

                      {selectedWordInfo && (
                        <div className="mt-2 rounded-lg bg-[#FAF5EE] border border-[#C49A45]/45 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <p className="text-base font-semibold text-[#2B1A17]">
                              {selectedWordInfo.word}
                            </p>
                            <p className="font-hy text-base text-[#6B1D2F]">
                              {selectedWordInfo.hy}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onToggleSaveWord({
                                id: `custom_${selectedWordInfo.word}`,
                                es: selectedWordInfo.word,
                                hy: selectedWordInfo.hy,
                                exampleEs: selectedWordInfo.exampleEs,
                                episodeId,
                                savedAt: Date.now(),
                              })
                            }
                            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                              isWordSaved(selectedWordInfo.word)
                                ? 'bg-[#C49A45] text-[#2B1A17]'
                                : 'bg-[#6B1D2F] text-[#FAF5EE] hover:bg-[#4E1221]'
                            }`}
                          >
                            {isWordSaved(selectedWordInfo.word) ? (
                              <>
                                <BookmarkCheck className="w-4 h-4" />
                                Guardada
                              </>
                            ) : (
                              <>
                                <Bookmark className="w-4 h-4" />
                                Guardar palabra
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Quick replay / continue actions */}
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      {!isPlaying && (
                        <button
                          type="button"
                          onClick={resumePlayback}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#6B1D2F] text-[#FAF5EE] text-sm font-semibold hover:bg-[#4E1221] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Play className="w-4 h-4 fill-current" />
                          Continuar
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRepeatLine(displayedBannerLine)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#2B1A17]/15 bg-white text-[#2B1A17] text-sm font-medium hover:border-[#6B1D2F] hover:text-[#6B1D2F] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Escuchar frase otra vez
                      </button>
                      <button
                        type="button"
                        onClick={() => speakSpanish(displayedBannerLine.es)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#2B1A17]/15 bg-white text-[#2B1A17] text-sm font-medium hover:border-[#6B1D2F] hover:text-[#6B1D2F] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Volume2 className="w-4 h-4" />
                        Pronunciación lenta
                      </button>
                    </div>
                  </div>
                )}

                {/* Subtle next-line preview */}
                {nextLine && (
                  <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-[#2B1A17]/8 text-sm text-[#5C433D]">
                    <span className="truncate">
                      <span className="font-mono text-[#9B7528] mr-1.5">{nextLine.time}</span>
                      {nextLine.es}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        seekToSeconds(
                          Math.max(0, nextLine.seconds - syncOffsetRef.current),
                          true
                        )
                      }
                      className="shrink-0 text-[#6B1D2F] hover:underline font-medium cursor-pointer"
                    >
                      Siguiente →
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Music / intro / pause interval between spoken lines */
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg bg-[#FAF5EE] border border-[#2B1A17]/10 px-4 py-4">
                  <div className="space-y-1">
                    <p className="text-base font-semibold text-[#2B1A17]">
                      {loadingSubs
                        ? 'Cargando todas las líneas del capítulo...'
                        : 'Escena musical o pausa sin diálogo'}
                    </p>
                    {nextLine && (
                      <p className="text-sm text-[#5C433D]">
                        Próxima frase en{' '}
                        <span className="font-mono font-semibold text-[#6B1D2F]">
                          {nextLine.time}
                        </span>
                        : «{nextLine.es}»
                      </p>
                    )}
                  </div>
                  {nextLine && (
                    <button
                      type="button"
                      onClick={() =>
                        seekToSeconds(
                          Math.max(0, nextLine.seconds - syncOffsetRef.current),
                          true
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#6B1D2F] text-[#FAF5EE] text-sm font-semibold hover:bg-[#4E1221] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <SkipForward className="w-4 h-4" />
                      Ir a la próxima frase ({nextLine.time})
                    </button>
                  )}
                </div>

                {activeLine && (
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => handleToggleSubtitleTranslation(activeLine)}
                      className="w-full text-left text-sm text-[#5C433D] hover:text-[#6B1D2F] cursor-pointer"
                    >
                      Última frase ({activeLine.time}): «{activeLine.es}» — haz clic para ver el armenio
                    </button>
                    {(revealedLineIds[activeLine.id] || showAllTranslations) && (
                      <p className="font-hy text-base text-[#6B1D2F] bg-[#F3DCE1]/45 rounded-lg px-4 py-2.5">
                        {activeLine.hy}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* FULL VIDEO CONTROLS DECK */}
          <div className="rounded-xl bg-white border border-[#2B1A17]/12 p-5 space-y-4">
            {/* Primary Transport Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={playFromBeginning}
                title="Reproducir el vídeo desde el principio (00:00)"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#6B1D2F] text-[#FAF5EE] text-sm font-semibold hover:bg-[#4E1221] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                Reproducir
              </button>

              <button
                type="button"
                onClick={pausePlayback}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#2B1A17]/15 bg-[#FAF5EE] text-[#2B1A17] text-sm font-semibold hover:border-[#6B1D2F] hover:text-[#6B1D2F] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Pause className="w-4 h-4" />
                Pausar
              </button>

              {!isPlaying && currentTime > 1 && (
                <button
                  type="button"
                  onClick={resumePlayback}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#6B1D2F]/35 bg-[#F3DCE1]/35 text-[#6B1D2F] text-sm font-semibold hover:bg-[#F3DCE1]/65 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Continuar
                </button>
              )}

              <button
                type="button"
                onClick={() => handleRepeatLine()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#2B1A17]/15 bg-white text-[#2B1A17] text-sm font-medium hover:border-[#6B1D2F] hover:text-[#6B1D2F] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                Repetir frase
              </button>

              <button
                type="button"
                onClick={handlePrevPhrase}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-[#2B1A17]/15 bg-white text-[#2B1A17] text-sm font-medium hover:border-[#6B1D2F] hover:text-[#6B1D2F] transition-colors cursor-pointer whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" />
                Frase anterior
              </button>

              <button
                type="button"
                onClick={handleNextPhrase}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-[#2B1A17]/15 bg-white text-[#2B1A17] text-sm font-medium hover:border-[#6B1D2F] hover:text-[#6B1D2F] transition-colors cursor-pointer whitespace-nowrap"
              >
                Frase siguiente
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Secondary Controls: -10s, +10s, Translation toggle */}
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#2B1A17]/10">
              <button
                type="button"
                onClick={() => seekToSeconds(currentTime - 10, isPlaying)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#2B1A17]/15 bg-white text-[#2B1A17] text-xs font-medium hover:border-[#6B1D2F] hover:text-[#6B1D2F] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Rewind className="w-3.5 h-3.5" />
                Retroceder 10 segundos
              </button>

              <button
                type="button"
                onClick={() => seekToSeconds(currentTime + 10, isPlaying)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#2B1A17]/15 bg-white text-[#2B1A17] text-xs font-medium hover:border-[#6B1D2F] hover:text-[#6B1D2F] transition-colors cursor-pointer whitespace-nowrap"
              >
                <FastForward className="w-3.5 h-3.5" />
                Avanzar 10 segundos
              </button>

              <button
                type="button"
                onClick={() => setShowAllTranslations((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  showAllTranslations
                    ? 'bg-[#C49A45] text-[#2B1A17]'
                    : 'border border-[#6B1D2F]/35 text-[#6B1D2F] hover:bg-[#F3DCE1]/40'
                }`}
              >
                {showAllTranslations ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    Ocultar traducción
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    Mostrar traducción
                  </>
                )}
              </button>
            </div>

            {/* Speed, Sync fine-tuning & Auto-pause bar */}
            <div className="flex flex-col gap-3 pt-3 border-t border-[#2B1A17]/10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs text-[#5C433D] mr-1">Velocidad:</span>
                  {PLAYBACK_RATES.map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setPlaybackRate(rate)}
                      className={`px-2.5 py-1 rounded-md font-mono text-xs tabular-nums transition-colors cursor-pointer ${
                        playbackRate === rate
                          ? 'bg-[#6B1D2F] text-[#FAF5EE] font-semibold'
                          : 'bg-[#FAF5EE] text-[#4A332D] hover:bg-[#F3DCE1]'
                      }`}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>

                <label className="inline-flex items-center gap-2.5 text-xs font-medium text-[#2B1A17] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={autoPause}
                    onChange={(e) => setAutoPause(e.target.checked)}
                    className="w-4 h-4 accent-[#6B1D2F] rounded cursor-pointer"
                  />
                  Pausa automática después de cada frase
                </label>
              </div>

              {/* Fine-tune subtitle time sync */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#2B1A17]/8 text-xs">
                <div className="inline-flex items-center gap-1.5 text-[#5C433D]">
                  <Clock className="w-3.5 h-3.5 text-[#9B7528]" />
                  <span>Ajuste fino de subtítulos:</span>
                </div>
                <div className="flex items-center gap-1.5 font-mono tabular-nums">
                  <button
                    type="button"
                    onClick={() => adjustSyncOffset(-0.5)}
                    className="px-2.5 py-1 rounded-md bg-[#FAF5EE] border border-[#2B1A17]/12 text-[#2B1A17] hover:border-[#6B1D2F] cursor-pointer"
                  >
                    −0.5s
                  </button>
                  <button
                    type="button"
                    onClick={resetSyncOffset}
                    title="Restablecer sincronización original"
                    className={`px-2.5 py-1 rounded-md cursor-pointer ${
                      syncOffset === 0
                        ? 'bg-[#2B1A17]/8 text-[#5C433D]'
                        : 'bg-[#C49A45]/25 text-[#6B1D2F] font-semibold'
                    }`}
                  >
                    {syncOffset > 0 ? `+${syncOffset.toFixed(1)}s` : `${syncOffset.toFixed(1)}s`}
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustSyncOffset(0.5)}
                    className="px-2.5 py-1 rounded-md bg-[#FAF5EE] border border-[#2B1A17]/12 text-[#2B1A17] hover:border-[#6B1D2F] cursor-pointer"
                  >
                    +0.5s
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (5/12): FULL SCROLLABLE SUBTITLE LIST */}
        <aside className="xl:col-span-5 rounded-xl bg-white border border-[#2B1A17]/12 overflow-hidden flex flex-col xl:h-[820px]">
          <div className="p-4 border-b border-[#2B1A17]/10 bg-[#FAF5EE]/70 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-editorial text-xl font-semibold text-[#2B1A17]">
                Subtítulos completos · {episode.title}
              </h2>
              <div className="flex items-center gap-2">
                {userScrolledList && !searchQuery.trim() && !onlyReview && (
                  <button
                    type="button"
                    onClick={handleRecenterList}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#6B1D2F] text-[#FAF5EE] text-xs font-medium hover:bg-[#4E1221] cursor-pointer whitespace-nowrap"
                  >
                    <LocateFixed className="w-3.5 h-3.5" />
                    Frase actual
                  </button>
                )}
                <span className="font-mono text-xs text-[#9B7528] tabular-nums">
                  {filteredSubtitles.length} / {subtitles.length}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#5C433D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar frase o tiempo (ej. 14:08)..."
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-white border border-[#2B1A17]/15 text-[#2B1A17] placeholder:text-[#5C433D]/60 focus:outline-none focus:border-[#6B1D2F]"
                />
              </div>
              <button
                type="button"
                onClick={() => setOnlyReview((v) => !v)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  onlyReview
                    ? 'bg-[#6B1D2F] text-[#FAF5EE]'
                    : 'bg-white border border-[#2B1A17]/15 text-[#5C433D] hover:border-[#6B1D2F]'
                }`}
              >
                Revisar
              </button>
            </div>
          </div>

          <div
            ref={listContainerRef}
            onScroll={handleListUserScroll}
            className="relative flex-1 overflow-y-auto subtitle-scroll divide-y divide-[#2B1A17]/8 max-h-[560px] xl:max-h-none"
          >
            {loadingSubs ? (
              <div className="p-8 text-center text-base text-[#5C433D]">
                Cargando todas las líneas del episodio...
              </div>
            ) : filteredSubtitles.length === 0 ? (
              <div className="p-8 text-center text-base text-[#5C433D]">
                No se encontraron frases con ese filtro.
              </div>
            ) : (
              filteredSubtitles.map((line) => {
                const isActive = activeLine?.id === line.id;
                const isRevealed = Boolean(revealedLineIds[line.id]);
                const revealHy = isRevealed || showAllTranslations;

                return (
                  <div
                    key={line.id}
                    ref={isActive ? activeItemRef : null}
                    className={`px-4 py-3.5 transition-colors border-l-3 ${
                      isActive
                        ? 'bg-[#F3DCE1]/70 border-l-[#6B1D2F]'
                        : isRevealed
                        ? 'bg-[#FAF5EE] border-l-[#C49A45]'
                        : 'border-l-transparent hover:bg-[#FAF5EE]/60'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Clickable Timecode -> jumps directly to video moment */}
                      <button
                        type="button"
                        onClick={() =>
                          seekToSeconds(
                            Math.max(0, line.seconds - syncOffsetRef.current),
                            true
                          )
                        }
                        className={`font-mono text-sm tabular-nums pt-0.5 shrink-0 cursor-pointer transition-colors ${
                          isActive
                            ? 'text-[#6B1D2F] font-semibold'
                            : 'text-[#9B7528] hover:text-[#6B1D2F]'
                        }`}
                        title="Ir a este momento del vídeo"
                      >
                        {line.time}
                      </button>

                      {/* Clickable Spanish text -> reveals Armenian translation WITHOUT pausing video */}
                      <div className="flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => handleToggleSubtitleTranslation(line)}
                          className={`text-left w-full text-base sm:text-lg leading-relaxed cursor-pointer transition-colors ${
                            isActive
                              ? 'text-[#6B1D2F] font-semibold'
                              : 'text-[#2B1A17] hover:text-[#6B1D2F]'
                          }`}
                        >
                          {line.es}
                          {line.needsReview && (
                            <span className="ml-2 text-xs font-normal text-[#9B7528]">
                              · Revisar
                            </span>
                          )}
                        </button>

                        {revealHy && (
                          <div className="mt-2 space-y-2">
                            <p className="font-hy text-sm sm:text-base text-[#6B1D2F] leading-relaxed">
                              {line.hy}
                            </p>
                            {isRevealed && (
                              <div className="flex items-center gap-3 pt-0.5 text-xs">
                                <button
                                  type="button"
                                  onClick={() => handleRepeatLine(line)}
                                  className="inline-flex items-center gap-1 font-medium text-[#9B7528] hover:text-[#6B1D2F] cursor-pointer"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  Escuchar
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
