/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BlogPost {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  tags: string[];
  createdAt: string;
  likesCount: number;
}

export interface Comment {
  id: string;
  postId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface CollabDraft {
  id: string;
  title: string;
  content: string;
  updatedBy: string;
  updatedAt: string;
}

export interface Presence {
  id: string;
  userName: string;
  color: string;
  activePostId: string;
  lastActive: string;
}

export type ActiveTab = 'posts' | 'collab' | 'about';
