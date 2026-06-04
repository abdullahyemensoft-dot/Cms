export interface Tag {
  id: number;
  name: string;
  slug: string;
  color: string;
  description: string;
  postCount: number;
}

export type TagInput = Omit<Tag, 'id' | 'postCount'>;
