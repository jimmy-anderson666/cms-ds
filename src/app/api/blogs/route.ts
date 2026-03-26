import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import Blog from '@/models/Blog';
import User from '@/models/User';

export const GET = async (req: Request) => {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { user } = session;
  const role = (user as any).role;

  try {
    await dbConnect();
    let blogs;

    if (role === 'admin') {
      blogs = await Blog.find().populate('author', 'name email').sort({ createdAt: -1 });
    } else {
      blogs = await Blog.find({ author: user.id }).sort({ createdAt: -1 });
    }

    return NextResponse.json(blogs);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
};

export const POST = async (req: Request) => {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { title, content, bannerImage, ctaBlocks, faqs, estimatedReadTime } = await req.json();
    await dbConnect();

    const user = await User.findById(session.user.id).select('name').lean() as any;
    const authorName = user?.name || session.user.name || '';

    const blog = await Blog.create({
      title,
      content,
      bannerImage,
      ctaBlocks: ctaBlocks || [],
      faqs: faqs || [],
      author: session.user.id,
      authorName,
      estimatedReadTime,
      status: 'draft',
    });

    return NextResponse.json(blog, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
};
