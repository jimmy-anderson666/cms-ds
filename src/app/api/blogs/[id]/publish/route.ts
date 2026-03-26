import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import Blog from '@/models/Blog';

export const PATCH = async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'admin') {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { status } = await req.json();
    if (!['draft', 'published', 'pending_review'].includes(status)) {
       return NextResponse.json({ message: 'Invalid status' }, { status: 400 });
    }

    await dbConnect();
    const blog = await Blog.findById(id);
    if (!blog) {
      return NextResponse.json({ message: 'Blog not found' }, { status: 404 });
    }

    blog.status = status;
    if (status === 'published') {
      blog.publishedAt = new Date();
      blog.publishDate = new Date();
    } else {
      blog.publishedAt = undefined;
      blog.publishDate = undefined;
    }

    await blog.save();

    return NextResponse.json(blog);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
};
