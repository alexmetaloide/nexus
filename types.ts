
declare global {
  interface Window {
    __firebase_config: string;
    __app_id: string;
    __initial_auth_token: string | null;
  }
}

export type AppMode = 'landing' | 'studio' | 'tv';

export interface Video {
  id: string;
  url: string;
  title: string;
  type: 'youtube' | 'mp4';
  createdAt: {
    seconds: number;
    nanoseconds: number;
  };
  addedBy: string;
}

export interface LandingPageProps {
  setMode: (mode: AppMode) => void;
}

export interface StudioModeProps {
  user: any;
  goBack: () => void;
}

export interface TVModeProps {
  user: any;
  goBack: () => void;
}
