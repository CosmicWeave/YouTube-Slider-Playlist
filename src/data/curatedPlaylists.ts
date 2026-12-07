import type { PlaylistData } from '../types/playlist.ts';

export const DEFAULT_PLAYLIST: PlaylistData = {
  playlistId: 'mindfulness-stillness-curated',
  title: 'Inspirations in Stillness & Mindful Living',
  description:
    'Guided practices, gentle reflections, and everyday calm for clarity, presence, and restorative focus throughout your day.',
  author: 'Mindful Living Collective',
  videos: [
    {
      id: 'inpok4MKVLM',
      title: '5-Minute Morning Breathwork & Grounding Practice',
      channel: 'Goodful',
      duration: '5:53',
      durationSeconds: 353,
      views: '10,317 views',
      published: '3 months ago',
      thumbnail: '/src/assets/images/thumb_morning_breath_1796633256749.jpg',
      captions: true,
    },
    {
      id: 'ZToicYcHIOU',
      title: 'Returning to the Present Moment | Daily Calm',
      channel: 'Calm',
      duration: '10:02',
      durationSeconds: 602,
      views: '21,375 views',
      published: '4 months ago',
      thumbnail: '/src/assets/images/thumb_present_moment_1796633257031.jpg',
      captions: true,
    },
    {
      id: 'O-6f5wQXSu8',
      title: 'Letting Go of Overthinking & Mental Tension',
      channel: 'Goodful',
      duration: '9:11',
      durationSeconds: 551,
      views: '11,474 views',
      published: '5 months ago',
      thumbnail: '/src/assets/images/thumb_calm_horizon_1796633256790.jpg',
      captions: true,
    },
    {
      id: 'aIIEI33EUqI',
      title: 'Deep Inner Peace: Ambient Soundscape for Rest',
      channel: 'Yellow Brick Cinema',
      duration: '15:00',
      durationSeconds: 900,
      views: '11,829 views',
      published: '5 months ago',
      thumbnail: '/src/assets/images/thumb_inner_peace_1796633257157.jpg',
      captions: true,
    },
    {
      id: 'U9YKY7fdwyg',
      title: 'Cultivating a Quiet Mind Through Gentle Attention',
      channel: 'Goodful',
      duration: '10:15',
      durationSeconds: 615,
      views: '11,753 views',
      published: '6 months ago',
      thumbnail: '/src/assets/images/thumb_quiet_mind_1796633257248.jpg',
      captions: true,
    },
    {
      id: '1vx8iUvfyCY',
      title: 'Morning Sanctuary: Guided Detachment & Ease',
      channel: 'Michael Sealey',
      duration: '14:28',
      durationSeconds: 868,
      views: '18,420 views',
      published: '6 months ago',
      thumbnail: '/src/assets/images/thumb_gentle_rest_1796633256866.jpg',
      captions: true,
    },
    {
      id: '6p_yaNFSYao',
      title: 'Mindfulness Meditation: Ten Minutes of Clarity',
      channel: 'The Honest Guys',
      duration: '10:12',
      durationSeconds: 612,
      views: '29,140 views',
      published: '7 months ago',
      thumbnail: 'https://i.ytimg.com/vi/6p_yaNFSYao/hqdefault.jpg',
      captions: true,
    },
    {
      id: 'ssss7V1_eyA',
      title: 'Five Minute Pause for Calm Focus & Renewal',
      channel: 'Great Meditation',
      duration: '5:08',
      durationSeconds: 308,
      views: '14,910 views',
      published: '8 months ago',
      thumbnail: 'https://i.ytimg.com/vi/ssss7V1_eyA/hqdefault.jpg',
      captions: true,
    },
  ],
};

export interface PresetPlaylistOption {
  id: string;
  label: string;
  subtitle: string;
  isLiveYouTube: boolean;
}

export const PRESET_PLAYLISTS: PresetPlaylistOption[] = [
  {
    id: 'mindfulness-stillness-curated',
    label: 'Mindful Living',
    subtitle: 'Curated showcase',
    isLiveYouTube: false,
  },
  {
    id: 'PL8dPuuaLjXtNlUrzyH5r6jN9ulIgZBpdo',
    label: 'Computer Science',
    subtitle: 'CrashCourse · 40+ videos',
    isLiveYouTube: true,
  },
  {
    id: 'PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf',
    label: 'Lex Fridman Highlights',
    subtitle: 'Conversations · Live YouTube',
    isLiveYouTube: true,
  },
  {
    id: 'PLJicmE8fK0Ehrg3meytY7DT88pmCQPD0n',
    label: 'TED-Ed Originals',
    subtitle: 'Animated lessons · Live YouTube',
    isLiveYouTube: true,
  },
];
