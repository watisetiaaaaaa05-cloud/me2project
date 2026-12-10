// Gentle romantic Web Audio API synthesizer + YouTube link background music support

export const DEFAULT_YOUTUBE_MUSIC_URL =
  'https://youtu.be/xnrFiwjyr-o?si=JYJdhL5qSxaUIkAL';
export const DEFAULT_YOUTUBE_VIDEO_ID = 'xnrFiwjyr-o';
export const DEFAULT_YOUTUBE_MUSIC_TITLE =
  'Masa Ini, Nanti, dan Masa Indah Lainnya';

const ALLOWED_YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

export const extractYouTubeVideoId = (rawUrl?: string): string | null => {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    const host = parsed.hostname.toLowerCase();
    if (!ALLOWED_YOUTUBE_HOSTS.has(host)) {
      return null;
    }
    let candidate = '';
    if (host === 'youtu.be') {
      candidate = parsed.pathname.split('/').filter(Boolean)[0] || '';
    } else if (parsed.searchParams.get('v')) {
      candidate = parsed.searchParams.get('v') || '';
    } else {
      const parts = parsed.pathname.split('/').filter(Boolean);
      const markerIdx = parts.findIndex((seg) =>
        ['embed', 'shorts', 'live', 'v'].includes(seg.toLowerCase())
      );
      if (markerIdx !== -1 && parts[markerIdx + 1]) {
        candidate = parts[markerIdx + 1];
      }
    }
    return /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : null;
  } catch {
    return null;
  }
};

export const getYouTubeEmbedSrc = (videoId: string): string => {
  if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) return '';
  return `https://www.youtube.com/embed/${videoId}?autoplay=1&loop=1&playlist=${videoId}&playsinline=1&enablejsapi=1&rel=0`;
};

export const isDirectAudioUrl = (rawUrl?: string): boolean => {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed || extractYouTubeVideoId(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

export const getMusicDisplayTitle = (
  rawUrl?: string,
  trackIndex = 0,
  isEn = false
): string => {
  const ytId = extractYouTubeVideoId(rawUrl);
  if (ytId) {
    if (ytId === DEFAULT_YOUTUBE_VIDEO_ID) {
      return DEFAULT_YOUTUBE_MUSIC_TITLE;
    }
    return isEn ? 'YouTube Background Music' : 'Musik Latar YouTube';
  }
  if (isDirectAudioUrl(rawUrl)) {
    return isEn ? 'Custom Wedding Audio' : 'Audio Pernikahan Kustom';
  }
  const normalized =
    ((trackIndex % AMBIENT_TRACKS.length) + AMBIENT_TRACKS.length) %
    AMBIENT_TRACKS.length;
  return AMBIENT_TRACKS[normalized].title;
};

export interface AmbientTrack {
  title: string;
  notes: number[];
  tempoMs: number;
}

export const AMBIENT_TRACKS: AmbientTrack[] = [
  {
    title: 'Masa Ini, Nanti, dan Masa Indah Lainnya',
    notes: [
      329.63, 392.0, 440.0, 523.25, 493.88, 392.0, 329.63, 293.66,
      261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 261.63,
      349.23, 440.0, 523.25, 587.33, 523.25, 440.0, 392.0, 349.23,
      293.66, 349.23, 440.0, 493.88, 392.0, 329.63, 293.66, 261.63,
    ],
    tempoMs: 560,
  },
  {
    title: 'Melodi Romantis',
    notes: [
      261.63, 329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 329.63,
      293.66, 349.23, 440.0, 523.25, 587.33, 523.25, 440.0, 349.23,
    ],
    tempoMs: 620,
  },
  {
    title: 'Alunan Taman Senja',
    notes: [
      293.66, 369.99, 440.0, 554.37, 587.33, 554.37, 440.0, 369.99,
      246.94, 329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 329.63,
    ],
    tempoMs: 660,
  },
  {
    title: 'Serenade Porselen',
    notes: [
      261.63, 311.13, 392.0, 466.16, 523.25, 466.16, 392.0, 311.13,
      233.08, 293.66, 349.23, 440.0, 466.16, 440.0, 349.23, 293.66,
    ],
    tempoMs: 640,
  },
];

export class GentleInvitationMusicPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private intervalId: number | null = null;
  private stepIndex = 0;
  private trackIndex = 0;
  private isPlaying = false;

  public getTrackIndex(): number {
    return this.trackIndex % AMBIENT_TRACKS.length;
  }

  public getCurrentTrackTitle(): string {
    return AMBIENT_TRACKS[this.trackIndex % AMBIENT_TRACKS.length].title;
  }

  public setTrackIndex(index: number): string {
    const normalized =
      ((index % AMBIENT_TRACKS.length) + AMBIENT_TRACKS.length) %
      AMBIENT_TRACKS.length;
    this.trackIndex = normalized;
    this.stepIndex = 0;
    if (this.isPlaying) {
      this.stop();
      this.start();
    }
    return this.getCurrentTrackTitle();
  }

  public start(): boolean {
    if (this.isPlaying) return true;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return false;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }

      if (!this.masterGain) {
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }

      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(0.001, now);
      this.masterGain.gain.linearRampToValueAtTime(0.14, now + 0.6);

      this.isPlaying = true;
      const track = AMBIENT_TRACKS[this.trackIndex % AMBIENT_TRACKS.length];
      this.playNextNote();
      this.intervalId = window.setInterval(() => {
        this.playNextNote();
      }, track.tempoMs);

      return true;
    } catch {
      this.isPlaying = false;
      return false;
    }
  }

  public nextTrack(): string {
    this.trackIndex = (this.trackIndex + 1) % AMBIENT_TRACKS.length;
    this.stepIndex = 0;
    if (this.isPlaying) {
      this.stop();
      this.start();
    }
    return this.getCurrentTrackTitle();
  }

  public prevTrack(): string {
    this.trackIndex =
      (this.trackIndex - 1 + AMBIENT_TRACKS.length) % AMBIENT_TRACKS.length;
    this.stepIndex = 0;
    if (this.isPlaying) {
      this.stop();
      this.start();
    }
    return this.getCurrentTrackTitle();
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.ctx && this.masterGain) {
      try {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.25);
      } catch {
        // Safe cleanup
      }
    }
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      try {
        void this.ctx.close();
      } catch {
        // Ignore close errors
      }
      this.ctx = null;
      this.masterGain = null;
    }
  }

  private playNextNote(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;

    const track = AMBIENT_TRACKS[this.trackIndex % AMBIENT_TRACKS.length];
    const freq = track.notes[this.stepIndex % track.notes.length];
    this.stepIndex += 1;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.18, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(0.28, now + 0.06);
    noteGain.gain.exponentialRampToValueAtTime(0.0008, now + 1.45);

    osc.connect(noteGain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 1.5);
    overtone.stop(now + 1.5);
  }
}
