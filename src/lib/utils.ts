import { api } from '@/lib/api';
import type { ReportParams } from '@/lib/types';

export const API_ORIGIN =
  process.env.NEXT_PUBLIC_API_ORIGIN || 'http://localhost:5001';

export function formatDate(value?: string | null): string {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(value?: string | null): string {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function getErrorMessage(error: unknown, fallback = 'Terjadi kesalahan'): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'string' && error) return error;
  return fallback;
}

export function buildQuery(
  params: Record<string, string | number | boolean | undefined | null>,
): string {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value));
    }
  });
  const result = query.toString();
  return result ? `?${result}` : '';
}

/**
 * Download laporan dengan Authorization header. window.open tidak bisa
 * mengirim header, jadi file diambil sebagai blob lalu disimpan di browser.
 */
export async function downloadReport(
  type: 'pdf' | 'excel',
  params: ReportParams = {},
): Promise<void> {
  const query = buildQuery({
    from: params.from,
    to: params.to,
    status: params.status,
    categoryId: params.categoryId,
  });

  const blob = await api.getBlob(`/reports/${type}${query}`);
  const extension = type === 'pdf' ? 'pdf' : 'xlsx';
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = `laporan-pengaduan.${extension}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}

export function initials(name?: string | null): string {
  if (!name) return '?';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}
