import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Loader2,
  Monitor,
  Moon,
  RotateCcw,
  Smartphone,
  Sun,
  Tablet,
} from 'lucide-react';
import { DEFAULT_PLAYLIST, PRESET_PLAYLISTS } from './data/curatedPlaylists.ts';
import type { PlaylistData } from './types/playlist.ts';
import type { YouTubePlaylistSlider } from './webcomponent/yt-playlist-slider.ts';
import './webcomponent/yt-playlist-slider.ts';

type ViewportMode = 'desktop' | 'tablet' | 'mobile';
type ThemeMode = 'light' | 'dark';
type PlayerMode = 'modal' | 'inline';
type EmbedTab = 'proxy' | 'static';

const ACCENT_PRESETS = [
  { label: 'Crimson', value: '#e11d48' },
  { label: 'Cobalt', value: '#2563eb' },
  { label: 'Amber', value: '#d97706' },
  { label: 'Emerald', value: '#059669' },
  { label: 'Slate', value: '#18181b' },
];

export default function App() {
  const sliderRef = useRef<YouTubePlaylistSlider | null>(null);

  const [playlist, setPlaylist] = useState<PlaylistData>(DEFAULT_PLAYLIST);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(DEFAULT_PLAYLIST.playlistId);
  const [playlistInput, setPlaylistInput] = useState<string>('');
  const [loadingPlaylist, setLoadingPlaylist] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string>('');

  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [playerMode, setPlayerMode] = useState<PlayerMode>('modal');
  const [autoNext, setAutoNext] = useState<boolean>(true);
  const [accentColor, setAccentColor] = useState<string>('#e11d48');

  const [embedTab, setEmbedTab] = useState<EmbedTab>('proxy');
  const [copiedKey, setCopiedKey] = useState<string>('');
  const [lastSavedSummary, setLastSavedSummary] = useState<string>('');

  // Sync page theme smoothly with component theme preview
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Sync playlist data & event listeners onto the <yt-playlist-slider> element
  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;
    el.playlist = playlist;
  }, [playlist]);

  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;

    const refreshSummary = () => {
      const prog = el.getProgress();
      const entries = Object.values(prog.videos);
      if (entries.length === 0) {
        setLastSavedSummary('');
        return;
      }
      const latest = entries.sort((a, b) => b.updatedAt - a.updatedAt)[0];
      const match = playlist.videos.find((v) => v.id === latest.videoId);
      const mins = Math.floor(latest.currentTime / 60);
      const secs = Math.floor(latest.currentTime % 60);
      const timeFmt = `${mins}:${String(secs).padStart(2, '0')}`;
      setLastSavedSummary(
        latest.completed
          ? `Completed "${match?.title ?? latest.videoId}"`
          : `Saved at ${timeFmt} in "${match?.title ?? latest.videoId}"`
      );
    };

    refreshSummary();
    el.addEventListener('progress-update', refreshSummary);
    return () => {
      el.removeEventListener('progress-update', refreshSummary);
    };
  }, [playlist]);

  async function handleLoadPlaylist(rawIdOrUrl: string) {
    const trimmed = rawIdOrUrl.trim();
    if (!trimmed) return;

    if (trimmed === DEFAULT_PLAYLIST.playlistId) {
      setSelectedPresetId(DEFAULT_PLAYLIST.playlistId);
      setPlaylist(DEFAULT_PLAYLIST);
      setLoadError('');
      return;
    }

    setLoadingPlaylist(true);
    setLoadError('');
    try {
      const res = await fetch(`/api/youtube/playlist?list=${encodeURIComponent(trimmed)}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not load playlist.');
      }
      setPlaylist(data as PlaylistData);
      setSelectedPresetId((data as PlaylistData).playlistId);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to fetch playlist.');
    } finally {
      setLoadingPlaylist(false);
    }
  }

  const originUrl = typeof window !== 'undefined' ? window.location.origin : 'https://your-host.example';

  const embedCode = useMemo(() => {
    const attrs = [
      playlist.playlistId !== DEFAULT_PLAYLIST.playlistId
        ? `playlist-id="${playlist.playlistId}"`
        : `playlist-title="${playlist.title}"`,
      playlist.playlistId !== DEFAULT_PLAYLIST.playlistId
        ? `proxy-url="${originUrl}/api/youtube/playlist"`
        : '',
      `theme="${theme}"`,
      `player-mode="${playerMode}"`,
      accentColor !== '#e11d48' ? `accent-color="${accentColor}"` : '',
      autoNext ? 'autoplay' : '',
    ]
      .filter(Boolean)
      .join('\n  ');

    if (embedTab === 'proxy') {
      return `<script type="module" src="${originUrl}/yt-playlist-slider.js"></script>

<yt-playlist-slider
  ${attrs}
></yt-playlist-slider>`;
    }

    const compactVideos = playlist.videos.slice(0, 6).map((v) => ({
      id: v.id,
      title: v.title,
      channel: v.channel,
      duration: v.duration,
      views: v.views,
      published: v.published,
      thumbnail: v.thumbnail,
    }));

    return `<script type="module" src="${originUrl}/yt-playlist-slider.js"></script>

<yt-playlist-slider
  playlist-title="${playlist.title}"
  description="${playlist.description}"
  theme="${theme}"
  player-mode="${playerMode}"${accentColor !== '#e11d48' ? `\n  accent-color="${accentColor}"` : ''}${autoNext ? '\n  autoplay' : ''}
>
  <script type="application/json">
${JSON.stringify(compactVideos, null, 2)}
  </script>
</yt-playlist-slider>`;
  }, [accentColor, autoNext, embedTab, originUrl, playerMode, playlist, theme]);

  async function copyText(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(''), 2000);
    } catch {
      // Clipboard blocked
    }
  }

  const previewMaxWidthClass =
    viewport === 'mobile'
      ? 'max-w-[390px]'
      : viewport === 'tablet'
        ? 'max-w-[768px]'
        : 'max-w-full';

  return (
    <div className="min-h-screen bg-white dark:bg-[#0d0e12] text-neutral-900 dark:text-neutral-100 transition-colors">
      {/* 3-Zone Top Bar */}
      <header className="border-b border-neutral-200/80 dark:border-neutral-800/80 bg-white/90 dark:bg-[#0d0e12]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#preview"
            className="font-display text-lg font-bold tracking-tight text-neutral-900 dark:text-white whitespace-nowrap shrink-0"
          >
            Playlist Slider
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-neutral-600 dark:text-neutral-400">
            <a
              href="#preview"
              className="hover:text-neutral-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Preview
            </a>
            <a
              href="#playlist"
              className="hover:text-neutral-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Load Playlist
            </a>
            <a
              href="#embed"
              className="hover:text-neutral-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Embed
            </a>
            <a
              href="#attributes"
              className="hover:text-neutral-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              API
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => void copyText('header', embedCode)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedKey === 'header' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'header' ? 'Copied' : 'Copy Embed'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-14">
        {/* Live Interactive Web Component Showcase */}
        <section id="preview" className="space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-white text-balance">
                Embeddable YouTube playlist carousel
              </h1>
              <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400">
                Swipe horizontally, lazy-load thumbnails, and resume playback from the exact second you left off.
              </p>
            </div>

            {/* Clean interactive toolbar */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Viewport simulator */}
              <div
                className="inline-flex items-center p-1 rounded-lg bg-neutral-100 dark:bg-neutral-800/80"
                role="group"
                aria-label="Viewport preview size"
              >
                <button
                  type="button"
                  onClick={() => setViewport('desktop')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    viewport === 'desktop'
                      ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setViewport('tablet')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    viewport === 'tablet'
                      ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  <Tablet className="w-3.5 h-3.5" />
                  Tablet
                </button>
                <button
                  type="button"
                  onClick={() => setViewport('mobile')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    viewport === 'mobile'
                      ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  Mobile
                </button>
              </div>

              {/* Player Mode */}
              <div
                className="inline-flex items-center p-1 rounded-lg bg-neutral-100 dark:bg-neutral-800/80"
                role="group"
                aria-label="Player mode"
              >
                <button
                  type="button"
                  onClick={() => setPlayerMode('modal')}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    playerMode === 'modal'
                      ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  Modal
                </button>
                <button
                  type="button"
                  onClick={() => setPlayerMode('inline')}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    playerMode === 'inline'
                      ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  Inline
                </button>
              </div>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 h-[34px] text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap cursor-pointer"
                aria-label="Toggle light and dark theme"
              >
                {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                {theme === 'light' ? 'Dark' : 'Light'}
              </button>
            </div>
          </div>

          {/* Live Web Component Stage */}
          <div
            className={`mx-auto transition-[max-width] duration-300 ease-out ${previewMaxWidthClass} ${
              viewport !== 'desktop'
                ? 'border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#0f1116] shadow-sm'
                : 'py-2'
            }`}
          >
            <yt-playlist-slider
              ref={sliderRef}
              theme={theme}
              player-mode={playerMode}
              persist-key={playlist.playlistId}
              accent-color={accentColor}
              autoplay={autoNext ? '' : undefined}
            />
          </div>

          {/* Subtle playback persistence readout & accent customization */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-neutral-100 dark:border-neutral-800/80 text-xs text-neutral-500 dark:text-neutral-400">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>
                {lastSavedSummary
                  ? `Resume state: ${lastSavedSummary}`
                  : 'Play any video to save your exact timestamp locally across reloads.'}
              </span>
              {lastSavedSummary && (
                <button
                  type="button"
                  onClick={() => {
                    sliderRef.current?.clearProgress();
                    setLastSavedSummary('');
                  }}
                  className="inline-flex items-center gap-1 font-medium text-neutral-700 dark:text-neutral-300 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Clear saved times
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setAutoNext((v) => !v)}
                className="font-medium text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white cursor-pointer whitespace-nowrap"
              >
                Auto-advance: {autoNext ? 'On' : 'Off'}
              </button>
              <span aria-hidden="true">·</span>
              <div className="flex items-center gap-1.5" role="group" aria-label="Accent color">
                <span>Accent:</span>
                {ACCENT_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setAccentColor(preset.value)}
                    title={preset.label}
                    aria-label={`Set accent color to ${preset.label}`}
                    className={`w-4 h-4 rounded-full transition-transform cursor-pointer ${
                      accentColor === preset.value
                        ? 'ring-2 ring-offset-2 ring-neutral-900 dark:ring-white dark:ring-offset-[#0d0e12] scale-110'
                        : 'hover:scale-110'
                    }`}
                    style={{ backgroundColor: preset.value }}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Load Any Real YouTube Playlist */}
        <section id="playlist" className="pt-4 border-t border-neutral-200/80 dark:border-neutral-800/80 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold tracking-tight text-neutral-950 dark:text-white">
                Load any YouTube playlist
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                Paste a public YouTube playlist URL or ID, or switch between curated examples.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleLoadPlaylist(playlistInput);
              }}
              className="flex flex-col sm:flex-row gap-2 w-full md:w-auto md:min-w-[440px]"
            >
              <input
                type="text"
                value={playlistInput}
                onChange={(e) => setPlaylistInput(e.target.value)}
                placeholder="https://www.youtube.com/playlist?list=PL..."
                aria-label="YouTube playlist URL or ID"
                className="flex-1 h-10 px-3.5 text-sm rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-rose-500/40 focus:border-rose-500"
              />
              <button
                type="submit"
                disabled={loadingPlaylist || !playlistInput.trim()}
                className="h-10 px-4 text-sm font-semibold rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-950 hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:opacity-50 inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
              >
                {loadingPlaylist && <Loader2 className="w-4 h-4 animate-spin" />}
                Load Playlist
              </button>
            </form>
          </div>

          {loadError && (
            <div
              role="alert"
              className="px-4 py-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-sm text-rose-700 dark:text-rose-300"
            >
              {loadError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PRESET_PLAYLISTS.map((preset) => {
              const active = selectedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  disabled={loadingPlaylist}
                  onClick={() => void handleLoadPlaylist(preset.id)}
                  className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'border-neutral-900 dark:border-white bg-neutral-50 dark:bg-neutral-900'
                      : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 bg-white dark:bg-[#0d0e12]'
                  }`}
                >
                  <div className="font-display text-sm font-semibold text-neutral-950 dark:text-white">
                    {preset.label}
                  </div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                    {preset.subtitle}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Embed Code & Standalone Bundle */}
        <section id="embed" className="pt-4 border-t border-neutral-200/80 dark:border-neutral-800/80 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold tracking-tight text-neutral-950 dark:text-white">
                Embed on any website
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                Zero external dependencies. Shadow DOM isolates styles cleanly from your host stylesheet.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center p-1 rounded-lg bg-neutral-100 dark:bg-neutral-800/80">
                <button
                  type="button"
                  onClick={() => setEmbedTab('proxy')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    embedTab === 'proxy'
                      ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  Live Playlist ID
                </button>
                <button
                  type="button"
                  onClick={() => setEmbedTab('static')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    embedTab === 'static'
                      ? 'bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  Static JSON
                </button>
              </div>

              <a
                href="/yt-playlist-slider.js"
                download="yt-playlist-slider.js"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Download JS
              </a>
            </div>
          </div>

          <div className="relative rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-950 text-neutral-100 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-neutral-800 text-xs text-neutral-400">
              <span>HTML Web Component Snippet</span>
              <button
                type="button"
                onClick={() => void copyText('snippet', embedCode)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-neutral-800 hover:bg-neutral-700 text-neutral-100 font-medium transition-colors cursor-pointer"
              >
                {copiedKey === 'snippet' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey === 'snippet' ? 'Copied' : 'Copy snippet'}
              </button>
            </div>
            <pre className="p-4 text-xs sm:text-[13px] leading-relaxed overflow-x-auto font-mono">
              <code>{embedCode}</code>
            </pre>
          </div>
        </section>

        {/* Attributes & Events API Reference */}
        <section id="attributes" className="pt-4 border-t border-neutral-200/80 dark:border-neutral-800/80 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold tracking-tight text-neutral-950 dark:text-white">
              Component attributes & events
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Configure declaratively in HTML or drive via JavaScript properties, methods, and DOM events.
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-neutral-200 dark:border-neutral-800">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                  <th className="py-3 px-4">Attribute / Event</th>
                  <th className="py-3 px-4">Default</th>
                  <th className="py-3 px-4">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200/80 dark:divide-neutral-800/80 text-neutral-700 dark:text-neutral-300">
                <tr>
                  <td className="py-3 px-4 font-mono text-xs text-neutral-950 dark:text-white whitespace-nowrap">
                    playlist-id
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-neutral-500">—</td>
                  <td className="py-3 px-4">Public YouTube playlist ID to fetch and display automatically.</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs text-neutral-950 dark:text-white whitespace-nowrap">
                    theme
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-neutral-500">light</td>
                  <td className="py-3 px-4">Supports light, dark, or auto (follows host OS preference).</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs text-neutral-950 dark:text-white whitespace-nowrap">
                    player-mode
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-neutral-500">modal</td>
                  <td className="py-3 px-4">Opens video in a theater lightbox overlay or inline above the slider.</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs text-neutral-950 dark:text-white whitespace-nowrap">
                    persist-key
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-neutral-500">playlist-id</td>
                  <td className="py-3 px-4">Namespace key in localStorage for saving per-video resume timestamps.</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs text-neutral-950 dark:text-white whitespace-nowrap">
                    accent-color
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-neutral-500">#e11d48</td>
                  <td className="py-3 px-4">Customizes playback progress bars, focus outlines, and resume indicators.</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs text-neutral-950 dark:text-white whitespace-nowrap">
                    autoplay
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-neutral-500">false</td>
                  <td className="py-3 px-4">Automatically advances to the next video when the active video finishes.</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-xs text-neutral-950 dark:text-white whitespace-nowrap">
                    video-select / progress-update
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-neutral-500">CustomEvent</td>
                  <td className="py-3 px-4">Composed DOM events emitted on selection and real-time playback updates.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
