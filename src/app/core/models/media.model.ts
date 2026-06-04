export type MediaType = 'image' | 'video' | 'document';

export interface MediaItem {
  id: number;
  name: string;
  url: string;
  type: MediaType;
  sizeKb: number;
  alt: string;
  uploadedBy: string;
  created_at: string;
}

export type MediaInput = Omit<MediaItem, 'id' | 'created_at'>;
