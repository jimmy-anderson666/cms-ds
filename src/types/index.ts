import mongoose from 'mongoose';

export enum UserRole {
  ADMIN = 'admin',
  EDITOR = 'editor',
}

export interface IUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface IFaq {
  question: string;
  answer: string;
}

export interface ICTABlock {
  id: string;
  title: string;
  paragraph: string;
  buttonText: string;
  buttonLink: string;
  position: number;
  bgColor?: string;
  buttonColor?: string;
  textColor?: string;
  textAlign?: 'left' | 'center' | 'right';
  fontSize?: number;
  ctaType?: 'button' | 'subscribe';
  inputPlaceholder?: string;
}

export interface IBlog {
  _id: string;
  title: string;
  slug: string;
  bannerImage: string;
  content: string;
  ctaBlocks: ICTABlock[];
  status: 'draft' | 'pending_review' | 'published';
  author: IUser | string;
  authorName?: string;
  estimatedReadTime?: number;
  publishDate?: string;
  faqs?: IFaq[];
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}
