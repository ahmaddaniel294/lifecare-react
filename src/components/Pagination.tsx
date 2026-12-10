interface PaginationProps {
  page: number;
  pages: number;
  total?: number;
  limit?: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  page,
  pages,
  total,
  limit,
  onPageChange,
}: PaginationProps) {
  if (pages <= 1) return null;

  const from = total !== undefined && limit ? (page - 1) * limit + 1 : 0;
  const to = total !== undefined && limit ? Math.min(page * limit, total) : 0;

  return (
    <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="text-xs text-slate-500">
        {total !== undefined ? `Menampilkan ${from}-${to} dari ${total} data` : `Halaman ${page}/${pages}`}
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          ‹ Sebelumnya
        </button>
        <span className="px-3 text-sm font-medium text-slate-700">
          {page} / {pages}
        </span>
        <button
          type="button"
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Berikutnya ›
        </button>
      </div>
    </div>
  );
}
