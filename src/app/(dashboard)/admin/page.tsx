import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, CheckCircle, Clock, Users } from 'lucide-react';
import dbConnect from '@/lib/mongoose';
import Blog from '@/models/Blog';
import User from '@/models/User';
import { BlogStatusBadge } from '@/components/blog/BlogStatusBadge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

async function getStats() {
  await dbConnect();
  const totalBlogs = await Blog.countDocuments();
  const publishedBlogs = await Blog.countDocuments({ status: 'published' });
  const pendingBlogs = await Blog.countDocuments({ status: 'pending_review' });
  const totalEditors = await User.countDocuments({ role: 'editor' });

  const recentBlogs = await Blog.find()
    .populate('author', 'name')
    .sort({ createdAt: -1 })
    .limit(5);

  const pendingReviewBlogs = await Blog.find({ status: 'pending_review' })
    .populate('author', 'name')
    .sort({ createdAt: -1 });

  return {
    totalBlogs,
    publishedBlogs,
    pendingBlogs,
    totalEditors,
    recentBlogs,
    pendingReviewBlogs,
  };
}

export default async function AdminDashboard() {
  const stats = await getStats();

  const statCards = [
    { title: 'Total Blogs', value: stats.totalBlogs, icon: FileText, color: 'text-blue-600' },
    { title: 'Published', value: stats.publishedBlogs, icon: CheckCircle, color: 'text-green-600' },
    { title: 'Pending Review', value: stats.pendingBlogs, icon: Clock, color: 'text-yellow-600' },
    { title: 'Total Editors', value: stats.totalEditors, icon: Users, color: 'text-purple-600' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Overview</h1>
        <p className="text-muted-foreground">Welcome back! Here's what's happening today.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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

      <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Recent Blogs</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.recentBlogs.map((blog) => (
                  <TableRow key={blog._id.toString()}>
                    <TableCell className="font-medium truncate max-w-[200px]">{blog.title}</TableCell>
                    <TableCell>{(blog.author as any).name}</TableCell>
                    <TableCell>
                      <BlogStatusBadge status={blog.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/admin/blogs/${blog._id.toString()}/edit`}>Edit</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {stats.recentBlogs.length === 0 && (
                   <TableRow>
                     <TableCell colSpan={4} className="text-center py-4 text-muted-foreground">No blogs found.</TableCell>
                   </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Pending Review</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.pendingReviewBlogs.map((blog) => (
                <div key={blog._id.toString()} className="flex items-center justify-between p-3 border rounded-lg bg-yellow-50/30">
                  <div className="min-w-0 flex-1 mr-4">
                    <p className="text-sm font-medium truncate">{blog.title}</p>
                    <p className="text-xs text-muted-foreground">By {(blog.author as any).name}</p>
                  </div>
                  <Button size="sm" asChild>
                     <Link href={`/admin/blogs/${blog._id.toString()}/edit`}>Review</Link>
                  </Button>
                </div>
              ))}
              {stats.pendingReviewBlogs.length === 0 && (
                <div className="text-center py-8 text-muted-foreground italic text-sm">
                  All caught up! No blogs pending review.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
