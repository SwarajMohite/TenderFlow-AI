import { BidStatus, TenderStatus } from '@/types';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: TenderStatus | BidStatus;
  className?: string;
}

const statusConfig: Record<TenderStatus | BidStatus, { label: string; className: string }> = {
  draft: {
    label: 'Draft',
    className: 'bg-muted text-muted-foreground border-muted',
  },
  active: {
    label: 'Active',
    className: 'bg-primary/10 text-primary border-primary/20',
  },
  closed: {
    label: 'Closed',
    className: 'bg-secondary/20 text-secondary-foreground border-secondary/30',
  },
  approved: {
    label: 'Approved',
    className: 'bg-green-100 text-green-700 border-green-200',
  },
  submitted: {
    label: 'Submitted',
    className: 'bg-blue-100 text-blue-700 border-blue-200',
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-destructive/10 text-destructive border-destructive/20',
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <Badge
      variant="outline"
      className={cn('font-medium', config.className, className)}
    >
      {config.label}
    </Badge>
  );
}
