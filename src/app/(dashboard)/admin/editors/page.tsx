'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Users, Search } from 'lucide-react';
import { EditorTable } from '@/components/editors/EditorTable';
import { EditorForm } from '@/components/editors/EditorForm';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { IUser } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminEditorsPage() {
  const [editors, setEditors] = useState<IUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEditor, setEditingEditor] = useState<IUser | undefined>();

  const fetchEditors = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/editors');
      const data = await res.json();
      setEditors(data);
    } catch (error) {
      toast.error('Failed to fetch editors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEditors();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/editors/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Editor deleted successfully');
        fetchEditors();
      } else {
        throw new Error('Deletion failed');
      }
    } catch (error) {
      toast.error('Failed to delete editor');
    }
  };

  const handleEdit = (editor: IUser) => {
    setEditingEditor(editor);
    setIsDialogOpen(true);
  };

  const filteredEditors = editors.filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Editor Management</h1>
          <p className="text-muted-foreground">Manage accounts for your editorial team.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) setEditingEditor(undefined);
        }}>
          <DialogTrigger>
            <Button className="gap-2 h-10">
              <Plus className="h-4 w-4" /> Add New Editor
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{editingEditor ? 'Edit Editor' : 'Register New Editor'}</DialogTitle>
            </DialogHeader>
            <EditorForm
              initialData={editingEditor}
              onSubmit={() => {
                setIsDialogOpen(false);
                setEditingEditor(undefined);
                fetchEditors();
              }}
              onCancel={() => {
                setIsDialogOpen(false);
                setEditingEditor(undefined);
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-2 max-w-sm">
        <div className="relative w-full">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search editors..."
            className="pl-9 h-10 border-slate-200 focus:ring-primary/20"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <EditorTable 
          editors={filteredEditors} 
          onEdit={handleEdit} 
          onDelete={handleDelete} 
        />
      )}
    </div>
  );
}
