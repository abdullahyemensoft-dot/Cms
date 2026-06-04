export type PostStatus = 'draft' | 'published' | 'archived';

export interface Post {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  author: string;
  tagIds: number[];
  status: PostStatus;
  featuredImage: string;
  created_at: string;
  updated: string;
}

export type PostInput = Omit<Post, 'id' | 'created_at' | 'updated'>;
