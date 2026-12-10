'use client';

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { getErrorMessage } from '@/lib/utils';
import BrandLogo from '@/components/BrandLogo';
import type { LoginPayload } from '@/lib/types';

export default function LoginPage() {
  const router = useRouter();
  const { login, user, loading: authLoading } = useAuth();
  const [form, setForm] = useState<LoginPayload>({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && user) router.replace('/dashboard');
  }, [authLoading, user, router]);

  const update =
    (field: keyof LoginPayload) => (event: ChangeEvent<HTMLInputElement>) => {
      setForm((previous) => ({ ...previous, [field]: event.target.value }));
      setError('');
    };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!form.email.trim() || !form.password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Format email tidak valid.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: form.email.trim(), password: form.password });
      router.replace('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal masuk. Periksa email dan kata sandi Anda.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <div className="hidden w-1/2 flex-col justify-between bg-gradient-to-br from-red-700 via-brand-700 to-brand-500 p-12 text-white lg:flex">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold [&>span:first-child]:hidden">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/15">📶</span>
          <BrandLogo size="lg" darkText={false} />
        </Link>
        <div>
          <h1 className="text-4xl font-bold leading-tight">
            Selamat datang kembali di sistem pengaduan WiFi.
          </h1>
          <p className="mt-4 max-w-md text-brand-100">
            Kelola tiket, pantau progres perbaikan, dan berikan layanan terbaik kepada pelanggan.
          </p>
        </div>
        <p className="text-sm text-white/60">© {new Date().getFullYear()} LifeCare</p>
      </div>

      <div className="flex w-full items-center justify-center px-4 py-12 lg:w-1/2">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-8 flex items-center gap-2 lg:hidden [&>span:first-child]:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-lg text-white">📶</span>
            <BrandLogo size="sm" />
          </Link>

          <h2 className="text-3xl font-bold text-slate-900">Masuk ke akun</h2>
          <p className="mt-2 text-sm text-slate-500">Gunakan email dan kata sandi yang telah terdaftar.</p>

          {error ? (
            <div className="mt-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
              {error}
            </div>
          ) : null}

          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="label-field">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={update('email')}
                placeholder="nama@email.com"
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="password" className="label-field">Kata sandi</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={form.password}
                onChange={update('password')}
                placeholder="••••••••"
                className="input-field"
              />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={submitting}>
              {submitting ? 'Memproses...' : 'Masuk'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Belum punya akun?{' '}
            <Link href="/register" className="font-semibold text-brand-600 hover:underline">Daftar sekarang</Link>
          </p>
          <p className="mt-3 text-center text-sm">
            <Link href="/track" className="text-slate-500 hover:text-brand-600 hover:underline">
              Lacak tiket tanpa login →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
