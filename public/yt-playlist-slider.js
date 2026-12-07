function S(){return typeof window>"u"?Promise.resolve(null):window.YT&&typeof window.YT.Player=="function"?Promise.resolve(window.YT):new Promise(m=>{if(window.__ytpsApiQueue=window.__ytpsApiQueue||[],window.__ytpsApiQueue.push(()=>m(window.YT??null)),!window.__ytpsApiLoading){window.__ytpsApiLoading=!0;let h=window.onYouTubeIframeAPIReady;if(window.onYouTubeIframeAPIReady=()=>{typeof h=="function"&&h();let e=window.__ytpsApiQueue||[];window.__ytpsApiQueue=[];for(let i of e)i()},!document.querySelector('script[src*="youtube.com/iframe_api"]')){let e=document.createElement("script");e.src="https://www.youtube.com/iframe_api",e.async=!0,e.onerror=()=>{let i=window.__ytpsApiQueue||[];window.__ytpsApiQueue=[];for(let a of i)a()},document.head.appendChild(e)}}window.setTimeout(()=>{window.YT||m(null)},4500)})}function b(m){if(!Number.isFinite(m)||m<=0)return"0:00";let h=Math.floor(m),t=Math.floor(h/3600),e=Math.floor(h%3600/60),i=h%60;return t>0?`${t}:${String(e).padStart(2,"0")}:${String(i).padStart(2,"0")}`:`${e}:${String(i).padStart(2,"0")}`}function v(m){if(!m)return 0;let h=m.trim().split(":").map(Number);return h.some(t=>Number.isNaN(t))?0:h.length===2?h[0]*60+h[1]:h.length===3?h[0]*3600+h[1]*60+h[2]:0}function p(m){return m.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}var P=`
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
`,x=class extends HTMLElement{constructor(){super();this._videos=[];this._playlistTitle="";this._description="";this._playlistId="";this._loading=!1;this._error="";this.activeVideoId=null;this.activeStartSeconds=0;this.playerOpen=!1;this.ytPlayer=null;this.activeIframe=null;this.progressTimer=null;this.io=null;this.ro=null;this.openMenuId=null;this.currentPlaybackTime=0;this.currentPlaybackDuration=0;this.isPointerDown=!1;this.hasDragged=!1;this.dragStartX=0;this.dragStartScrollLeft=0;this.lastDragX=0;this.lastDragTime=0;this.dragVelocity=0;this.momentumRaf=null;this.suppressNextClick=!1;this.renderAbort=null;this.boundDocClick=()=>{this.openMenuId&&(this.openMenuId=null,this.syncMenus())};this.boundKeyDown=t=>{t.key==="Escape"&&this.playerOpen&&this.closePlayer()};this.boundMessage=t=>{if(!(!this.playerOpen||!this.activeIframe)&&t.source===this.activeIframe.contentWindow&&typeof t.data=="string")try{let e=JSON.parse(t.data);if(e.event==="infoDelivery"&&e.info&&this.activeVideoId){let i=typeof e.info.currentTime=="number"?e.info.currentTime:void 0,a=typeof e.info.duration=="number"?e.info.duration:void 0;i!==void 0&&i>=0&&this.recordProgress(this.activeVideoId,i,a),e.info.playerState===0&&this.hasAttribute("autoplay")&&this.playAdjacent(1)}}catch{}};this.boundVisibilitySave=()=>{document.visibilityState==="hidden"&&this.flushCurrentPlayerProgress()};this.boundPageHide=()=>{this.flushCurrentPlayerProgress()};this.shadow=this.attachShadow({mode:"open"})}static get observedAttributes(){return["playlist-id","playlist-title","description","videos","proxy-url","theme","player-mode","persist-key","card-width","accent-color","autoplay"]}connectedCallback(){this.readChildJsonScript(),this.applyCustomCssVars(),this.render(),document.addEventListener("click",this.boundDocClick),document.addEventListener("keydown",this.boundKeyDown),window.addEventListener("message",this.boundMessage),document.addEventListener("visibilitychange",this.boundVisibilitySave),window.addEventListener("pagehide",this.boundPageHide);let t=this.getAttribute("videos");t?this.parseVideosAttribute(t):this._videos.length===0&&this.getAttribute("playlist-id")&&this.fetchPlaylist(this.getAttribute("playlist-id")||"")}disconnectedCallback(){this.flushCurrentPlayerProgress(),this.teardownPlayer(),this.io?.disconnect(),this.ro?.disconnect(),this.renderAbort?.abort(),this.momentumRaf!==null&&cancelAnimationFrame(this.momentumRaf),document.removeEventListener("click",this.boundDocClick),document.removeEventListener("keydown",this.boundKeyDown),window.removeEventListener("message",this.boundMessage),document.removeEventListener("visibilitychange",this.boundVisibilitySave),window.removeEventListener("pagehide",this.boundPageHide)}attributeChangedCallback(t,e,i){if(e!==i){if(t==="accent-color"||t==="card-width"){this.applyCustomCssVars();return}if(t==="videos"&&i){this.parseVideosAttribute(i);return}if(t==="playlist-id"&&i&&this.isConnected){this._playlistId=i,this.getAttribute("videos")||this.fetchPlaylist(i);return}if(t==="playlist-title"){this._playlistTitle=i||"",this.render();return}if(t==="description"){this._description=i||"",this.render();return}t==="player-mode"&&this.playerOpen&&this.closePlayer()}}get autoplay(){return this.hasAttribute("autoplay")}set autoplay(t){t?this.setAttribute("autoplay",""):this.removeAttribute("autoplay")}get videos(){return this._videos}set videos(t){this._videos=Array.isArray(t)?t:[],this._error="",this._loading=!1,this.render()}set playlist(t){t&&(this._playlistId=t.playlistId||this._playlistId,t.title!==void 0&&(this._playlistTitle=t.title),t.description!==void 0&&(this._description=t.description),this._videos=Array.isArray(t.videos)?t.videos:[],this._error="",this._loading=!1,this.render(),this.dispatchEvent(new CustomEvent("playlist-ready",{bubbles:!0,composed:!0,detail:{playlistId:this.effectivePlaylistId,title:this.effectiveTitle,count:this._videos.length}})))}next(){let t=this.shadow.querySelector(".ytps-track");if(!t)return;let e=Math.max(240,Math.floor(t.clientWidth*.78));t.scrollBy({left:e,behavior:"smooth"})}prev(){let t=this.shadow.querySelector(".ytps-track");if(!t)return;let e=Math.max(240,Math.floor(t.clientWidth*.78));t.scrollBy({left:-e,behavior:"smooth"})}playVideo(t,e=!1){if(this._videos.length===0)return;let i=this.getProgress(),a=t||(i.lastVideoId&&this._videos.some(r=>r.id===i.lastVideoId)?i.lastVideoId:this._videos[0].id),n=this._videos.find(r=>r.id===a)||this._videos[0],o=i.videos[n.id],s=!e&&o&&!o.completed&&o.currentTime>=3?Math.floor(o.currentTime):0;this.activeVideoId=n.id,this.activeStartSeconds=s,this.currentPlaybackTime=s,this.currentPlaybackDuration=o?.duration||n.durationSeconds||v(n.duration)||0,this.playerOpen=!0,this.saveLastVideo(n.id),this.mountPlayer(),this.dispatchEvent(new CustomEvent("video-select",{bubbles:!0,composed:!0,detail:{video:n,startSeconds:s}}))}closePlayer(){this.flushCurrentPlayerProgress(),this.playerOpen=!1,this.teardownPlayer(),this.syncPlayerContainers(),this.refreshProgressUI(),this.dispatchEvent(new CustomEvent("player-close",{bubbles:!0,composed:!0}))}clearProgress(t){let e=this.storageKey;try{if(!t)localStorage.removeItem(e);else{let i=this.getProgress();delete i.videos[t],i.lastVideoId===t&&(i.lastVideoId=null),localStorage.setItem(e,JSON.stringify(i))}}catch{}this.refreshProgressUI(),this.updateHeaderPlayLabel()}getProgress(){try{let t=localStorage.getItem(this.storageKey);if(t){let e=JSON.parse(t);if(e&&typeof e=="object"&&e.videos)return e}}catch{}return{lastVideoId:null,videos:{}}}get effectivePlaylistId(){return this._playlistId||this.getAttribute("playlist-id")||"default"}get storageKey(){return`ytps:v1:${this.getAttribute("persist-key")||this.effectivePlaylistId}`}get effectiveTitle(){return this.getAttribute("playlist-title")||this._playlistTitle||"YouTube Playlist"}get effectiveDescription(){return this.getAttribute("description")??this._description??""}get playerMode(){return this.getAttribute("player-mode")==="inline"?"inline":"modal"}applyCustomCssVars(){let t=this.getAttribute("accent-color");t?this.style.setProperty("--ytps-accent",t):this.style.removeProperty("--ytps-accent");let e=this.getAttribute("card-width");if(e){let i=/^\d+$/.test(e.trim())?`${e.trim()}px`:e;this.style.setProperty("--ytps-card-width",i)}else this.style.removeProperty("--ytps-card-width")}readChildJsonScript(){let t=this.querySelector('script[type="application/json"]');if(t?.textContent)try{let e=JSON.parse(t.textContent);Array.isArray(e)?this._videos=e:e&&Array.isArray(e.videos)&&(this._videos=e.videos,e.title&&(this._playlistTitle=e.title),e.description&&(this._description=e.description),e.playlistId&&(this._playlistId=e.playlistId))}catch{}}parseVideosAttribute(t){try{let e=JSON.parse(t);Array.isArray(e)&&(this._videos=e,this._error="",this._loading=!1,this.render())}catch{this._error="Invalid videos JSON passed to attribute.",this.render()}}async fetchPlaylist(t){let e=t.trim();if(!e)return;this._loading=!0,this._error="",this.render();let i=this.getAttribute("proxy-url")||"/api/youtube/playlist",a=i.includes("?")?"&":"?",n=`${i}${a}list=${encodeURIComponent(e)}`;try{let o=await fetch(n);if(!o.ok){let s=await o.json().catch(()=>({}));throw new Error(s.error||`Unable to load playlist (${o.status})`)}let y=await o.json();this._loading=!1,this.playlist=y}catch(o){this._loading=!1,this._error=o instanceof Error?o.message:"Failed to load YouTube playlist.",this.render()}}saveLastVideo(t){try{let e=this.getProgress();e.lastVideoId=t,localStorage.setItem(this.storageKey,JSON.stringify(e))}catch{}}recordProgress(t,e,i){let a=this._videos.find(s=>s.id===t),n=(i&&i>0?i:0)||a?.durationSeconds||v(a?.duration)||0,o=Math.max(0,e),y=n>0?o/n>=.94:!1;this.currentPlaybackTime=o,n>0&&(this.currentPlaybackDuration=n);try{let s=this.getProgress();s.lastVideoId=t,s.videos[t]={videoId:t,currentTime:y?n:o,duration:n,updatedAt:Date.now(),completed:y},localStorage.setItem(this.storageKey,JSON.stringify(s))}catch{}this.updateActiveTimeReadout(),this.refreshSingleCardProgress(t),this.updateHeaderPlayLabel(),this.dispatchEvent(new CustomEvent("progress-update",{bubbles:!0,composed:!0,detail:{videoId:t,currentTime:o,duration:n,completed:y}}))}markAsWatched(t){let e=this._videos.find(a=>a.id===t),i=e?.durationSeconds||v(e?.duration)||300;try{let a=this.getProgress();a.videos[t]={videoId:t,currentTime:i,duration:i,updatedAt:Date.now(),completed:!0},localStorage.setItem(this.storageKey,JSON.stringify(a))}catch{}this.refreshSingleCardProgress(t),this.updateHeaderPlayLabel()}flushCurrentPlayerProgress(){if(!(!this.playerOpen||!this.activeVideoId||!this.ytPlayer))try{let t=this.ytPlayer.getCurrentTime?.(),e=this.ytPlayer.getDuration?.();typeof t=="number"&&Number.isFinite(t)&&t>0&&this.recordProgress(this.activeVideoId,t,e)}catch{}}teardownPlayer(){this.progressTimer!==null&&(window.clearInterval(this.progressTimer),this.progressTimer=null);try{this.ytPlayer?.destroy?.()}catch{}this.ytPlayer=null,this.activeIframe=null}playAdjacent(t){if(!this.activeVideoId||this._videos.length===0)return;let e=this._videos.findIndex(a=>a.id===this.activeVideoId);if(e===-1)return;let i=e+t;i<0||i>=this._videos.length||(this.flushCurrentPlayerProgress(),this.playVideo(this._videos[i].id,!1))}syncPlayerContainers(){let t=this.shadow.querySelector(".ytps-modal"),e=this.shadow.querySelector(".ytps-inline-player");if(t&&t.classList.toggle("open",this.playerOpen&&this.playerMode==="modal"),e&&e.classList.toggle("open",this.playerOpen&&this.playerMode==="inline"),!this.playerOpen){if(t){let i=t.querySelector(".ytps-video-frame-wrap");i&&(i.innerHTML="")}if(e){let i=e.querySelector(".ytps-video-frame-wrap");i&&(i.innerHTML="")}}}mountPlayer(){if(!this.activeVideoId)return;let t=this._videos.find(c=>c.id===this.activeVideoId);if(!t)return;this.teardownPlayer(),this.syncPlayerContainers();let e=this.playerMode==="inline"?this.shadow.querySelector(".ytps-inline-player"):this.shadow.querySelector(".ytps-modal");if(!e)return;let i=this._videos.findIndex(c=>c.id===t.id),a=e.querySelector(".ytps-player-title"),n=e.querySelector(".ytps-player-sub"),o=e.querySelector(".ytps-prev-vid"),y=e.querySelector(".ytps-next-vid"),s=e.querySelector(".ytps-auto-btn"),r=e.querySelector(".ytps-video-frame-wrap");if(a&&(a.textContent=t.title),n&&(n.textContent=`${t.channel} \xB7 Video ${i+1} of ${this._videos.length}`),o&&(o.disabled=i<=0),y&&(y.disabled=i>=this._videos.length-1),s){let c=this.hasAttribute("autoplay");s.setAttribute("aria-pressed",c?"true":"false"),s.textContent=c?"Auto-next: On":"Auto-next: Off"}if(this.updateActiveTimeReadout(),!r)return;r.innerHTML="";let d=new URLSearchParams({enablejsapi:"1",autoplay:"1",rel:"0",modestbranding:"1",playsinline:"1"});this.activeStartSeconds>0&&d.set("start",String(Math.floor(this.activeStartSeconds))),typeof window<"u"&&window.location.origin.startsWith("http")&&d.set("origin",window.location.origin);let l=document.createElement("iframe");l.src=`https://www.youtube.com/embed/${encodeURIComponent(t.id)}?${d.toString()}`,l.title=t.title,l.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",l.allowFullscreen=!0,l.referrerPolicy="strict-origin-when-cross-origin",r.appendChild(l),this.activeIframe=l;let u=()=>{try{l.contentWindow?.postMessage(JSON.stringify({event:"listening",id:t.id,channel:"widget"}),"*")}catch{}};l.addEventListener("load",u),S().then(c=>{if(!(!this.playerOpen||this.activeVideoId!==t.id||!this.activeIframe)&&c&&typeof c.Player=="function")try{this.ytPlayer=new c.Player(l,{events:{onReady:f=>{if(this.activeStartSeconds>0)try{f.target.seekTo?.(this.activeStartSeconds,!0)}catch{}},onStateChange:f=>{let g=f.data,w=f.target.getCurrentTime?.()??0,k=f.target.getDuration?.()??0;w>0&&this.activeVideoId&&this.recordProgress(this.activeVideoId,w,k),g===0&&this.hasAttribute("autoplay")&&this.playAdjacent(1)}}})}catch{}}),this.progressTimer=window.setInterval(()=>{if(!(!this.playerOpen||!this.activeVideoId||!this.ytPlayer))try{if(this.ytPlayer.getPlayerState?.()===1){let f=this.ytPlayer.getCurrentTime?.(),g=this.ytPlayer.getDuration?.();typeof f=="number"&&f>0&&this.recordProgress(this.activeVideoId,f,g)}}catch{}},1500)}updateActiveTimeReadout(){let t=this.playerMode==="inline"?this.shadow.querySelector(".ytps-inline-player"):this.shadow.querySelector(".ytps-modal");if(!t)return;let e=t.querySelector(".ytps-time-readout");if(e){let i=this.currentPlaybackDuration>0?b(this.currentPlaybackDuration):"--:--";e.textContent=`${b(this.currentPlaybackTime)} / ${i}`}}buildPlayerShellHtml(t){return`
      <div class="${t}" role="region" aria-label="Video player">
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
    `}render(){let t=this.getProgress(),e=Object.keys(t.videos).length>0,i=t.lastVideoId?t.videos[t.lastVideoId]:void 0,a=i&&!i.completed&&i.currentTime>=3?`Resume (${b(i.currentTime)})`:"Play all",n=this.effectiveDescription?`<p class="ytps-description">${p(this.effectiveDescription)}</p>`:"",o="";this._loading?o='<div class="ytps-state-box">Loading YouTube playlist\u2026</div>':this._error?o=`<div class="ytps-state-box">${p(this._error)}</div>`:this._videos.length===0?o='<div class="ytps-state-box">No videos in this playlist yet.</div>':o=`
        <div class="ytps-stage">
          <button type="button" class="ytps-nav-btn prev" aria-label="Scroll playlist left" disabled>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <div class="ytps-track" tabindex="0" role="region" aria-label="Playlist videos horizontal slider">
            ${this._videos.map(s=>{let r=t.videos[s.id],d=r?.duration||s.durationSeconds||v(s.duration),l=r&&d>0?Math.min(100,Math.max(2,Math.round(r.currentTime/d*100))):0,u=!!(r&&(r.currentTime>=3||r.completed)),c=!!r?.completed,f=[s.views,s.published].filter(Boolean).join(" \xB7 "),g=c?"Watched":r&&r.currentTime>=3?`Resume ${b(r.currentTime)}`:"";return`
            <article class="ytps-card ${u?"has-progress":""} ${c?"is-completed":""}" data-video-id="${p(s.id)}">
              <button type="button" class="ytps-thumb-btn" data-action="play" data-video-id="${p(s.id)}" aria-label="Play ${p(s.title)}">
                <div class="ytps-skeleton" aria-hidden="true"></div>
                <img
                  class="ytps-thumb-img"
                  data-src="${p(s.thumbnail)}"
                  alt="${p(s.title)}"
                  loading="lazy"
                  decoding="async"
                  referrerpolicy="no-referrer"
                />
                <div class="ytps-thumb-fallback" aria-hidden="true">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                  <span>${p(s.title)}</span>
                </div>
                <div class="ytps-thumb-hover" aria-hidden="true">
                  <div class="ytps-hover-circle">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                  </div>
                </div>
                <span class="ytps-duration">${p(s.duration||"0:00")}</span>
                <div class="ytps-progress-track" aria-hidden="true">
                  <div class="ytps-progress-fill" style="width: ${c?100:l}%"></div>
                </div>
              </button>
              <div class="ytps-card-body">
                <div class="ytps-card-info">
                  <button type="button" class="ytps-card-title-btn" data-action="play" data-video-id="${p(s.id)}">${p(s.title)}</button>
                  <div class="ytps-meta-line">${p(s.channel)}</div>
                  ${f?`<div class="ytps-meta-line">${p(f)}</div>`:""}
                  <div class="ytps-resume-line" ${g?"":"hidden"}>${p(g)}</div>
                </div>
                <div class="ytps-more-wrap">
                  <button type="button" class="ytps-more-btn" data-action="menu" data-video-id="${p(s.id)}" aria-label="More options for ${p(s.title)}" aria-expanded="false" aria-haspopup="menu">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>
                  </button>
                  <div class="ytps-popover" role="menu" data-menu-for="${p(s.id)}">
                    <button type="button" class="ytps-menu-item" role="menuitem" data-menu-action="play" data-video-id="${p(s.id)}">
                      ${u&&!c?`Resume from ${b(r.currentTime)}`:"Play video"}
                    </button>
                    <button type="button" class="ytps-menu-item" role="menuitem" data-menu-action="restart" data-video-id="${p(s.id)}">Play from beginning</button>
                    <button type="button" class="ytps-menu-item" role="menuitem" data-menu-action="watched" data-video-id="${p(s.id)}">Mark as watched</button>
                    <button type="button" class="ytps-menu-item ytps-menu-clear" role="menuitem" data-menu-action="clear" data-video-id="${p(s.id)}" ${u?"":"hidden"}>Clear saved progress</button>
                    <button type="button" class="ytps-menu-item" role="menuitem" data-menu-action="copy" data-video-id="${p(s.id)}">Copy YouTube link</button>
                  </div>
                </div>
              </div>
            </article>
          `}).join("")}
          </div>
          <button type="button" class="ytps-nav-btn next" aria-label="Scroll playlist right">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
          </button>
        </div>
        <div class="ytps-scroll-track" aria-hidden="true">
          <div class="ytps-scroll-thumb"></div>
        </div>
      `,this.shadow.innerHTML=`
      <style>${P}</style>
      <div class="ytps-root">
        ${this.buildPlayerShellHtml("ytps-inline-player")}
        <header class="ytps-header">
          <div class="ytps-header-top">
            <div class="ytps-title-row">
              <h2 class="ytps-title">${p(this.effectiveTitle)}</h2>
              ${this._videos.length>0?`<button type="button" class="ytps-play-all" data-action="play-all">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
                      <span class="ytps-play-all-label">${p(a)}</span>
                    </button>`:""}
            </div>
            <div class="ytps-header-meta">
              <span>${this._videos.length} videos</span>
              <button type="button" class="ytps-reset-all" ${e?"":"hidden"}>Reset progress</button>
            </div>
          </div>
          ${n}
        </header>
        ${o}
        ${this.buildPlayerShellHtml("ytps-modal").replace('role="region"','role="dialog" aria-modal="true"')}
      </div>
    `,this.bindEvents(),this.setupLazyLoading(),this.updateNavButtons()}bindEvents(){this.renderAbort?.abort(),this.renderAbort=new AbortController;let{signal:t}=this.renderAbort;this.shadow.querySelector(".ytps-play-all")?.addEventListener("click",()=>this.playVideo(void 0,!1),{signal:t}),this.shadow.querySelector(".ytps-reset-all")?.addEventListener("click",()=>this.clearProgress(),{signal:t});let a=this.shadow.querySelector(".ytps-nav-btn.prev"),n=this.shadow.querySelector(".ytps-nav-btn.next");a?.addEventListener("click",()=>this.prev(),{signal:t}),n?.addEventListener("click",()=>this.next(),{signal:t});let o=this.shadow.querySelector(".ytps-track");if(o){o.addEventListener("scroll",()=>this.updateNavButtons(),{passive:!0,signal:t}),o.addEventListener("keydown",r=>{r.key==="ArrowRight"?(r.preventDefault(),this.next()):r.key==="ArrowLeft"&&(r.preventDefault(),this.prev())},{signal:t}),o.addEventListener("pointerdown",r=>{r.pointerType==="touch"||r.button!==0||r.target?.closest(".ytps-more-wrap")||(this.momentumRaf!==null&&(cancelAnimationFrame(this.momentumRaf),this.momentumRaf=null),this.isPointerDown=!0,this.hasDragged=!1,this.dragStartX=r.clientX,this.lastDragX=r.clientX,this.lastDragTime=performance.now(),this.dragVelocity=0,this.dragStartScrollLeft=o.scrollLeft)},{signal:t}),window.addEventListener("pointermove",r=>{if(!this.isPointerDown)return;let d=r.clientX-this.dragStartX;if(!this.hasDragged&&Math.abs(d)>6&&(this.hasDragged=!0,o.classList.add("is-dragging")),this.hasDragged){o.scrollLeft=this.dragStartScrollLeft-d;let l=performance.now(),u=Math.max(1,l-this.lastDragTime);this.dragVelocity=(r.clientX-this.lastDragX)/u,this.lastDragX=r.clientX,this.lastDragTime=l}},{signal:t});let s=()=>{if(this.isPointerDown&&(this.isPointerDown=!1,o.classList.remove("is-dragging"),this.hasDragged)){this.suppressNextClick=!0,window.setTimeout(()=>{this.suppressNextClick=!1},80);let r=-this.dragVelocity*18,d=()=>{if(Math.abs(r)<.6){this.momentumRaf=null;return}o.scrollLeft+=r,r*=.92,this.momentumRaf=requestAnimationFrame(d)};Math.abs(r)>1.5&&(this.momentumRaf=requestAnimationFrame(d))}};window.addEventListener("pointerup",s,{signal:t}),window.addEventListener("pointercancel",s,{signal:t}),this.ro?.disconnect(),"ResizeObserver"in window&&(this.ro=new ResizeObserver(()=>this.updateNavButtons()),this.ro.observe(o))}this.shadow.querySelectorAll('[data-action="play"]').forEach(s=>{s.addEventListener("click",r=>{if(this.suppressNextClick){r.preventDefault(),r.stopPropagation();return}let d=s.dataset.videoId;d&&this.playVideo(d,!1)})}),this.shadow.querySelectorAll('[data-action="menu"]').forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation();let d=s.dataset.videoId||null;this.openMenuId=this.openMenuId===d?null:d,this.syncMenus()})}),this.shadow.querySelectorAll("[data-menu-action]").forEach(s=>{s.addEventListener("click",r=>{r.stopPropagation();let d=s,l=d.dataset.menuAction,u=d.dataset.videoId;if(this.openMenuId=null,this.syncMenus(),!!u){if(l==="play")this.playVideo(u,!1);else if(l==="restart")this.playVideo(u,!0);else if(l==="watched")this.markAsWatched(u);else if(l==="clear")this.clearProgress(u);else if(l==="copy"){let c=`https://www.youtube.com/watch?v=${encodeURIComponent(u)}`;navigator.clipboard?.writeText(c)}}})}),this.shadow.querySelectorAll(".ytps-modal, .ytps-inline-player").forEach(s=>{s.querySelector(".ytps-close-btn")?.addEventListener("click",()=>this.closePlayer()),s.querySelector(".ytps-prev-vid")?.addEventListener("click",()=>this.playAdjacent(-1)),s.querySelector(".ytps-next-vid")?.addEventListener("click",()=>this.playAdjacent(1)),s.querySelector(".ytps-restart-vid")?.addEventListener("click",()=>{this.activeVideoId&&this.playVideo(this.activeVideoId,!0)}),s.querySelector(".ytps-auto-btn")?.addEventListener("click",()=>{this.hasAttribute("autoplay")?this.removeAttribute("autoplay"):this.setAttribute("autoplay","");let r=this.hasAttribute("autoplay");this.shadow.querySelectorAll(".ytps-auto-btn").forEach(d=>{d.setAttribute("aria-pressed",r?"true":"false"),d.textContent=r?"Auto-next: On":"Auto-next: Off"})})});let y=this.shadow.querySelector(".ytps-modal");y?.addEventListener("click",s=>{s.target===y&&this.closePlayer()})}setupLazyLoading(){this.io?.disconnect();let t=this.shadow.querySelector(".ytps-track"),e=Array.from(this.shadow.querySelectorAll(".ytps-thumb-img")),i=a=>{let n=a.dataset.src;if(!n||a.dataset.loaded==="1")return;a.dataset.loaded="1";let o=a.closest(".ytps-thumb-btn");a.onload=()=>{o?.classList.add("is-loaded")},a.onerror=()=>{o?.classList.add("is-fallback")},a.src=n,a.complete&&a.naturalWidth>0&&o?.classList.add("is-loaded")};if(!("IntersectionObserver"in window)||!t){e.forEach(i);return}this.io=new IntersectionObserver(a=>{for(let n of a)n.isIntersecting&&(i(n.target),this.io?.unobserve(n.target))},{root:t,rootMargin:"0px 360px 0px 360px",threshold:.01}),e.forEach(a=>this.io?.observe(a))}updateNavButtons(){let t=this.shadow.querySelector(".ytps-track"),e=this.shadow.querySelector(".ytps-nav-btn.prev"),i=this.shadow.querySelector(".ytps-nav-btn.next"),a=this.shadow.querySelector(".ytps-scroll-thumb");if(!t)return;let n=Math.max(0,t.scrollWidth-t.clientWidth),o=t.scrollLeft<=4,y=n<=4||t.scrollLeft>=n-4;if(e&&(e.disabled=o),i&&(i.disabled=y),a){let s=t.scrollWidth>0?Math.min(1,t.clientWidth/t.scrollWidth):1,r=n>0?t.scrollLeft/n:0,d=t.clientWidth,l=Math.max(28,d*s),u=Math.max(0,d-l);a.style.width=`${l}px`,a.style.transform=`translateX(${r*u}px)`}}syncMenus(){this.shadow.querySelectorAll(".ytps-popover").forEach(t=>{let e=t.dataset.menuFor;t.classList.toggle("open",!!(e&&e===this.openMenuId))}),this.shadow.querySelectorAll('[data-action="menu"]').forEach(t=>{let e=t.dataset.videoId;t.setAttribute("aria-expanded",e&&e===this.openMenuId?"true":"false")})}refreshSingleCardProgress(t){let i=this.getProgress().videos[t],a=this.shadow.querySelector(`.ytps-card[data-video-id="${CSS.escape(t)}"]`),n=this._videos.find(f=>f.id===t);if(!a||!n)return;let o=i?.duration||n.durationSeconds||v(n.duration),y=i&&o>0?Math.min(100,Math.max(2,Math.round(i.currentTime/o*100))):0,s=!!(i&&(i.currentTime>=3||i.completed)),r=!!i?.completed;a.classList.toggle("has-progress",s),a.classList.toggle("is-completed",r);let d=a.querySelector(".ytps-progress-fill");d&&(d.style.width=`${r?100:y}%`);let l=a.querySelector(".ytps-resume-line");l&&(r?(l.textContent="Watched",l.hidden=!1):i&&i.currentTime>=3?(l.textContent=`Resume ${b(i.currentTime)}`,l.hidden=!1):(l.textContent="",l.hidden=!0));let u=a.querySelector('[data-menu-action="play"]');u&&(u.textContent=s&&!r?`Resume from ${b(i.currentTime)}`:"Play video");let c=a.querySelector(".ytps-menu-clear");c&&(c.hidden=!s)}refreshProgressUI(){this._videos.forEach(t=>this.refreshSingleCardProgress(t.id)),this.updateHeaderPlayLabel()}updateHeaderPlayLabel(){let t=this.getProgress(),e=Object.keys(t.videos).length>0,i=t.lastVideoId?t.videos[t.lastVideoId]:void 0,a=this.shadow.querySelector(".ytps-play-all-label");a&&(a.textContent=i&&!i.completed&&i.currentTime>=3?`Resume (${b(i.currentTime)})`:"Play all");let n=this.shadow.querySelector(".ytps-reset-all");n&&(n.hidden=!e)}};function T(){typeof window<"u"&&!customElements.get("yt-playlist-slider")&&customElements.define("yt-playlist-slider",x)}T();export{x as YouTubePlaylistSlider,T as registerYouTubePlaylistSlider};
