'use client';

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { getErrorMessage } from '@/lib/utils';
import BrandLogo from '@/components/BrandLogo';

interface RegisterForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  address: string;
}

const initialForm: RegisterForm = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  phone: '',
  address: '',
};

export default function RegisterPage() {
  const router = useRouter();
  const { register, user, loading: authLoading } = useAuth();
  const [form, setForm] = useState<RegisterForm>(initialForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && user) router.replace('/dashboard');
  }, [authLoading, user, router]);

  const update =
    (field: keyof RegisterForm) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((previous) => ({ ...previous, [field]: event.target.value }));
      setError('');
    };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setError('Nama, email, dan kata sandi wajib diisi.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Format email tidak valid.');
      return;
    }
    if (form.password.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim() || undefined,
        address: form.address.trim() || undefined,
      });
      router.replace('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal mendaftar. Silakan coba lagi.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 [&>span:first-child]:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-lg text-white">📶</span>
            <BrandLogo size="sm" />
          </Link>
          <Link href="/login" className="text-sm font-medium text-brand-600 hover:underline">
            Sudah punya akun? Masuk
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-10">
        <h1 className="text-3xl font-bold text-slate-900">Daftar akun pelanggan</h1>
        <p className="mt-2 text-sm text-slate-600">
          Daftar untuk mengirim pengaduan gangguan WiFi dan memantau statusnya.
        </p>

        {error ? (
          <div className="mt-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
            {error}
          </div>
        ) : null}

        <form onSubmit={onSubmit} className="card mt-6 grid gap-4 sm:grid-cols-2" noValidate>
          <div className="sm:col-span-2">
            <label htmlFor="name" className="label-field">Nama lengkap</label>
            <input id="name" type="text" value={form.name} onChange={update('name')} className="input-field" placeholder="Nama Anda" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="email" className="label-field">Email</label>
            <input id="email" type="email" value={form.email} onChange={update('email')} className="input-field" placeholder="nama@email.com" />
          </div>
          <div>
            <label htmlFor="password" className="label-field">Kata sandi</label>
            <input id="password" type="password" value={form.password} onChange={update('password')} className="input-field" placeholder="Minimal 6 karakter" />
          </div>
          <div>
            <label htmlFor="confirmPassword" className="label-field">Konfirmasi kata sandi</label>
            <input id="confirmPassword" type="password" value={form.confirmPassword} onChange={update('confirmPassword')} className="input-field" placeholder="Ulangi kata sandi" />
          </div>
          <div>
            <label htmlFor="phone" className="label-field">No. telepon <span className="text-slate-400">(opsional)</span></label>
            <input id="phone" type="tel" value={form.phone} onChange={update('phone')} className="input-field" placeholder="08xxxxxxxxxx" />
          </div>
          <div>
            <label htmlFor="address" className="label-field">Alamat <span className="text-slate-400">(opsional)</span></label>
            <input id="address" type="text" value={form.address} onChange={update('address')} className="input-field" placeholder="Alamat pemasangan WiFi" />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary w-full" disabled={submitting}>
              {submitting ? 'Mendaftarkan...' : 'Daftar'}
            </button>
            <p className="mt-3 text-center text-xs text-slate-500">
              Dengan mendaftar, Anda menyetujui penggunaan data untuk layanan LifeCare.
            </p>
          </div>
        </form>
      </main>
    </div>
  );
}
