import type { ReactNode } from 'react';

type Tone = 'blue' | 'green' | 'amber' | 'rose' | 'indigo' | 'slate';

const tones: Record<Tone, { icon: string; text: string }> = {
  blue: { icon: 'bg-brand-50 text-brand-600', text: 'text-brand-700' },
  green: { icon: 'bg-emerald-50 text-emerald-600', text: 'text-emerald-700' },
  amber: { icon: 'bg-amber-50 text-amber-600', text: 'text-amber-700' },
  rose: { icon: 'bg-rose-50 text-rose-600', text: 'text-rose-700' },
  indigo: { icon: 'bg-indigo-50 text-indigo-600', text: 'text-indigo-700' },
  slate: { icon: 'bg-slate-100 text-slate-600', text: 'text-slate-700' },
};

interface StatCardProps {
  label: string;
  value: number | string;
  icon?: string;
  tone?: Tone;
  hint?: ReactNode;
}

export default function StatCard({
  label,
  value,
  icon = '📊',
  tone = 'blue',
  hint,
}: StatCardProps) {
  const style = tones[tone];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className={`mt-2 text-3xl font-bold tracking-tight ${style.text}`}>{value}</p>
          {hint ? <div className="mt-1 text-xs text-slate-400">{hint}</div> : null}
        </div>
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-xl ${style.icon}`}
          aria-hidden
        >
          {icon}
        </span>
      </div>
    </div>
  );
}
