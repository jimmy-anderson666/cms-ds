import { Badge } from '@/components/ui/badge';

interface BlogStatusBadgeProps {
  status: 'draft' | 'pending_review' | 'published';
}

export function BlogStatusBadge({ status }: BlogStatusBadgeProps) {
  const variants = {
    draft: { label: 'Draft', className: 'bg-slate-100 text-slate-600 hover:bg-slate-100' },
    pending_review: { label: 'Pending Review', className: 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100' },
    published: { label: 'Published', className: 'bg-green-100 text-green-700 hover:bg-green-100' },
  };

  const { label, className } = variants[status];

  return (
    <Badge variant="secondary" className={className}>
      {label}
    </Badge>
  );
}
