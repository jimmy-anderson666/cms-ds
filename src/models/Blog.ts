import mongoose, { Schema, Document } from 'mongoose';
import slugify from 'slugify';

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

export interface IBlog extends Document {
  title: string;
  slug: string;
  bannerImage: string;
  content: string;
  ctaBlocks: ICTABlock[];
  faqs: { question: string; answer: string }[];
  status: 'draft' | 'pending_review' | 'published';
  author: mongoose.Types.ObjectId;
  authorName?: string;
  estimatedReadTime?: number;
  publishDate?: Date;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const FaqSchema = new Schema({
  question: { type: String, required: true },
  answer: { type: String, required: true },
});

const CTABlockSchema = new Schema({
  id: { type: String, required: true },
  title: { type: String, required: true },
  paragraph: { type: String, required: true },
  buttonText: { type: String, required: true },
  buttonLink: { type: String, default: '' },
  position: { type: Number, required: true },
  bgColor: { type: String, default: '#F15C20' },
  buttonColor: { type: String, default: '#ffffff' },
  textColor: { type: String, default: '#ffffff' },
  textAlign: { type: String, enum: ['left', 'center', 'right'], default: 'center' },
  fontSize: { type: Number, default: 18 },
  ctaType: { type: String, enum: ['button', 'subscribe'], default: 'button' },
  inputPlaceholder: { type: String, default: 'Enter your email...' },
});

const BlogSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a title'],
    },
    slug: {
      type: String,
      unique: true,
    },
    bannerImage: {
      type: String,
      required: [true, 'Please provide a banner image'],
    },
    content: {
      type: String,
      required: [true, 'Please provide content'],
    },
    ctaBlocks: {
      type: [CTABlockSchema],
      default: [],
    },
    faqs: {
      type: [FaqSchema],
      default: [],
    },
    status: {
      type: String,
      enum: ['draft', 'pending_review', 'published'],
      default: 'draft',
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    authorName: { type: String },
    estimatedReadTime: { type: Number },
    publishDate: { type: Date },
    publishedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Slugify title before saving
BlogSchema.pre('save', function () {
  if (this.isModified('title')) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }
});

// Delete cached model in dev to pick up schema changes
if (process.env.NODE_ENV === 'development') {
  delete mongoose.models.Blog;
}

export default mongoose.model<IBlog>('Blog', BlogSchema);
