import { BlogForm } from '@/components/blog/BlogForm';
import dbConnect from '@/lib/mongoose';
import Blog from '@/models/Blog';
import { notFound } from 'next/navigation';

export default async function AdminEditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await dbConnect();
  const blog = await Blog.findById(id).lean();

  if (!blog) {
    notFound();
  }

  return <BlogForm initialData={JSON.parse(JSON.stringify(blog))} isAdmin={true} />;
}
