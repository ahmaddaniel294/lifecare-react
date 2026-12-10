'use client';

import { useEffect, useState } from 'react';

interface FileUploadProps {
  label?: string;
  value: File | null;
  onChange: (file: File | null) => void;
  accept?: string;
  hint?: string;
  error?: string;
  id?: string;
}

export default function FileUpload({
  label = 'Foto',
  value,
  onChange,
  accept = 'image/*',
  hint = 'Format gambar, maksimal 2 MB.',
  error,
  id = 'file-upload',
}: FileUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!value || !value.type.startsWith('image/')) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(value);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center transition-colors hover:border-brand-300 hover:bg-brand-50/40">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt="Pratinjau berkas"
            className="mb-3 h-24 w-24 rounded-lg object-cover ring-1 ring-slate-200"
          />
        ) : (
          <span className="mb-2 text-3xl" aria-hidden>
            📷
          </span>
        )}
        <input
          id={id}
          type="file"
          accept={accept}
          onChange={(event) => onChange(event.target.files?.[0] ?? null)}
          className="block w-full max-w-xs cursor-pointer text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-600 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-brand-700"
        />
        <p className="mt-2 text-xs text-slate-400">
          {value ? value.name : hint}
        </p>
      </div>
      {error ? <p className="mt-1 text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}
