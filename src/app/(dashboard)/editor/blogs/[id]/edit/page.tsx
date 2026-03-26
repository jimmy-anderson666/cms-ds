import { BlogForm } from '@/components/blog/BlogForm';
import dbConnect from '@/lib/mongoose';
import Blog from '@/models/Blog';
import { auth } from '@/lib/auth';
import { notFound, redirect } from 'next/navigation';

export default async function EditorEditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session) redirect('/login');

  await dbConnect();
  const blog = await Blog.findById(id).lean();

  if (!blog) {
    notFound();
  }

  // Security check: editor can only edit their own blogs
  if (blog.author.toString() !== session.user.id && (session.user as any).role !== 'admin') {
    redirect('/editor/blogs');
  }

  return <BlogForm initialData={JSON.parse(JSON.stringify(blog))} isAdmin={false} />;
}
