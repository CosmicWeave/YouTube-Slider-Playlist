import type { HTMLAttributes } from 'react';
import type { YouTubePlaylistSlider } from '../webcomponent/yt-playlist-slider.ts';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'yt-playlist-slider': HTMLAttributes<YouTubePlaylistSlider> & {
        'playlist-id'?: string;
        'playlist-title'?: string;
        description?: string;
        videos?: string;
        'proxy-url'?: string;
        theme?: 'light' | 'dark' | 'auto';
        'player-mode'?: 'modal' | 'inline';
        'persist-key'?: string;
        'card-width'?: string;
        'accent-color'?: string;
        autoplay?: boolean | string;
        ref?: React.Ref<YouTubePlaylistSlider>;
      };
    }
  }
}
