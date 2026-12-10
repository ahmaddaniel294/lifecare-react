interface LoadingStateProps {
  label?: string;
  fullPage?: boolean;
}

export default function LoadingState({
  label = 'Memuat data...',
  fullPage = false,
}: LoadingStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 text-slate-500 ${
        fullPage ? 'min-h-[60vh]' : 'py-12'
      }`}
      role="status"
      aria-live="polite"
    >
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
