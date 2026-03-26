import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import Blog from '@/models/Blog';
import User from '@/models/User';

export const GET = async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    await dbConnect();
    const blog = await Blog.findById(id).populate('author', 'name email');
    
    if (!blog) {
      return NextResponse.json({ message: 'Blog not found' }, { status: 404 });
    }

    const { user } = session;
    const role = (user as any).role;

    // Editor can only get their own blogs
    if (role === 'editor' && blog.author._id.toString() !== user.id) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    return NextResponse.json(blog);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
};

export const PUT = async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { title, content, bannerImage, ctaBlocks, faqs, estimatedReadTime } = await req.json();
    await dbConnect();

    const blog = await Blog.findById(id);
    if (!blog) {
      return NextResponse.json({ message: 'Blog not found' }, { status: 404 });
    }

    const { user } = session;
    const role = (user as any).role;

    if (role === 'editor') {
      if (blog.author.toString() !== user.id) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
      }
      if (blog.status === 'published') {
        return NextResponse.json({ message: 'Cannot edit a published blog' }, { status: 400 });
      }
      blog.status = 'pending_review';
    }

    blog.title = title || blog.title;
    blog.content = content || blog.content;
    blog.bannerImage = bannerImage || blog.bannerImage;
    blog.ctaBlocks = ctaBlocks || blog.ctaBlocks;
    blog.faqs = faqs ?? blog.faqs;
    if (estimatedReadTime !== undefined) blog.estimatedReadTime = estimatedReadTime;
    // backfill authorName if missing
    if (!blog.authorName) {
      const u = await User.findById(session.user.id).select('name').lean() as any;
      blog.authorName = u?.name || '';
    }

    await blog.save();

    return NextResponse.json(blog);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
};

export const DELETE = async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    await dbConnect();
    const blog = await Blog.findById(id);
    if (!blog) {
      return NextResponse.json({ message: 'Blog not found' }, { status: 404 });
    }

    const { user } = session;
    const role = (user as any).role;

    if (role === 'editor') {
      if (blog.author.toString() !== user.id) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
      }
      if (blog.status !== 'draft') {
        return NextResponse.json({ message: 'Can only delete draft blogs' }, { status: 400 });
      }
    }

    await Blog.findByIdAndDelete(id);
    return NextResponse.json({ message: 'Blog deleted successfully' });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
};
