export interface PlaylistVideo {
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

export interface PlaylistData {
  playlistId: string;
  title: string;
  description: string;
  author?: string;
  videos: PlaylistVideo[];
}

export interface VideoProgressEntry {
  videoId: string;
  currentTime: number;
  duration: number;
  updatedAt: number;
  completed: boolean;
}

export interface PlaylistProgressState {
  lastVideoId: string | null;
  videos: Record<string, VideoProgressEntry>;
}
