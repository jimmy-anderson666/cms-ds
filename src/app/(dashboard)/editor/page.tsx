import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, CheckCircle, Clock } from 'lucide-react';
import dbConnect from '@/lib/mongoose';
import Blog from '@/models/Blog';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { BlogStatusBadge } from '@/components/blog/BlogStatusBadge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

async function getEditorStats(userId: string) {
  await dbConnect();
  const totalBlogs = await Blog.countDocuments({ author: userId });
  const publishedBlogs = await Blog.countDocuments({ author: userId, status: 'published' });
  const pendingBlogs = await Blog.countDocuments({ author: userId, status: 'pending_review' });

  const recentBlogs = await Blog.find({ author: userId })
    .sort({ updatedAt: -1 })
    .limit(5);

  return {
    totalBlogs,
    publishedBlogs,
    pendingBlogs,
    recentBlogs,
  };
}

export default async function EditorDashboard() {
  const session = await auth();
  if (!session) redirect('/login');

  const stats = await getEditorStats(session.user.id);

  const statCards = [
    { title: 'My Total Blogs', value: stats.totalBlogs, icon: FileText, color: 'text-blue-600' },
    { title: 'Pending Review', value: stats.pendingBlogs, icon: Clock, color: 'text-yellow-600' },
    { title: 'Published', value: stats.publishedBlogs, icon: CheckCircle, color: 'text-green-600' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Editor Overview</h1>
        <p className="text-muted-foreground">Manage your blog posts and track their status.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {statCards.map((card) => (
          <Card key={card.title} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
              <card.icon className={`h-4 w-4 ${card.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>My Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stats.recentBlogs.map((blog) => (
                <TableRow key={blog._id.toString()}>
                  <TableCell className="font-medium truncate max-w-[300px]">{blog.title}</TableCell>
                  <TableCell>
                    <BlogStatusBadge status={blog.status} />
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(blog.updatedAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {blog.status !== 'published' ? (
                       <Button variant="ghost" size="sm" asChild>
                          <Link href={`/editor/blogs/${blog._id.toString()}/edit`}>Edit</Link>
                       </Button>
                    ) : (
                       <span className="text-xs text-muted-foreground italic">Read Only</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {stats.recentBlogs.length === 0 && (
                 <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-muted-foreground italic">
                       You haven't written any blogs yet!
                    </TableCell>
                 </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
