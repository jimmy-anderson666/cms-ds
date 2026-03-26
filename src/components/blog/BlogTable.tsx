'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Edit, Trash2, Eye, Send, CheckCircle, XCircle } from 'lucide-react';
import { IBlog } from '@/types';
import { BlogStatusBadge } from './BlogStatusBadge';
import Link from 'next/link';
import Image from 'next/image';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface BlogTableProps {
  blogs: IBlog[];
  onDelete: (id: string) => void;
  onPublishToggle?: (id: string, currentStatus: string) => void;
  isAdmin?: boolean;
}

export function BlogTable({ blogs, onDelete, onPublishToggle, isAdmin }: BlogTableProps) {
  return (
    <div className="rounded-md border bg-white">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[80px]">Banner</TableHead>
            <TableHead>Title</TableHead>
            {isAdmin && <TableHead>Author</TableHead>}
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {blogs.map((blog) => (
            <TableRow key={blog._id}>
              <TableCell>
                <div className="relative h-10 w-16 rounded overflow-hidden border">
                  {blog.bannerImage ? (
                    <Image
                      src={blog.bannerImage}
                      alt={blog.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="bg-slate-100 flex items-center justify-center h-full w-full">
                      <Eye className="h-4 w-4 text-slate-300" />
                    </div>
                  )}
                </div>
              </TableCell>
              <TableCell className="font-medium max-w-[250px] truncate">
                {blog.title}
              </TableCell>
              {isAdmin && (
                <TableCell>
                  {(blog.author as any)?.name || 'Unknown'}
                </TableCell>
              )}
              <TableCell>
                <BlogStatusBadge status={blog.status} />
              </TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {new Date(blog.updatedAt).toLocaleDateString()}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  {isAdmin && onPublishToggle && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 group"
                      onClick={() => onPublishToggle(blog._id, blog.status)}
                    >
                      {blog.status === 'published' ? (
                        <>
                          <XCircle className="h-4 w-4 mr-2 text-destructive" />
                          Unpublish
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                          Publish
                        </>
                      )}
                    </Button>
                  )}

                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Link href={isAdmin ? `/admin/blogs/${blog._id}/edit` : `/editor/blogs/${blog._id}/edit`}>
                           <Edit className="mr-2 h-4 w-4" /> Edit
                        </Link>
                      </DropdownMenuItem>
                      
                      <AlertDialog>
                        <AlertDialogTrigger>
                          <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive">
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently delete the blog <strong>{blog.title}</strong>. This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => onDelete(blog._id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete Blog
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </TableCell>
            </TableRow>
          ))}
          {blogs.length === 0 && (
            <TableRow>
              <TableCell colSpan={isAdmin ? 6 : 5} className="text-center py-12 text-muted-foreground italic">
                No blogs found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
