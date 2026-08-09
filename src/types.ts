export type ContentType = 'text' | 'image' | 'video' | 'text-sequence' | 'checklist';

export interface ContentItem {
  id: string;
  type: ContentType;
  content: string; // Used for text or as a caption for media
  url?: string;    // Used for image/video URLs
}

export interface GreetingConfig {
  id: string;
  name: string;
  password: string;
  musicUrl?: string;
  openingText?: string;
  contents: ContentItem[];
}

export interface AppConfig {
  adminUsername?: string;
  adminPassword?: string;
  greetings: GreetingConfig[];
}
