export interface SliderVideo {
  id: string;
  title: string;
  channel: string;
  duration: string;
  durationSeconds?: number;
  views?: string;
  published?: string;
  thumbnail: string;
  captions?: boolean;
}

export interface SliderPlaylistData {
  playlistId?: string;
  title?: string;
  description?: string;
  author?: string;
  videos: SliderVideo[];
}

export interface VideoProgressRecord {
  videoId: string;
  currentTime: number;
  duration: number;
  updatedAt: number;
  completed: boolean;
}

export interface PlaylistProgressRecord {
  lastVideoId: string | null;
  videos: Record<string, VideoProgressRecord>;
}

interface YTPlayerInstance {
  getCurrentTime?: () => number;
  getDuration?: () => number;
  getPlayerState?: () => number;
  seekTo?: (seconds: number, allowSeekAhead?: boolean) => void;
  playVideo?: () => void;
  pauseVideo?: () => void;
  destroy?: () => void;
}

interface YTGlobal {
  Player: new (
    el: HTMLElement | string,
    opts: {
      events?: {
        onReady?: (e: { target: YTPlayerInstance }) => void;
        onStateChange?: (e: { data: number; target: YTPlayerInstance }) => void;
        onError?: (e: { data: number }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState?: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
  };
}

declare global {
  interface Window {
    YT?: YTGlobal;
    onYouTubeIframeAPIReady?: () => void;
    __ytpsApiQueue?: Array<() => void>;
    __ytpsApiLoading?: boolean;
  }
}

function loadYouTubeIframeAPI(): Promise<YTGlobal | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.YT && typeof window.YT.Player === 'function') {
    return Promise.resolve(window.YT);
  }

  return new Promise((resolve) => {
    window.__ytpsApiQueue = window.__ytpsApiQueue || [];
    window.__ytpsApiQueue.push(() => resolve(window.YT ?? null));

    if (!window.__ytpsApiLoading) {
      window.__ytpsApiLoading = true;
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevReady === 'function') prevReady();
        const q = window.__ytpsApiQueue || [];
        window.__ytpsApiQueue = [];
        for (const fn of q) fn();
      };

      const existing = document.querySelector('script[src*="youtube.com/iframe_api"]');
      if (!existing) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        script.onerror = () => {
          const q = window.__ytpsApiQueue || [];
          window.__ytpsApiQueue = [];
          for (const fn of q) fn();
        };
        document.head.appendChild(script);
      }
    }

    // Timeout safety so player still works via iframe + postMessage even if API script is blocked
    window.setTimeout(() => {
      if (!window.YT) resolve(null);
    }, 4500);
  });
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const total = Math.floor(sec);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

