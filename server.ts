import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

interface ParsedVideo {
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

function parseDurationToSeconds(text: string): number | undefined {
  if (!text) return undefined;
  const parts = text.trim().split(':').map(Number);
  if (parts.some((n) => Number.isNaN(n))) return undefined;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return undefined;
}

function extractPlaylistId(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^[A-Za-z0-9_-]{8,128}$/.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    const listParam = parsed.searchParams.get('list');
    if (listParam && /^[A-Za-z0-9_-]{8,128}$/.test(listParam)) {
      return listParam;
    }
  } catch {
    // Not a full URL; fall through
  }
  return null;
}

function extractText(node: unknown): string {
  if (!node || typeof node !== 'object') return '';
  const obj = node as Record<string, unknown>;
  if (typeof obj.simpleText === 'string') return obj.simpleText;
  if (typeof obj.content === 'string') return obj.content;
  if (Array.isArray(obj.runs)) {
    return obj.runs
      .map((r) => (r && typeof r === 'object' ? String((r as Record<string, unknown>).text ?? '') : ''))
      .join('');
  }
  return '';
}

function parseYtInitialData(html: string): Record<string, unknown> | null {
  const marker = 'var ytInitialData = ';
  const idx = html.indexOf(marker);
  if (idx === -1) return null;
  const sub = html.slice(idx + marker.length);
  const end = sub.indexOf(';</script>');
  if (end === -1) return null;
  try {
    return JSON.parse(sub.slice(0, end)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function collectLockupsAndRenderers(root: unknown): {
  lockups: Array<Record<string, unknown>>;
  legacy: Array<Record<string, unknown>>;
} {
  const lockups: Array<Record<string, unknown>> = [];
  const legacy: Array<Record<string, unknown>> = [];
  const stack: unknown[] = [root];

  while (stack.length > 0) {
    const curr = stack.pop();
    if (!curr || typeof curr !== 'object') continue;
    if (Array.isArray(curr)) {
      for (let i = curr.length - 1; i >= 0; i--) {
        stack.push(curr[i]);
      }
      continue;
    }
    const obj = curr as Record<string, unknown>;
    if (obj.lockupViewModel && typeof obj.lockupViewModel === 'object') {
      lockups.push(obj.lockupViewModel as Record<string, unknown>);
    }
    if (obj.playlistVideoRenderer && typeof obj.playlistVideoRenderer === 'object') {
      legacy.push(obj.playlistVideoRenderer as Record<string, unknown>);
    }
    for (const value of Object.values(obj)) {
      if (value && typeof value === 'object') {
        stack.push(value);
      }
    }
  }

  return { lockups, legacy };
}

function parseLockup(l: Record<string, unknown>): ParsedVideo | null {
  const id = typeof l.contentId === 'string' ? l.contentId : '';
  if (!id || !/^[A-Za-z0-9_-]{6,20}$/.test(id)) return null;

  const meta = l.metadata as Record<string, unknown> | undefined;
  const lmv = meta?.lockupMetadataViewModel as Record<string, unknown> | undefined;
  const title = extractText(lmv?.title) || 'Untitled video';

  const cmv = (lmv?.metadata as Record<string, unknown> | undefined)?.contentMetadataViewModel as
    | Record<string, unknown>
    | undefined;
  const rows = Array.isArray(cmv?.metadataRows) ? (cmv.metadataRows as Array<Record<string, unknown>>) : [];

  const firstRowParts = Array.isArray(rows[0]?.metadataParts)
    ? (rows[0].metadataParts as Array<Record<string, unknown>>)
    : [];
  const secondRowParts = Array.isArray(rows[1]?.metadataParts)
    ? (rows[1].metadataParts as Array<Record<string, unknown>>)
    : [];

  const channel = extractText(firstRowParts[0]?.text) || 'YouTube';
  const views = extractText(secondRowParts[0]?.text) || undefined;
  const published = extractText(secondRowParts[1]?.text) || undefined;

  const contentImage = l.contentImage as Record<string, unknown> | undefined;
  const tvm = contentImage?.thumbnailViewModel as Record<string, unknown> | undefined;
  const overlays = Array.isArray(tvm?.overlays) ? (tvm.overlays as Array<Record<string, unknown>>) : [];
  let duration = '';
  for (const ov of overlays) {
    const bottom = ov.thumbnailBottomOverlayViewModel as Record<string, unknown> | undefined;
    const badges = Array.isArray(bottom?.badges) ? (bottom.badges as Array<Record<string, unknown>>) : [];
    for (const badge of badges) {
      const tbvm = badge.thumbnailBadgeViewModel as Record<string, unknown> | undefined;
      if (typeof tbvm?.text === 'string' && tbvm.text.trim()) {
        duration = tbvm.text.trim();
        break;
      }
    }
    if (duration) break;
  }

  const sources = (tvm?.image as Record<string, unknown> | undefined)?.sources;
  const sourceList = Array.isArray(sources) ? (sources as Array<Record<string, unknown>>) : [];
  const bestThumb =
    (sourceList.length > 0 && typeof sourceList[sourceList.length - 1]?.url === 'string'
      ? String(sourceList[sourceList.length - 1].url)
      : '') || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

  return {
    id,
    title,
    channel,
    duration: duration || '0:00',
    durationSeconds: parseDurationToSeconds(duration),
    views: views ? (views.toLowerCase().includes('view') ? views : `${views} views`) : undefined,
    published,
    thumbnail: bestThumb,
  };
}

function parseLegacyRenderer(r: Record<string, unknown>): ParsedVideo | null {
  const id = typeof r.videoId === 'string' ? r.videoId : '';
  if (!id || !/^[A-Za-z0-9_-]{6,20}$/.test(id)) return null;
  const title = extractText(r.title) || 'Untitled video';
  const channel = extractText(r.shortBylineText) || 'YouTube';
  const duration = extractText(r.lengthText) || '0:00';

  const infoRuns = ((r.videoInfo as Record<string, unknown> | undefined)?.runs ?? []) as Array<
    Record<string, unknown>
  >;
  const views = typeof infoRuns[0]?.text === 'string' ? infoRuns[0].text : undefined;
  const published = typeof infoRuns[2]?.text === 'string' ? infoRuns[2].text : undefined;

  const thumbs = ((r.thumbnail as Record<string, unknown> | undefined)?.thumbnails ?? []) as Array<
    Record<string, unknown>
  >;
  const thumbnail =
    (thumbs.length > 0 && typeof thumbs[thumbs.length - 1]?.url === 'string'
      ? String(thumbs[thumbs.length - 1].url)
      : '') || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

  return {
    id,
    title,
    channel,
    duration,
    durationSeconds: parseDurationToSeconds(duration),
    views,
    published,
    thumbnail,
  };
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function parseAtomFeed(xml: string, playlistId: string) {
  const titleMatch = xml.match(/<title>([^<]*)<\/title>/);
  const authorMatch = xml.match(/<author>\s*<name>([^<]*)<\/name>/);
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  const videos: ParsedVideo[] = [];

  let match: RegExpExecArray | null;
  while ((match = entryRegex.exec(xml)) !== null) {
    const block = match[1];
    const vidId = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1]?.trim();
    if (!vidId) continue;
    const vidTitle = decodeXmlEntities(block.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim() || 'Untitled');
    const vidAuthor = decodeXmlEntities(
      block.match(/<author>\s*<name>([\s\S]*?)<\/name>/)?.[1]?.trim() || 'YouTube'
    );
    const thumb =
      block.match(/<media:thumbnail[^>]*url="([^"]+)"/)?.[1] ||
      `https://i.ytimg.com/vi/${vidId}/hqdefault.jpg`;
    const viewsCount = block.match(/<media:statistics[^>]*views="(\d+)"/)?.[1];
    const views = viewsCount ? `${Number(viewsCount).toLocaleString()} views` : undefined;

    videos.push({
      id: vidId,
      title: vidTitle,
      channel: vidAuthor,
      duration: 'Video',
      views,
      thumbnail: thumb,
    });
  }

  return {
    playlistId,
    title: decodeXmlEntities(titleMatch?.[1] || 'YouTube Playlist'),
    description: '',
    author: authorMatch ? decodeXmlEntities(authorMatch[1]) : undefined,
    videos,
  };
}

async function fetchYouTubePlaylist(playlistId: string) {
  const headers = {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    'Accept-Language': 'en-US,en;q=0.9',
    Cookie:
      'CONSENT=PENDING+999; SOCS=CAISNQgDEitib3FfaWRlbnRpdHlmcm9udGVuZHVpc2VydmVyXzIwMjMwODI5LjA3X3AxGgJlbiACGgYIgJnPpwY',
  };

  const pageResp = await fetch(`https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`, {
    headers,
    signal: AbortSignal.timeout(10000),
  });

  if (pageResp.ok) {
    const html = await pageResp.text();
    const initialData = parseYtInitialData(html);
    if (initialData) {
      const meta = (initialData.metadata as Record<string, unknown> | undefined)
        ?.playlistMetadataRenderer as Record<string, unknown> | undefined;
      const header = (initialData.header as Record<string, unknown> | undefined)
        ?.pageHeaderRenderer as Record<string, unknown> | undefined;
      const legacyHeader = (initialData.header as Record<string, unknown> | undefined)
        ?.playlistHeaderRenderer as Record<string, unknown> | undefined;

      const title =
        (typeof meta?.title === 'string' && meta.title) ||
        (typeof header?.pageTitle === 'string' && header.pageTitle) ||
        extractText(legacyHeader?.title) ||
        'YouTube Playlist';
      const description =
        (typeof meta?.description === 'string' && meta.description) ||
        extractText(legacyHeader?.descriptionText) ||
        '';
      const author = extractText(legacyHeader?.ownerText) || undefined;

      const { lockups, legacy } = collectLockupsAndRenderers(initialData.contents);
      const parsed: ParsedVideo[] = [];
      const seen = new Set<string>();

      for (const l of lockups) {
        const v = parseLockup(l);
        if (v && !seen.has(v.id)) {
          seen.add(v.id);
          parsed.push(v);
        }
      }
      for (const r of legacy) {
        const v = parseLegacyRenderer(r);
        if (v && !seen.has(v.id)) {
          seen.add(v.id);
          parsed.push(v);
        }
      }

      if (parsed.length > 0) {
        return {
          playlistId,
          title,
          description,
          author: author || parsed[0].channel,
          videos: parsed.slice(0, 50),
        };
      }
    }
  }

  // Fallback to YouTube Atom feed
  const feedResp = await fetch(
    `https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(playlistId)}`,
    { signal: AbortSignal.timeout(8000) }
  );
  if (feedResp.ok) {
    const xml = await feedResp.text();
    const feedData = parseAtomFeed(xml, playlistId);
    if (feedData.videos.length > 0) {
      return feedData;
    }
  }

  throw new Error('Playlist not found or unavailable (ensure the playlist is public or unlisted).');
}

async function startServer() {
  const app = express();

  app.use((req, res, next) => {
    if (req.path.startsWith('/api/') || req.path === '/yt-playlist-slider.js') {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/youtube/playlist', async (req, res) => {
    const rawList = typeof req.query.list === 'string' ? req.query.list : typeof req.query.id === 'string' ? req.query.id : '';
    const playlistId = extractPlaylistId(rawList);
    if (!playlistId) {
      res.status(400).json({ error: 'Please provide a valid YouTube playlist ID or URL.' });
      return;
    }

    try {
      const data = await fetchYouTubePlaylist(playlistId);
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.json(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load YouTube playlist.';
      res.status(404).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
