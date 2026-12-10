import type { ReactNode } from 'react';
import Link from 'next/link';
import EmptyState from '@/components/EmptyState';
import { PriorityBadge, StatusBadge } from '@/components/StatusBadge';
import { formatDate } from '@/lib/utils';
import type { Ticket } from '@/lib/types';

interface TicketTableProps {
  tickets: Ticket[];
  hrefBase: string;
  actions?: (ticket: Ticket) => ReactNode;
  emptyText?: string;
}

export default function TicketTable({
  tickets,
  hrefBase,
  actions,
  emptyText,
}: TicketTableProps) {
  if (tickets.length === 0) {
    return (
      <EmptyState
        icon="🎫"
        title="Belum ada tiket"
        description={emptyText ?? 'Tiket yang sesuai filter akan ditampilkan di sini.'}
      />
    );
  }

  return (
    <div className="w-full min-w-0 max-w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
      <div className="max-w-full overflow-x-auto touch-pan-x">
        <table className="min-w-[760px] divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">No. Tiket</th>
              <th className="px-4 py-3 font-semibold">Judul</th>
              <th className="px-4 py-3 font-semibold">Kategori</th>
              <th className="px-4 py-3 font-semibold">Prioritas</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Teknisi</th>
              <th className="px-4 py-3 font-semibold">Dibuat</th>
              {actions ? <th className="px-4 py-3 font-semibold">Aksi</th> : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tickets.map((ticket) => (
              <tr key={ticket.id} className="hover:bg-slate-50/70">
                <td className="whitespace-nowrap px-4 py-3">
                  <Link
                    href={`${hrefBase}/${ticket.id}`}
                    className="font-medium text-brand-600 hover:text-brand-800 hover:underline"
                  >
                    {ticket.ticketNumber}
                  </Link>
                </td>
                <td className="max-w-xs px-4 py-3">
                  <p className="truncate font-medium text-slate-800">{ticket.title}</p>
                  <p className="truncate text-xs text-slate-400">{ticket.customerName || '-'}</p>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {ticket.categoryName || '-'}
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <PriorityBadge priority={ticket.priority} />
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <StatusBadge status={ticket.status} />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                  {ticket.technicianName || '-'}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                  {formatDate(ticket.createdAt)}
                </td>
                {actions ? <td className="px-4 py-3">{actions(ticket)}</td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