function parseDurationToSeconds(text?: string): number {
  if (!text) return 0;
  const parts = text.trim().split(':').map(Number);
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const STYLES = `
:host {
  display: block;
  width: 100%;
  box-sizing: border-box;
  container-type: inline-size;
  font-family: var(--ytps-font-family, 'Plus Jakarta Sans', 'DM Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif);
  --ytps-bg: #ffffff;
  --ytps-surface: #f4f5f7;
  --ytps-surface-hover: #eaecf0;
  --ytps-text: #0f0f0f;
  --ytps-text-muted: #606060;
  --ytps-border: rgba(15, 23, 42, 0.1);
  --ytps-accent: #e11d48;
  --ytps-radius: 12px;
  --ytps-arrow-bg: #ffffff;
  --ytps-arrow-shadow: 0 4px 14px rgba(0, 0, 0, 0.16);
  --ytps-menu-bg: #ffffff;
  --ytps-menu-shadow: 0 10px 30px rgba(15, 23, 42, 0.16);
  color: var(--ytps-text);
}

:host([theme="dark"]) {
  --ytps-bg: #0f1116;
  --ytps-surface: #181b22;
  --ytps-surface-hover: #222631;
  --ytps-text: #f4f4f6;
  --ytps-text-muted: #9ca3af;
  --ytps-border: rgba(255, 255, 255, 0.12);
  --ytps-arrow-bg: #1e222b;
  --ytps-arrow-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
  --ytps-menu-bg: #1b1f28;
  --ytps-menu-shadow: 0 12px 34px rgba(0, 0, 0, 0.55);
}

@media (prefers-color-scheme: dark) {
  :host([theme="auto"]) {
    --ytps-bg: #0f1116;
    --ytps-surface: #181b22;
    --ytps-surface-hover: #222631;
    --ytps-text: #f4f4f6;
    --ytps-text-muted: #9ca3af;
    --ytps-border: rgba(255, 255, 255, 0.12);
    --ytps-arrow-bg: #1e222b;
    --ytps-arrow-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
    --ytps-menu-bg: #1b1f28;
    --ytps-menu-shadow: 0 12px 34px rgba(0, 0, 0, 0.55);
  }
}

*, *::before, *::after {
  box-sizing: border-box;
}

.ytps-root {
  background: var(--ytps-bg);
  color: var(--ytps-text);
  width: 100%;
  position: relative;
  border-radius: 16px;
}

/* Inline player container */
.ytps-inline-player {
  margin-bottom: 20px;
  border-radius: 14px;
  overflow: hidden;
  background: #0a0b0f;
  border: 1px solid var(--ytps-border);
  display: none;
}

.ytps-inline-player.open {
  display: block;
}

/* Header */
.ytps-header {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 16px;
}

.ytps-header-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 16px;
}

.ytps-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
  min-width: 0;
}

.ytps-title {
  margin: 0;
  font-size: clamp(1.125rem, 2.2cqw, 1.375rem);
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.25;
  color: var(--ytps-text);
}

.ytps-play-all {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 36px;
  padding: 6px 12px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--ytps-text);
  font: inherit;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 160ms ease, transform 160ms cubic-bezier(0.16, 1, 0.3, 1);
}

.ytps-play-all:hover {
  background: var(--ytps-surface);
}

.ytps-play-all:active {
  transform: scale(0.97);
}

.ytps-play-all:focus-visible {
  outline: 2px solid var(--ytps-accent);
  outline-offset: 2px;
}

.ytps-header-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12.5px;
  color: var(--ytps-text-muted);
  font-variant-numeric: tabular-nums;
}

.ytps-reset-all {
  border: none;
  background: transparent;
  color: var(--ytps-text-muted);
  font: inherit;
  font-size: 12.5px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
  transition: color 150ms ease, background-color 150ms ease;
}

.ytps-reset-all:hover {
  color: var(--ytps-text);
  background: var(--ytps-surface);
}

.ytps-description {
  margin: 0;
  font-size: 14px;
  line-height: 1.48;
  color: var(--ytps-text-muted);
  max-width: 72ch;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Slider stage */
.ytps-stage {
  position: relative;
  width: 100%;
}

.ytps-track {
  display: flex;
  flex-direction: row;
  gap: var(--ytps-gap, 14px);
  overflow-x: auto;
  overflow-y: visible;
  scroll-snap-type: x proximity;
  scroll-behavior: smooth;
  scrollbar-width: none;
  -ms-overflow-style: none;
  -webkit-overflow-scrolling: touch;
  padding: 4px 2px 10px;
  cursor: grab;
  user-select: none;
  touch-action: pan-x pan-y;
}

.ytps-track::-webkit-scrollbar {
  display: none;
}

.ytps-track.is-dragging {
  cursor: grabbing;
  scroll-behavior: auto;
  scroll-snap-type: none;
}

/* Responsive card sizing via container queries */
.ytps-card {
  --card-w: var(--ytps-card-width, 238px);
  flex: 0 0 var(--card-w);
  width: var(--card-w);
  scroll-snap-align: start;
  display: flex;
  flex-direction: column;
  position: relative;
}

@container (max-width: 980px) {
  .ytps-card {
    --card-w: var(--ytps-card-width, 250px);
  }
}

@container (max-width: 640px) {
  .ytps-card {
    --card-w: clamp(220px, 74cqw, 286px);
  }
}

.ytps-thumb-btn {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  padding: 0;
  border: none;
  border-radius: var(--ytps-radius, 12px);
  overflow: hidden;
  background: var(--ytps-surface);
  cursor: pointer;
  text-align: left;
}

.ytps-thumb-btn:focus-visible {
  outline: 2px solid var(--ytps-accent);
  outline-offset: 3px;
}

/* Lazy shimmer skeleton */
.ytps-skeleton {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    var(--ytps-surface) 25%,
    var(--ytps-surface-hover) 50%,
    var(--ytps-surface) 75%
  );
  background-size: 200% 100%;
  animation: ytps-shimmer 1.35s infinite linear;
  transition: opacity 200ms ease;
}

.ytps-thumb-btn.is-loaded .ytps-skeleton,
.ytps-thumb-btn.is-fallback .ytps-skeleton {
  opacity: 0;
  pointer-events: none;
}

@keyframes ytps-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.ytps-thumb-img {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  opacity: 0;
  transform: scale(1);
  transition: opacity 220ms ease, transform 220ms cubic-bezier(0.16, 1, 0.3, 1);
}

.ytps-thumb-btn.is-loaded .ytps-thumb-img {
  opacity: 1;
}

.ytps-card:hover .ytps-thumb-img {
  transform: scale(1.03);
}

.ytps-thumb-fallback {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: none;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px;
  background: linear-gradient(135deg, #1f2430 0%, #2f3545 100%);
  color: #f4f4f6;
  text-align: center;
}

.ytps-thumb-btn.is-fallback .ytps-thumb-fallback {
  display: flex;
}

.ytps-thumb-fallback span {
  font-size: 12px;
  line-height: 1.35;
  opacity: 0.88;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Hover play scrim */
.ytps-thumb-hover {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.24);
  opacity: 0;
  transition: opacity 160ms ease;
  pointer-events: none;
}

.ytps-thumb-btn:hover .ytps-thumb-hover,
.ytps-thumb-btn:focus-visible .ytps-thumb-hover {
  opacity: 1;
}

.ytps-hover-circle {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgba(15, 15, 15, 0.84);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.28);
}

.ytps-duration {
  position: absolute;
  right: 8px;
  bottom: 8px;
  z-index: 3;
  padding: 2px 6px;
  border-radius: 4px;
  background: rgba(10, 10, 12, 0.82);
  color: #ffffff;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: 0.01em;
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}

.ytps-card.has-progress .ytps-duration {
  bottom: 10px;
}

/* Progress bar along bottom of thumbnail */
.ytps-progress-track {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3.5px;
  z-index: 4;
  background: rgba(255, 255, 255, 0.28);
  pointer-events: none;
  display: none;
}

.ytps-card.has-progress .ytps-progress-track {
  display: block;
}

.ytps-progress-fill {
  height: 100%;
  background: var(--ytps-accent);
  width: 0%;
  transition: width 200ms ease;
}

/* Card Body */
.ytps-card-body {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 4px;
  margin-top: 10px;
}

.ytps-card-info {
  flex: 1;
  min-width: 0;
}

.ytps-card-title-btn {
  display: block;
  width: 100%;
  padding: 0;
  margin: 0 0 4px;
  border: none;
  background: transparent;
  text-align: left;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.36;
  color: var(--ytps-text);
  cursor: pointer;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.ytps-card-title-btn:hover {
  color: var(--ytps-accent);
}

.ytps-card-title-btn:focus-visible {
  outline: 2px solid var(--ytps-accent);
  outline-offset: 2px;
  border-radius: 4px;
}

.ytps-meta-line {
  font-size: 12.5px;
  line-height: 1.4;
  color: var(--ytps-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-variant-numeric: tabular-nums;
}

.ytps-resume-line {
  margin-top: 2px;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.35;
  color: var(--ytps-accent);
  font-variant-numeric: tabular-nums;
}

.ytps-card.is-completed .ytps-resume-line {
  color: var(--ytps-text-muted);
}

/* 3-dot overflow menu button */
.ytps-more-wrap {
  position: relative;
  flex-shrink: 0;
}

.ytps-more-btn {
  width: 34px;
  height: 34px;
  min-width: 34px;
  min-height: 34px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: var(--ytps-text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  margin-top: -4px;
  margin-right: -6px;
  transition: background-color 150ms ease, color 150ms ease;
}

.ytps-more-btn:hover,
.ytps-more-btn[aria-expanded="true"] {
  background: var(--ytps-surface);
  color: var(--ytps-text);
}

.ytps-more-btn:focus-visible {
  outline: 2px solid var(--ytps-accent);
  outline-offset: 1px;
}

@media (pointer: coarse) {
  .ytps-more-btn {
    width: 44px;
    height: 44px;
    min-width: 44px;
    min-height: 44px;
    margin-top: -8px;
    margin-right: -10px;
  }
}

.ytps-popover {
  position: absolute;
  right: 0;
  bottom: calc(100% + 4px);
  z-index: 30;
  min-width: 196px;
  padding: 6px;
  border-radius: 10px;
  background: var(--ytps-menu-bg);
  border: 1px solid var(--ytps-border);
  box-shadow: var(--ytps-menu-shadow);
  display: none;
  flex-direction: column;
  gap: 2px;
}

.ytps-popover.open {
  display: flex;
}

.ytps-menu-item {
  width: 100%;
  border: none;
  background: transparent;
  color: var(--ytps-text);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  text-align: left;
  padding: 8px 10px;
  border-radius: 7px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
  transition: background-color 120ms ease;
}

.ytps-menu-item:hover {
  background: var(--ytps-surface);
}

/* Floating Left / Right Carousel Arrows */
.ytps-nav-btn {
  position: absolute;
  top: 67px;
  transform: translateY(-50%);
  z-index: 10;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid var(--ytps-border);
  background: var(--ytps-arrow-bg);
  color: var(--ytps-text);
  box-shadow: var(--ytps-arrow-shadow);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: opacity 180ms ease, transform 180ms cubic-bezier(0.16, 1, 0.3, 1), background-color 150ms ease;
}

.ytps-nav-btn.prev {
  left: -16px;
}

.ytps-nav-btn.next {
  right: -16px;
}

@container (max-width: 640px) {
  .ytps-nav-btn {
    width: 44px;
    height: 44px;
    top: 72px;
  }
  .ytps-nav-btn.prev {
    left: 4px;
  }
  .ytps-nav-btn.next {
    right: 4px;
  }
}

.ytps-nav-btn:hover:not([disabled]) {
  background: var(--ytps-surface);
  transform: translateY(-50%) scale(1.05);
}

.ytps-nav-btn:active:not([disabled]) {
  transform: translateY(-50%) scale(0.96);
}

.ytps-nav-btn[disabled] {
  opacity: 0;
  pointer-events: none;
}

.ytps-nav-btn:focus-visible {
  outline: 2px solid var(--ytps-accent);
  outline-offset: 2px;
}

/* Scroll progress indicator bar below slider */
.ytps-scroll-track {
  margin-top: 8px;
  height: 3px;
  border-radius: 999px;
  background: var(--ytps-surface);
  overflow: hidden;
  position: relative;
}

.ytps-scroll-thumb {
  height: 100%;
  border-radius: 999px;
  background: var(--ytps-text-muted);
  opacity: 0.4;
  transform-origin: left center;
  transition: transform 100ms linear;
}

/* Loading & Empty States */
.ytps-state-box {
  padding: 28px 20px;
  border-radius: 12px;
  border: 1px solid var(--ytps-border);
  background: var(--ytps-surface);
  color: var(--ytps-text-muted);
  font-size: 14px;
  text-align: center;
}

/* Modal Theater Lightbox */
.ytps-modal {
  position: fixed;
  inset: 0;
  z-index: 99999;
  background: rgba(9, 10, 14, 0.84);
  backdrop-filter: blur(8px);
  display: none;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.ytps-modal.open {
  display: flex;
}

.ytps-modal-dialog {
  width: 100%;
  max-width: 960px;
  border-radius: 16px;
  overflow: hidden;
  background: #111319;
  color: #f4f4f6;
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.6);
  display: flex;
  flex-direction: column;
}

.ytps-player-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  background: #151821;
  border-bottom: 1px solid rgba(255, 255, 255, 0.09);
}

.ytps-player-meta {
  min-width: 0;
  flex: 1;
}

.ytps-player-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ytps-player-sub {
  font-size: 12.5px;
  color: #9ca3af;
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ytps-close-btn {
  width: 40px;
  height: 40px;
  min-width: 40px;
  min-height: 40px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 150ms ease;
}

.ytps-close-btn:hover {
  background: rgba(255, 255, 255, 0.15);
}

.ytps-close-btn:focus-visible {
  outline: 2px solid var(--ytps-accent);
  outline-offset: 2px;
}

.ytps-video-frame-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #000000;
}

.ytps-video-frame-wrap iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
}

.ytps-player-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 16px;
  padding: 10px 16px;
  background: #151821;
  border-top: 1px solid rgba(255, 255, 255, 0.09);
  font-size: 12.5px;
  color: #d1d5db;
}

.ytps-player-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ytps-ctrl-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: #f4f4f6;
  font: inherit;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 140ms ease;
}

.ytps-ctrl-btn:hover:not([disabled]) {
  background: rgba(255, 255, 255, 0.14);
}

.ytps-ctrl-btn[disabled] {
  opacity: 0.4;
  cursor: not-allowed;
}

.ytps-ctrl-btn[aria-pressed="true"] {
  border-color: var(--ytps-accent);
  background: rgba(225, 29, 72, 0.18);
  color: #ffffff;
}

.ytps-time-readout {
  font-variant-numeric: tabular-nums;
  color: #9ca3af;
}

@media (max-width: 640px) {
  .ytps-modal {
    padding: 0;
    align-items: flex-end;
  }
  .ytps-modal-dialog {
    border-radius: 16px 16px 0 0;
    max-width: 100%;
  }
  .ytps-ctrl-btn {
    min-height: 44px;
    padding: 8px 12px;
  }
  .ytps-close-btn {
    width: 44px;
    height: 44px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ytps-skeleton {
    animation: none;
  }
  .ytps-track {
    scroll-behavior: auto;
  }
  .ytps-thumb-img,
  .ytps-nav-btn,
  .ytps-play-all {
    transition: none;
  }
}
`;

export class YouTubePlaylistSlider extends HTMLElement {
  private shadow: ShadowRoot;
  private _videos: SliderVideo[] = [];
  private _playlistTitle = '';
  private _description = '';
  private _playlistId = '';
  private _loading = false;
  private _error = '';

  private activeVideoId: string | null = null;
  private activeStartSeconds = 0;
  private playerOpen = false;
  private ytPlayer: YTPlayerInstance | null = null;
  private activeIframe: HTMLIFrameElement | null = null;
  private progressTimer: number | null = null;
  private io: IntersectionObserver | null = null;
  private ro: ResizeObserver | null = null;
  private openMenuId: string | null = null;
  private currentPlaybackTime = 0;
  private currentPlaybackDuration = 0;

  // Drag-to-swipe state
  private isPointerDown = false;
  private hasDragged = false;
  private dragStartX = 0;
  private dragStartScrollLeft = 0;
  private lastDragX = 0;
  private lastDragTime = 0;
  private dragVelocity = 0;
  private momentumRaf: number | null = null;
  private suppressNextClick = false;
  private renderAbort: AbortController | null = null;

  private boundDocClick = () => {
    if (this.openMenuId) {
      this.openMenuId = null;
      this.syncMenus();
    }
  };

  private boundKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && this.playerOpen) {
      this.closePlayer();
    }
  };

  private boundMessage = (e: MessageEvent) => {
    if (!this.playerOpen || !this.activeIframe) return;
    if (e.source !== this.activeIframe.contentWindow) return;
    if (typeof e.data !== 'string') return;
    try {
      const payload = JSON.parse(e.data) as {
        event?: string;
        info?: { currentTime?: number; duration?: number; playerState?: number };
      };
      if (payload.event === 'infoDelivery' && payload.info && this.activeVideoId) {
        const ct = typeof payload.info.currentTime === 'number' ? payload.info.currentTime : undefined;
        const dur = typeof payload.info.duration === 'number' ? payload.info.duration : undefined;
        if (ct !== undefined && ct >= 0) {
          this.recordProgress(this.activeVideoId, ct, dur);
        }
        if (payload.info.playerState === 0 && this.hasAttribute('autoplay')) {
          this.playAdjacent(1);
        }
      }
    } catch {
      // Ignore non-JSON frames
    }
  };

  private boundVisibilitySave = () => {
    if (document.visibilityState === 'hidden') {
      this.flushCurrentPlayerProgress();
    }
  };

  private boundPageHide = () => {
    this.flushCurrentPlayerProgress();
  };

  static get observedAttributes() {
    return [
      'playlist-id',
      'playlist-title',
      'description',
      'videos',
      'proxy-url',
      'theme',
      'player-mode',
      'persist-key',
      'card-width',
      'accent-color',
      'autoplay',
    ];
  }

  constructor() {
    super();
    this.shadow = this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.readChildJsonScript();
    this.applyCustomCssVars();
    this.render();

    document.addEventListener('click', this.boundDocClick);
    document.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('message', this.boundMessage);
    document.addEventListener('visibilitychange', this.boundVisibilitySave);
    window.addEventListener('pagehide', this.boundPageHide);

    const attrVideos = this.getAttribute('videos');
    if (attrVideos) {
      this.parseVideosAttribute(attrVideos);
    } else if (this._videos.length === 0 && this.getAttribute('playlist-id')) {
      void this.fetchPlaylist(this.getAttribute('playlist-id') || '');
    }
  }

  disconnectedCallback() {
    this.flushCurrentPlayerProgress();
    this.teardownPlayer();
    this.io?.disconnect();
    this.ro?.disconnect();
    this.renderAbort?.abort();
    if (this.momentumRaf !== null) cancelAnimationFrame(this.momentumRaf);
    document.removeEventListener('click', this.boundDocClick);
    document.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('message', this.boundMessage);
    document.removeEventListener('visibilitychange', this.boundVisibilitySave);
    window.removeEventListener('pagehide', this.boundPageHide);
  }

  attributeChangedCallback(name: string, oldVal: string | null, newVal: string | null) {
    if (oldVal === newVal) return;
    if (name === 'accent-color' || name === 'card-width') {
      this.applyCustomCssVars();
      return;
    }
    if (name === 'videos' && newVal) {
      this.parseVideosAttribute(newVal);
      return;
    }
    if (name === 'playlist-id' && newVal && this.isConnected) {
      this._playlistId = newVal;
      if (!this.getAttribute('videos')) {
        void this.fetchPlaylist(newVal);
      }
      return;
    }
    if (name === 'playlist-title') {
      this._playlistTitle = newVal || '';
      this.render();
      return;
    }
    if (name === 'description') {
      this._description = newVal || '';
      this.render();
      return;
    }
    if (name === 'player-mode' && this.playerOpen) {
      this.closePlayer();
    }
  }

  get autoplay(): boolean {
    return this.hasAttribute('autoplay');
  }

  set autoplay(val: boolean) {
    if (val) this.setAttribute('autoplay', '');
    else this.removeAttribute('autoplay');
  }

  get videos(): SliderVideo[] {
    return this._videos;
  }

  set videos(list: SliderVideo[]) {
    this._videos = Array.isArray(list) ? list : [];
    this._error = '';
    this._loading = false;
    this.render();
  }

  set playlist(data: SliderPlaylistData) {
    if (!data) return;
    this._playlistId = data.playlistId || this._playlistId;
    if (data.title !== undefined) this._playlistTitle = data.title;
    if (data.description !== undefined) this._description = data.description;
    this._videos = Array.isArray(data.videos) ? data.videos : [];
    this._error = '';
    this._loading = false;
    this.render();
    this.dispatchEvent(
      new CustomEvent('playlist-ready', {
        bubbles: true,
        composed: true,
        detail: {
          playlistId: this.effectivePlaylistId,
          title: this.effectiveTitle,
          count: this._videos.length,
        },
      })
    );
  }

  public next() {
    const track = this.shadow.querySelector('.ytps-track') as HTMLElement | null;
    if (!track) return;
    const step = Math.max(240, Math.floor(track.clientWidth * 0.78));
    track.scrollBy({ left: step, behavior: 'smooth' });
  }

  public prev() {
    const track = this.shadow.querySelector('.ytps-track') as HTMLElement | null;
    if (!track) return;
    const step = Math.max(240, Math.floor(track.clientWidth * 0.78));
    track.scrollBy({ left: -step, behavior: 'smooth' });
  }

  public playVideo(videoId?: string, startFromBeginning = false) {
    if (this._videos.length === 0) return;
    const progress = this.getProgress();
    const targetId =
      videoId ||
      (progress.lastVideoId && this._videos.some((v) => v.id === progress.lastVideoId)
        ? progress.lastVideoId
        : this._videos[0].id);

    const video = this._videos.find((v) => v.id === targetId) || this._videos[0];
    const saved = progress.videos[video.id];
    const shouldResume =
      !startFromBeginning && saved && !saved.completed && saved.currentTime >= 3;
    const startSeconds = shouldResume ? Math.floor(saved.currentTime) : 0;

    this.activeVideoId = video.id;
    this.activeStartSeconds = startSeconds;
    this.currentPlaybackTime = startSeconds;
    this.currentPlaybackDuration =
      saved?.duration || video.durationSeconds || parseDurationToSeconds(video.duration) || 0;
    this.playerOpen = true;

    this.saveLastVideo(video.id);
    this.mountPlayer();

    this.dispatchEvent(
      new CustomEvent('video-select', {
        bubbles: true,
        composed: true,
        detail: { video, startSeconds },
      })
    );
  }

  public closePlayer() {
    this.flushCurrentPlayerProgress();
    this.playerOpen = false;
    this.teardownPlayer();
    this.syncPlayerContainers();
    this.refreshProgressUI();
    this.dispatchEvent(
      new CustomEvent('player-close', { bubbles: true, composed: true })
    );
  }

  public clearProgress(videoId?: string) {
    const key = this.storageKey;
    try {
      if (!videoId) {
        localStorage.removeItem(key);
      } else {
        const current = this.getProgress();
        delete current.videos[videoId];
        if (current.lastVideoId === videoId) {
          current.lastVideoId = null;
        }
        localStorage.setItem(key, JSON.stringify(current));
      }
    } catch {
      // Ignore storage quota errors
    }
    this.refreshProgressUI();
    this.updateHeaderPlayLabel();
  }

  public getProgress(): PlaylistProgressRecord {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as PlaylistProgressRecord;
        if (parsed && typeof parsed === 'object' && parsed.videos) {
          return parsed;
        }
      }
    } catch {
      // Ignore parse/storage errors
    }
    return { lastVideoId: null, videos: {} };
  }

  private get effectivePlaylistId(): string {
    return this._playlistId || this.getAttribute('playlist-id') || 'default';
  }

  private get storageKey(): string {
    const customKey = this.getAttribute('persist-key') || this.effectivePlaylistId;
    return `ytps:v1:${customKey}`;
  }

  private get effectiveTitle(): string {
    return this.getAttribute('playlist-title') || this._playlistTitle || 'YouTube Playlist';
  }

  private get effectiveDescription(): string {
    return this.getAttribute('description') ?? this._description ?? '';
  }

  private get playerMode(): 'modal' | 'inline' {
    return this.getAttribute('player-mode') === 'inline' ? 'inline' : 'modal';
  }

  private applyCustomCssVars() {
    const accent = this.getAttribute('accent-color');
    if (accent) {
      this.style.setProperty('--ytps-accent', accent);
    } else {
      this.style.removeProperty('--ytps-accent');
    }
    const cardW = this.getAttribute('card-width');
    if (cardW) {
      const val = /^\d+$/.test(cardW.trim()) ? `${cardW.trim()}px` : cardW;
      this.style.setProperty('--ytps-card-width', val);
    } else {
      this.style.removeProperty('--ytps-card-width');
    }
  }

  private readChildJsonScript() {
    const script = this.querySelector('script[type="application/json"]');
    if (!script?.textContent) return;
    try {
      const parsed = JSON.parse(script.textContent) as SliderPlaylistData | SliderVideo[];
      if (Array.isArray(parsed)) {
        this._videos = parsed;
      } else if (parsed && Array.isArray(parsed.videos)) {
        this._videos = parsed.videos;
        if (parsed.title) this._playlistTitle = parsed.title;
        if (parsed.description) this._description = parsed.description;
        if (parsed.playlistId) this._playlistId = parsed.playlistId;
      }
    } catch {
      // Invalid inline JSON
    }
  }

  private parseVideosAttribute(raw: string) {
    try {
      const parsed = JSON.parse(raw) as SliderVideo[];
      if (Array.isArray(parsed)) {
        this._videos = parsed;
        this._error = '';
        this._loading = false;
        this.render();
      }
    } catch {
      this._error = 'Invalid videos JSON passed to attribute.';
      this.render();
    }
  }

  private async fetchPlaylist(playlistId: string) {
    const cleanId = playlistId.trim();
    if (!cleanId) return;
    this._loading = true;
    this._error = '';
    this.render();

    const proxyBase = this.getAttribute('proxy-url') || '/api/youtube/playlist';
    const sep = proxyBase.includes('?') ? '&' : '?';
    const url = `${proxyBase}${sep}list=${encodeURIComponent(cleanId)}`;

    try {
      const res = await fetch(url);
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error((errBody as { error?: string }).error || `Unable to load playlist (${res.status})`);
      }
      const data = (await res.json()) as SliderPlaylistData;
      this._loading = false;
      this.playlist = data;
    } catch (err) {
      this._loading = false;
      this._error = err instanceof Error ? err.message : 'Failed to load YouTube playlist.';
      this.render();
    }
  }

  private saveLastVideo(videoId: string) {
    try {
      const progress = this.getProgress();
      progress.lastVideoId = videoId;
      localStorage.setItem(this.storageKey, JSON.stringify(progress));
    } catch {
      // Ignore storage error
    }
  }

  private recordProgress(videoId: string, currentTime: number, duration?: number) {
    const videoMeta = this._videos.find((v) => v.id === videoId);
    const knownDur =
      (duration && duration > 0 ? duration : 0) ||
      videoMeta?.durationSeconds ||
      parseDurationToSeconds(videoMeta?.duration) ||
      0;

    const clampedTime = Math.max(0, currentTime);
    const completed = knownDur > 0 ? clampedTime / knownDur >= 0.94 : false;

    this.currentPlaybackTime = clampedTime;
    if (knownDur > 0) this.currentPlaybackDuration = knownDur;

    try {
      const progress = this.getProgress();
      progress.lastVideoId = videoId;
      progress.videos[videoId] = {
        videoId,
        currentTime: completed ? knownDur : clampedTime,
        duration: knownDur,
        updatedAt: Date.now(),
        completed,
      };
      localStorage.setItem(this.storageKey, JSON.stringify(progress));
    } catch {
      // Ignore storage error
    }

    this.updateActiveTimeReadout();
    this.refreshSingleCardProgress(videoId);
    this.updateHeaderPlayLabel();

    this.dispatchEvent(
      new CustomEvent('progress-update', {
        bubbles: true,
        composed: true,
        detail: {
          videoId,
          currentTime: clampedTime,
          duration: knownDur,
          completed,
        },
      })
    );
  }

  private markAsWatched(videoId: string) {
    const video = this._videos.find((v) => v.id === videoId);
    const dur = video?.durationSeconds || parseDurationToSeconds(video?.duration) || 300;
    try {
      const progress = this.getProgress();
      progress.videos[videoId] = {
        videoId,
        currentTime: dur,
        duration: dur,
        updatedAt: Date.now(),
        completed: true,
      };
      localStorage.setItem(this.storageKey, JSON.stringify(progress));
    } catch {
      // Ignore
    }
    this.refreshSingleCardProgress(videoId);
    this.updateHeaderPlayLabel();
  }

  private flushCurrentPlayerProgress() {
    if (!this.playerOpen || !this.activeVideoId || !this.ytPlayer) return;
    try {
      const ct = this.ytPlayer.getCurrentTime?.();
      const dur = this.ytPlayer.getDuration?.();
      if (typeof ct === 'number' && Number.isFinite(ct) && ct > 0) {
        this.recordProgress(this.activeVideoId, ct, dur);
      }
    } catch {
      // Ignore cross-origin timing errors during teardown
    }
  }

  private teardownPlayer() {
    if (this.progressTimer !== null) {
      window.clearInterval(this.progressTimer);
      this.progressTimer = null;
    }
    try {
      this.ytPlayer?.destroy?.();
    } catch {
      // Ignore
    }
    this.ytPlayer = null;
    this.activeIframe = null;
  }

  private playAdjacent(delta: -1 | 1) {
    if (!this.activeVideoId || this._videos.length === 0) return;
    const idx = this._videos.findIndex((v) => v.id === this.activeVideoId);
    if (idx === -1) return;
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= this._videos.length) return;
    this.flushCurrentPlayerProgress();
    this.playVideo(this._videos[nextIdx].id, false);
  }

  private syncPlayerContainers() {
    const modal = this.shadow.querySelector('.ytps-modal') as HTMLElement | null;
    const inline = this.shadow.querySelector('.ytps-inline-player') as HTMLElement | null;
    if (modal) modal.classList.toggle('open', this.playerOpen && this.playerMode === 'modal');
    if (inline) inline.classList.toggle('open', this.playerOpen && this.playerMode === 'inline');

    if (!this.playerOpen) {
      if (modal) {
        const slot = modal.querySelector('.ytps-video-frame-wrap');
        if (slot) slot.innerHTML = '';
      }
      if (inline) {
        const slot = inline.querySelector('.ytps-video-frame-wrap');
        if (slot) slot.innerHTML = '';
      }
    }
  }

  private mountPlayer() {
    if (!this.activeVideoId) return;
    const video = this._videos.find((v) => v.id === this.activeVideoId);
    if (!video) return;

    this.teardownPlayer();
    this.syncPlayerContainers();

    const hostContainer =
      this.playerMode === 'inline'
        ? (this.shadow.querySelector('.ytps-inline-player') as HTMLElement | null)
        : (this.shadow.querySelector('.ytps-modal') as HTMLElement | null);
    if (!hostContainer) return;

    const idx = this._videos.findIndex((v) => v.id === video.id);
    const titleEl = hostContainer.querySelector('.ytps-player-title');
    const subEl = hostContainer.querySelector('.ytps-player-sub');
    const prevBtn = hostContainer.querySelector('.ytps-prev-vid') as HTMLButtonElement | null;
    const nextBtn = hostContainer.querySelector('.ytps-next-vid') as HTMLButtonElement | null;
    const autoBtn = hostContainer.querySelector('.ytps-auto-btn') as HTMLButtonElement | null;
    const frameWrap = hostContainer.querySelector('.ytps-video-frame-wrap') as HTMLElement | null;

    if (titleEl) titleEl.textContent = video.title;
    if (subEl) subEl.textContent = `${video.channel} · Video ${idx + 1} of ${this._videos.length}`;
    if (prevBtn) prevBtn.disabled = idx <= 0;
    if (nextBtn) nextBtn.disabled = idx >= this._videos.length - 1;
    if (autoBtn) {
      const auto = this.hasAttribute('autoplay');
      autoBtn.setAttribute('aria-pressed', auto ? 'true' : 'false');
      autoBtn.textContent = auto ? 'Auto-next: On' : 'Auto-next: Off';
    }

    this.updateActiveTimeReadout();

    if (!frameWrap) return;
    frameWrap.innerHTML = '';

    const params = new URLSearchParams({
      enablejsapi: '1',
      autoplay: '1',
      rel: '0',
      modestbranding: '1',
      playsinline: '1',
    });
    if (this.activeStartSeconds > 0) {
      params.set('start', String(Math.floor(this.activeStartSeconds)));
    }
    if (typeof window !== 'undefined' && window.location.origin.startsWith('http')) {
      params.set('origin', window.location.origin);
    }

    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(video.id)}?${params.toString()}`;
    iframe.title = video.title;
    iframe.allow =
      'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    frameWrap.appendChild(iframe);
    this.activeIframe = iframe;

    const sendListeningHandshake = () => {
      try {
        iframe.contentWindow?.postMessage(
          JSON.stringify({ event: 'listening', id: video.id, channel: 'widget' }),
          '*'
        );
      } catch {
        // Ignore
      }
    };
    iframe.addEventListener('load', sendListeningHandshake);

    void loadYouTubeIframeAPI().then((YT) => {
      if (!this.playerOpen || this.activeVideoId !== video.id || !this.activeIframe) return;
      if (YT && typeof YT.Player === 'function') {
        try {
          this.ytPlayer = new YT.Player(iframe, {
            events: {
              onReady: (ev) => {
                if (this.activeStartSeconds > 0) {
                  try {
                    ev.target.seekTo?.(this.activeStartSeconds, true);
                  } catch {
                    // Ignore
                  }
                }
              },
              onStateChange: (ev) => {
                const state = ev.data;
                const ct = ev.target.getCurrentTime?.() ?? 0;
                const dur = ev.target.getDuration?.() ?? 0;
                if (ct > 0 && this.activeVideoId) {
                  this.recordProgress(this.activeVideoId, ct, dur);
                }
                if (state === 0 && this.hasAttribute('autoplay')) {
                  this.playAdjacent(1);
                }
              },
            },
          });
        } catch {
          // PostMessage fallback handles tracking
        }
      }
    });

    this.progressTimer = window.setInterval(() => {
      if (!this.playerOpen || !this.activeVideoId || !this.ytPlayer) return;
      try {
        const state = this.ytPlayer.getPlayerState?.();
        if (state === 1) {
          const ct = this.ytPlayer.getCurrentTime?.();
          const dur = this.ytPlayer.getDuration?.();
          if (typeof ct === 'number' && ct > 0) {
            this.recordProgress(this.activeVideoId, ct, dur);
          }
        }
      } catch {
        // Ignore
      }
    }, 1500);
  }

  private updateActiveTimeReadout() {
    const hostContainer =
      this.playerMode === 'inline'
        ? (this.shadow.querySelector('.ytps-inline-player') as HTMLElement | null)
        : (this.shadow.querySelector('.ytps-modal') as HTMLElement | null);
    if (!hostContainer) return;
    const readout = hostContainer.querySelector('.ytps-time-readout');
    if (readout) {
      const durText =
        this.currentPlaybackDuration > 0 ? formatSeconds(this.currentPlaybackDuration) : '--:--';
      readout.textContent = `${formatSeconds(this.currentPlaybackTime)} / ${durText}`;
    }
  }

  private buildPlayerShellHtml(extraClass: string): string {
    return `
      <div class="${extraClass}" role="region" aria-label="Video player">
        <div class="ytps-player-bar">
          <div class="ytps-player-meta">
            <h3 class="ytps-player-title"></h3>
            <div class="ytps-player-sub"></div>
          </div>
          <button type="button" class="ytps-close-btn" aria-label="Close video player" title="Close (Esc)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>
        <div class="ytps-video-frame-wrap"></div>
        <div class="ytps-player-footer">
          <div class="ytps-player-controls">
            <button type="button" class="ytps-ctrl-btn ytps-prev-vid">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              Previous
            </button>
            <button type="button" class="ytps-ctrl-btn ytps-next-vid">
              Next
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
            </button>
            <button type="button" class="ytps-ctrl-btn ytps-restart-vid">Restart 0:00</button>
          </div>
          <div class="ytps-player-controls">
            <span class="ytps-time-readout">0:00 / --:--</span>
            <button type="button" class="ytps-ctrl-btn ytps-auto-btn" aria-pressed="false">Auto-next: Off</button>
          </div>
        </div>
      </div>
    `;
  }

  private render() {
    const progress = this.getProgress();
    const hasAnyProgress = Object.keys(progress.videos).length > 0;
    const lastEntry = progress.lastVideoId ? progress.videos[progress.lastVideoId] : undefined;
    const resumeBtnLabel =
      lastEntry && !lastEntry.completed && lastEntry.currentTime >= 3
        ? `Resume (${formatSeconds(lastEntry.currentTime)})`
        : 'Play all';

    const descHtml = this.effectiveDescription
      ? `<p class="ytps-description">${escapeHtml(this.effectiveDescription)}</p>`
      : '';

    let stageContent = '';
    if (this._loading) {
      stageContent = `<div class="ytps-state-box">Loading YouTube playlist…</div>`;
    } else if (this._error) {
      stageContent = `<div class="ytps-state-box">${escapeHtml(this._error)}</div>`;
    } else if (this._videos.length === 0) {
      stageContent = `<div class="ytps-state-box">No videos in this playlist yet.</div>`;
    } else {
      const cardsHtml = this._videos
        .map((v) => {
          const entry = progress.videos[v.id];
          const durSec = entry?.duration || v.durationSeconds || parseDurationToSeconds(v.duration);
          const pct =
            entry && durSec > 0
              ? Math.min(100, Math.max(2, Math.round((entry.currentTime / durSec) * 100)))
              : 0;
          const hasProg = Boolean(entry && (entry.currentTime >= 3 || entry.completed));
          const isCompleted = Boolean(entry?.completed);

          const metaParts = [v.views, v.published].filter(Boolean).join(' · ');
          const resumeText = isCompleted
            ? 'Watched'
            : entry && entry.currentTime >= 3
              ? `Resume ${formatSeconds(entry.currentTime)}`
              : '';

          return `
            <article class="ytps-card ${hasProg ? 'has-progress' : ''} ${isCompleted ? 'is-completed' : ''}" data-video-id="${escapeHtml(v.id)}">
              <button type="button" class="ytps-thumb-btn" data-action="play" data-video-id="${escapeHtml(v.id)}" aria-label="Play ${escapeHtml(v.title)}">
                <div class="ytps-skeleton" aria-hidden="true"></div>
                <img
                  class="ytps-thumb-img"
                  data-src="${escapeHtml(v.thumbnail)}"
                  alt="${escapeHtml(v.title)}"
                  loading="lazy"
                  decoding="async"
                  referrerpolicy="no-referrer"
                />
                <div class="ytps-thumb-fallback" aria-hidden="true">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                  <span>${escapeHtml(v.title)}</span>
                </div>
                <div class="ytps-thumb-hover" aria-hidden="true">
                  <div class="ytps-hover-circle">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                  </div>
                </div>
                <span class="ytps-duration">${escapeHtml(v.duration || '0:00')}</span>
                <div class="ytps-progress-track" aria-hidden="true">
                  <div class="ytps-progress-fill" style="width: ${isCompleted ? 100 : pct}%"></div>
                </div>
              </button>
              <div class="ytps-card-body">
                <div class="ytps-card-info">
                  <button type="button" class="ytps-card-title-btn" data-action="play" data-video-id="${escapeHtml(v.id)}">${escapeHtml(v.title)}</button>
                  <div class="ytps-meta-line">${escapeHtml(v.channel)}</div>
                  ${metaParts ? `<div class="ytps-meta-line">${escapeHtml(metaParts)}</div>` : ''}
                  <div class="ytps-resume-line" ${resumeText ? '' : 'hidden'}>${escapeHtml(resumeText)}</div>
                </div>
                <div class="ytps-more-wrap">
                  <button type="button" class="ytps-more-btn" data-action="menu" data-video-id="${escapeHtml(v.id)}" aria-label="More options for ${escapeHtml(v.title)}" aria-expanded="false" aria-haspopup="menu">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>
                  </button>
                  <div class="ytps-popover" role="menu" data-menu-for="${escapeHtml(v.id)}">
                    <button type="button" class="ytps-menu-item" role="menuitem" data-menu-action="play" data-video-id="${escapeHtml(v.id)}">
                      ${hasProg && !isCompleted ? `Resume from ${formatSeconds(entry!.currentTime)}` : 'Play video'}
                    </button>
                    <button type="button" class="ytps-menu-item" role="menuitem" data-menu-action="restart" data-video-id="${escapeHtml(v.id)}">Play from beginning</button>
                    <button type="button" class="ytps-menu-item" role="menuitem" data-menu-action="watched" data-video-id="${escapeHtml(v.id)}">Mark as watched</button>
                    <button type="button" class="ytps-menu-item ytps-menu-clear" role="menuitem" data-menu-action="clear" data-video-id="${escapeHtml(v.id)}" ${hasProg ? '' : 'hidden'}>Clear saved progress</button>
                    <button type="button" class="ytps-menu-item" role="menuitem" data-menu-action="copy" data-video-id="${escapeHtml(v.id)}">Copy YouTube link</button>
                  </div>
                </div>
              </div>
            </article>
          `;
        })
        .join('');

      stageContent = `
        <div class="ytps-stage">
          <button type="button" class="ytps-nav-btn prev" aria-label="Scroll playlist left" disabled>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <div class="ytps-track" tabindex="0" role="region" aria-label="Playlist videos horizontal slider">
            ${cardsHtml}
          </div>
          <button type="button" class="ytps-nav-btn next" aria-label="Scroll playlist right">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
          </button>
        </div>
        <div class="ytps-scroll-track" aria-hidden="true">
          <div class="ytps-scroll-thumb"></div>
        </div>
      `;
    }

    this.shadow.innerHTML = `
      <style>${STYLES}</style>
      <div class="ytps-root">
        ${this.buildPlayerShellHtml('ytps-inline-player')}
        <header class="ytps-header">
          <div class="ytps-header-top">
            <div class="ytps-title-row">
              <h2 class="ytps-title">${escapeHtml(this.effectiveTitle)}</h2>
              ${
                this._videos.length > 0
                  ? `<button type="button" class="ytps-play-all" data-action="play-all">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
                      <span class="ytps-play-all-label">${escapeHtml(resumeBtnLabel)}</span>
                    </button>`
                  : ''
              }
            </div>
            <div class="ytps-header-meta">
              <span>${this._videos.length} videos</span>
              <button type="button" class="ytps-reset-all" ${hasAnyProgress ? '' : 'hidden'}>Reset progress</button>
            </div>
          </div>
          ${descHtml}
        </header>
        ${stageContent}
        ${this.buildPlayerShellHtml('ytps-modal').replace('role="region"', 'role="dialog" aria-modal="true"')}
      </div>
    `;

    this.bindEvents();
    this.setupLazyLoading();
    this.updateNavButtons();
  }

  private bindEvents() {
    this.renderAbort?.abort();
    this.renderAbort = new AbortController();
    const { signal } = this.renderAbort;

    const playAllBtn = this.shadow.querySelector('.ytps-play-all');
    playAllBtn?.addEventListener('click', () => this.playVideo(undefined, false), { signal });

    const resetAllBtn = this.shadow.querySelector('.ytps-reset-all');
    resetAllBtn?.addEventListener('click', () => this.clearProgress(), { signal });

    const prevBtn = this.shadow.querySelector('.ytps-nav-btn.prev');
    const nextBtn = this.shadow.querySelector('.ytps-nav-btn.next');
    prevBtn?.addEventListener('click', () => this.prev(), { signal });
    nextBtn?.addEventListener('click', () => this.next(), { signal });

    const track = this.shadow.querySelector('.ytps-track') as HTMLElement | null;
    if (track) {
      track.addEventListener('scroll', () => this.updateNavButtons(), { passive: true, signal });
      track.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          this.next();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          this.prev();
        }
      }, { signal });

      // Smooth pointer swipe / drag support for mouse/pen (touch uses native inertial scrolling)
      track.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch' || e.button !== 0) return;
        if ((e.target as HTMLElement)?.closest('.ytps-more-wrap')) return;
        if (this.momentumRaf !== null) {
          cancelAnimationFrame(this.momentumRaf);
          this.momentumRaf = null;
        }
        this.isPointerDown = true;
        this.hasDragged = false;
        this.dragStartX = e.clientX;
        this.lastDragX = e.clientX;
        this.lastDragTime = performance.now();
        this.dragVelocity = 0;
        this.dragStartScrollLeft = track.scrollLeft;
      }, { signal });

      window.addEventListener('pointermove', (e) => {
        if (!this.isPointerDown) return;
        const dx = e.clientX - this.dragStartX;
        if (!this.hasDragged && Math.abs(dx) > 6) {
          this.hasDragged = true;
          track.classList.add('is-dragging');
        }
        if (this.hasDragged) {
          track.scrollLeft = this.dragStartScrollLeft - dx;
          const now = performance.now();
          const dt = Math.max(1, now - this.lastDragTime);
          this.dragVelocity = (e.clientX - this.lastDragX) / dt;
          this.lastDragX = e.clientX;
          this.lastDragTime = now;
        }
      }, { signal });

      const endDrag = () => {
        if (!this.isPointerDown) return;
        this.isPointerDown = false;
        track.classList.remove('is-dragging');
        if (this.hasDragged) {
          this.suppressNextClick = true;
          window.setTimeout(() => {
            this.suppressNextClick = false;
          }, 80);
          let v = -this.dragVelocity * 18;
          const glide = () => {
            if (Math.abs(v) < 0.6) {
              this.momentumRaf = null;
              return;
            }
            track.scrollLeft += v;
            v *= 0.92;
            this.momentumRaf = requestAnimationFrame(glide);
          };
          if (Math.abs(v) > 1.5) {
            this.momentumRaf = requestAnimationFrame(glide);
          }
        }
      };

      window.addEventListener('pointerup', endDrag, { signal });
      window.addEventListener('pointercancel', endDrag, { signal });

      this.ro?.disconnect();
      if ('ResizeObserver' in window) {
        this.ro = new ResizeObserver(() => this.updateNavButtons());
        this.ro.observe(track);
      }
    }

    // Card play & menu triggers
    this.shadow.querySelectorAll('[data-action="play"]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        if (this.suppressNextClick) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        const vid = (btn as HTMLElement).dataset.videoId;
        if (vid) this.playVideo(vid, false);
      });
    });

    this.shadow.querySelectorAll('[data-action="menu"]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const vid = (btn as HTMLElement).dataset.videoId || null;
        this.openMenuId = this.openMenuId === vid ? null : vid;
        this.syncMenus();
      });
    });

    this.shadow.querySelectorAll('[data-menu-action]').forEach((item) => {
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        const el = item as HTMLElement;
        const action = el.dataset.menuAction;
        const vid = el.dataset.videoId;
        this.openMenuId = null;
        this.syncMenus();
        if (!vid) return;

        if (action === 'play') this.playVideo(vid, false);
        else if (action === 'restart') this.playVideo(vid, true);
        else if (action === 'watched') this.markAsWatched(vid);
        else if (action === 'clear') this.clearProgress(vid);
        else if (action === 'copy') {
          const url = `https://www.youtube.com/watch?v=${encodeURIComponent(vid)}`;
          void navigator.clipboard?.writeText(url);
        }
      });
    });

    // Bind both modal & inline player controls
    this.shadow.querySelectorAll('.ytps-modal, .ytps-inline-player').forEach((container) => {
      container.querySelector('.ytps-close-btn')?.addEventListener('click', () => this.closePlayer());
      container.querySelector('.ytps-prev-vid')?.addEventListener('click', () => this.playAdjacent(-1));
      container.querySelector('.ytps-next-vid')?.addEventListener('click', () => this.playAdjacent(1));
      container.querySelector('.ytps-restart-vid')?.addEventListener('click', () => {
        if (this.activeVideoId) this.playVideo(this.activeVideoId, true);
      });
      container.querySelector('.ytps-auto-btn')?.addEventListener('click', () => {
        if (this.hasAttribute('autoplay')) {
          this.removeAttribute('autoplay');
        } else {
          this.setAttribute('autoplay', '');
        }
        const auto = this.hasAttribute('autoplay');
        this.shadow.querySelectorAll('.ytps-auto-btn').forEach((b) => {
          b.setAttribute('aria-pressed', auto ? 'true' : 'false');
          b.textContent = auto ? 'Auto-next: On' : 'Auto-next: Off';
        });
      });
    });

    const modalBackdrop = this.shadow.querySelector('.ytps-modal');
    modalBackdrop?.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) this.closePlayer();
    });
  }

  private setupLazyLoading() {
    this.io?.disconnect();
    const track = this.shadow.querySelector('.ytps-track') as HTMLElement | null;
    const imgs = Array.from(this.shadow.querySelectorAll('.ytps-thumb-img')) as HTMLImageElement[];

    const hydrateImg = (img: HTMLImageElement) => {
      const src = img.dataset.src;
      if (!src || img.dataset.loaded === '1') return;
      img.dataset.loaded = '1';
      const thumbBtn = img.closest('.ytps-thumb-btn');
      img.onload = () => {
        thumbBtn?.classList.add('is-loaded');
      };
      img.onerror = () => {
        thumbBtn?.classList.add('is-fallback');
      };
      img.src = src;
      if (img.complete && img.naturalWidth > 0) {
        thumbBtn?.classList.add('is-loaded');
      }
    };

    if (!('IntersectionObserver' in window) || !track) {
      imgs.forEach(hydrateImg);
      return;
    }

    this.io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            hydrateImg(entry.target as HTMLImageElement);
            this.io?.unobserve(entry.target);
          }
        }
      },
      { root: track, rootMargin: '0px 360px 0px 360px', threshold: 0.01 }
    );

    imgs.forEach((img) => this.io?.observe(img));
  }

  private updateNavButtons() {
    const track = this.shadow.querySelector('.ytps-track') as HTMLElement | null;
    const prevBtn = this.shadow.querySelector('.ytps-nav-btn.prev') as HTMLButtonElement | null;
    const nextBtn = this.shadow.querySelector('.ytps-nav-btn.next') as HTMLButtonElement | null;
    const scrollThumb = this.shadow.querySelector('.ytps-scroll-thumb') as HTMLElement | null;
    if (!track) return;

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const atStart = track.scrollLeft <= 4;
    const atEnd = maxScroll <= 4 || track.scrollLeft >= maxScroll - 4;

    if (prevBtn) prevBtn.disabled = atStart;
    if (nextBtn) nextBtn.disabled = atEnd;

    if (scrollThumb) {
      const ratio = track.scrollWidth > 0 ? Math.min(1, track.clientWidth / track.scrollWidth) : 1;
      const pctLeft = maxScroll > 0 ? track.scrollLeft / maxScroll : 0;
      const trackW = track.clientWidth;
      const thumbW = Math.max(28, trackW * ratio);
      const maxTravel = Math.max(0, trackW - thumbW);
      scrollThumb.style.width = `${thumbW}px`;
      scrollThumb.style.transform = `translateX(${pctLeft * maxTravel}px)`;
    }
  }

  private syncMenus() {
    this.shadow.querySelectorAll('.ytps-popover').forEach((pop) => {
      const id = (pop as HTMLElement).dataset.menuFor;
      pop.classList.toggle('open', Boolean(id && id === this.openMenuId));
    });
    this.shadow.querySelectorAll('[data-action="menu"]').forEach((btn) => {
      const id = (btn as HTMLElement).dataset.videoId;
      btn.setAttribute('aria-expanded', id && id === this.openMenuId ? 'true' : 'false');
    });
  }

  private refreshSingleCardProgress(videoId: string) {
    const progress = this.getProgress();
    const entry = progress.videos[videoId];
    const card = this.shadow.querySelector(`.ytps-card[data-video-id="${CSS.escape(videoId)}"]`);
    const video = this._videos.find((v) => v.id === videoId);
    if (!card || !video) return;

    const durSec = entry?.duration || video.durationSeconds || parseDurationToSeconds(video.duration);
    const pct =
      entry && durSec > 0
        ? Math.min(100, Math.max(2, Math.round((entry.currentTime / durSec) * 100)))
        : 0;
    const hasProg = Boolean(entry && (entry.currentTime >= 3 || entry.completed));
    const isCompleted = Boolean(entry?.completed);

    card.classList.toggle('has-progress', hasProg);
    card.classList.toggle('is-completed', isCompleted);

    const fill = card.querySelector('.ytps-progress-fill') as HTMLElement | null;
    if (fill) fill.style.width = `${isCompleted ? 100 : pct}%`;

    const resumeLine = card.querySelector('.ytps-resume-line') as HTMLElement | null;
    if (resumeLine) {
      if (isCompleted) {
        resumeLine.textContent = 'Watched';
        resumeLine.hidden = false;
      } else if (entry && entry.currentTime >= 3) {
        resumeLine.textContent = `Resume ${formatSeconds(entry.currentTime)}`;
        resumeLine.hidden = false;
      } else {
        resumeLine.textContent = '';
        resumeLine.hidden = true;
      }
    }

    const menuPlay = card.querySelector('[data-menu-action="play"]');
    if (menuPlay) {
      menuPlay.textContent =
        hasProg && !isCompleted ? `Resume from ${formatSeconds(entry!.currentTime)}` : 'Play video';
    }
    const menuClear = card.querySelector('.ytps-menu-clear') as HTMLElement | null;
    if (menuClear) menuClear.hidden = !hasProg;
  }

  private refreshProgressUI() {
    this._videos.forEach((v) => this.refreshSingleCardProgress(v.id));
    this.updateHeaderPlayLabel();
  }

  private updateHeaderPlayLabel() {
    const progress = this.getProgress();
    const hasAnyProgress = Object.keys(progress.videos).length > 0;
    const lastEntry = progress.lastVideoId ? progress.videos[progress.lastVideoId] : undefined;
    const labelEl = this.shadow.querySelector('.ytps-play-all-label');
    if (labelEl) {
      labelEl.textContent =
        lastEntry && !lastEntry.completed && lastEntry.currentTime >= 3
          ? `Resume (${formatSeconds(lastEntry.currentTime)})`
          : 'Play all';
    }
    const resetBtn = this.shadow.querySelector('.ytps-reset-all') as HTMLElement | null;
    if (resetBtn) resetBtn.hidden = !hasAnyProgress;
  }
}

export function registerYouTubePlaylistSlider() {
  if (typeof window !== 'undefined' && !customElements.get('yt-playlist-slider')) {
    customElements.define('yt-playlist-slider', YouTubePlaylistSlider);
  }
}

registerYouTubePlaylistSlider();
