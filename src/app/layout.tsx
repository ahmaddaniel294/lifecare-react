import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import AuthProvider from '@/components/AuthProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'LifeCare | Pengaduan Layanan WiFi',
  description: 'Sistem pengaduan dan penanganan gangguan layanan internet WiFi.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
