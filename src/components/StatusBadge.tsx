import { priorityLabels, priorityStyles, statusLabels, statusStyles } from '@/lib/constants';
import type { Priority, TicketStatus } from '@/lib/types';

export function StatusBadge({ status }: { status: TicketStatus }) {
  const label = statusLabels[status] ?? status;
  const style = statusStyles[status] ?? 'bg-slate-100 text-slate-600 ring-slate-200';

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${style}`}
    >
      {label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  const label = priorityLabels[priority] ?? priority;
  const style = priorityStyles[priority] ?? 'bg-slate-50 text-slate-600 ring-slate-200';

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${style}`}
    >
      {label}
    </span>
  );
}

export default StatusBadge;
