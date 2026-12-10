'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import { useAuth } from '@/components/AuthProvider';
import { getErrorMessage, initials } from '@/lib/utils';
import { roleLabels } from '@/lib/constants';

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const emptyForm: PasswordForm = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

function ProfileContent() {
  const { user, refreshMe, changePassword } = useAuth();
  const [form, setForm] = useState<PasswordForm>(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    void refreshMe().catch(() => undefined);
  }, [refreshMe]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!form.currentPassword || !form.newPassword) {
      setError('Kata sandi saat ini dan kata sandi baru wajib diisi.');
      return;
    }
    if (form.newPassword.length < 6) {
      setError('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    setSaving(true);
    try {
      await changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setForm(emptyForm);
      setSuccess('Kata sandi berhasil diubah.');
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal mengubah kata sandi.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout title="Profil Saya" subtitle="Lihat informasi akun dan ubah kata sandi Anda.">
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card">
          <h2 className="text-lg font-semibold text-slate-900">Informasi akun</h2>
          <div className="mt-5 flex items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-xl font-bold text-brand-700">
              {initials(user?.name)}
            </span>
            <div>
              <p className="text-xl font-semibold text-slate-900">{user?.name || '-'}</p>
              <p className="text-sm text-slate-500">{user ? roleLabels[user.role] : '-'}</p>
            </div>
          </div>
          <dl className="mt-6 space-y-4 border-t border-slate-100 pt-5 text-sm">
            <div><dt className="text-xs text-slate-500">Email</dt><dd className="mt-1 font-medium text-slate-800">{user?.email || '-'}</dd></div>
            <div><dt className="text-xs text-slate-500">No. telepon</dt><dd className="mt-1 font-medium text-slate-800">{user?.phone || '-'}</dd></div>
            <div><dt className="text-xs text-slate-500">Alamat</dt><dd className="mt-1 font-medium text-slate-800">{user?.address || '-'}</dd></div>
            <div><dt className="text-xs text-slate-500">ID pengguna</dt><dd className="mt-1 font-mono text-xs text-slate-500">{user?.id || '-'}</dd></div>
          </dl>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-slate-900">Ubah kata sandi</h2>
          {error ? (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
              {error}
            </div>
          ) : null}
          {success ? (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700" role="status">
              {success}
            </div>
          ) : null}
          <form onSubmit={onSubmit} className="mt-4 space-y-4" noValidate>
            <div>
              <label htmlFor="currentPassword" className="label-field">Kata sandi saat ini</label>
              <input
                id="currentPassword"
                type="password"
                autoComplete="current-password"
                value={form.currentPassword}
                onChange={(event) => setForm({ ...form, currentPassword: event.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="newPassword" className="label-field">Kata sandi baru</label>
              <input
                id="newPassword"
                type="password"
                autoComplete="new-password"
                value={form.newPassword}
                onChange={(event) => setForm({ ...form, newPassword: event.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="confirmPassword" className="label-field">Konfirmasi kata sandi baru</label>
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })}
                className="input-field"
              />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan Kata Sandi'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute allowedRoles={['admin', 'technician', 'customer']}>
      <ProfileContent />
    </ProtectedRoute>
  );
}
