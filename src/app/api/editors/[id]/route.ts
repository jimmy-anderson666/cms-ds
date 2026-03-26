import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import dbConnect from '@/lib/mongoose';
import User from '@/models/User';
import Blog from '@/models/Blog';

export const GET = async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'admin') {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    await dbConnect();
    const editor = await User.findById(id).select('-password');
    if (!editor) {
      return NextResponse.json({ message: 'Editor not found' }, { status: 404 });
    }
    return NextResponse.json(editor);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
};

export const PUT = async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'admin') {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { name, email, password } = await req.json();
    await dbConnect();

    const editor = await User.findById(id);
    if (!editor) {
      return NextResponse.json({ message: 'Editor not found' }, { status: 404 });
    }

    editor.name = name || editor.name;
    editor.email = email || editor.email;
    if (password) {
      editor.password = password; // Pre-save hook will hash it
    }

    await editor.save();

    const { password: _, ...editorWithoutPassword } = editor.toObject();
    return NextResponse.json(editorWithoutPassword);
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
};

export const DELETE = async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'admin') {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    await dbConnect();
    const editor = await User.findByIdAndDelete(id);
    if (!editor) {
      return NextResponse.json({ message: 'Editor not found' }, { status: 404 });
    }

    // Delete editor's blogs as per instructions
    await Blog.deleteMany({ author: id });

    return NextResponse.json({ message: 'Editor and their blogs deleted successfully' });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
};
