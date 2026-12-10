import type { Priority, Role, TicketStatus } from '@/lib/types';

export const TOKEN_KEY = 'lifecare_token';
export const USER_KEY = 'lifecare_user';

export const statusLabels: Record<TicketStatus, string> = {
  open: 'Menunggu',
  assigned: 'Ditugaskan',
  in_progress: 'Diproses',
  resolved: 'Selesai',
  closed: 'Ditutup',
  rejected: 'Ditolak',
};

export const statusStyles: Record<TicketStatus, string> = {
  open: 'bg-blue-50 text-blue-700 ring-blue-200',
  assigned: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  in_progress: 'bg-amber-50 text-amber-700 ring-amber-200',
  resolved: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  closed: 'bg-slate-100 text-slate-600 ring-slate-200',
  rejected: 'bg-rose-50 text-rose-700 ring-rose-200',
};

export const priorityLabels: Record<Priority, string> = {
  low: 'Rendah',
  medium: 'Sedang',
  high: 'Tinggi',
};

export const priorityStyles: Record<Priority, string> = {
  low: 'bg-slate-50 text-slate-600 ring-slate-200',
  medium: 'bg-sky-50 text-sky-700 ring-sky-200',
  high: 'bg-rose-50 text-rose-700 ring-rose-200',
};

export const ticketStatuses: TicketStatus[] = [
  'open',
  'assigned',
  'in_progress',
  'resolved',
  'closed',
  'rejected',
];

export const priorities: Priority[] = ['low', 'medium', 'high'];

export const roleLabels: Record<Role, string> = {
  admin: 'Administrator',
  technician: 'Teknisi',
  customer: 'Pelanggan',
};

export const navByRole: Record<
  Role,
  Array<{ href: string; label: string; icon: string }>
> = {
  customer: [
    { href: '/customer/dashboard', label: 'Ringkasan', icon: '🏠' },
    { href: '/customer/tickets', label: 'Pengaduan Saya', icon: '🎫' },
    { href: '/customer/tickets/new', label: 'Buat Pengaduan', icon: '➕' },
    { href: '/notifications', label: 'Notifikasi', icon: '🔔' },
    { href: '/profile', label: 'Profil', icon: '👤' },
  ],
  technician: [
    { href: '/technician/dashboard', label: 'Ringkasan', icon: '🏠' },
    { href: '/technician/tasks', label: 'Tugas Saya', icon: '🛠️' },
    { href: '/notifications', label: 'Notifikasi', icon: '🔔' },
    { href: '/profile', label: 'Profil', icon: '👤' },
  ],
  admin: [
    { href: '/admin/dashboard', label: 'Ringkasan', icon: '🏠' },
    { href: '/admin/tickets', label: 'Semua Tiket', icon: '🎫' },
    { href: '/admin/customers', label: 'Pelanggan', icon: '👥' },
    { href: '/admin/technicians', label: 'Teknisi', icon: '🧑‍🔧' },
    { href: '/admin/categories', label: 'Kategori', icon: '🏷️' },
    { href: '/admin/reports', label: 'Laporan', icon: '📊' },
    { href: '/feedback', label: 'Feedback', icon: '⭐' },
    { href: '/notifications', label: 'Notifikasi', icon: '🔔' },
    { href: '/profile', label: 'Profil', icon: '👤' },
  ],
};
