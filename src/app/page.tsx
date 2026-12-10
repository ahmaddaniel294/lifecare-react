import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';

function IconClipboard() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2 1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m9 12 2 2 4-5" />
    </svg>
  );
}

function IconTrack() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l2.5 2.5" />
    </svg>
  );
}

function IconBell() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M14 17h5l-1.4-1.4A2 2 0 0 1 17 14.2V11a5 5 0 1 0-10 0v3.2a2 2 0 0 1-.6 1.4L5 17h5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 17a3 3 0 0 0 6 0" />
    </svg>
  );
}

function IconCheck() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 10.5 3.2 3.2 7.8-7.8" />
    </svg>
  );
}

function IconArrowRight() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 10h12m-5-4 4 4-4 4" />
    </svg>
  );
}

const features = [
  {
    icon: IconClipboard,
    title: 'Lapor dengan Mudah',
    description: 'Sampaikan kendala WiFi Anda dalam beberapa langkah. Tambahkan kategori, prioritas, dan foto agar lebih jelas.',
  },
  {
    icon: IconTrack,
    title: 'Pantau Status Tiket',
    description: 'Lihat perkembangan penanganan secara transparan, dari tiket diterima hingga masalah selesai ditangani.',
  },
  {
    icon: IconBell,
    title: 'Update Lebih Pasti',
    description: 'Dapatkan informasi saat ada pembaruan status, sehingga Anda tidak perlu menebak progres penanganan.',
  },
];

const steps = [
  {
    number: '01',
    title: 'Masuk ke akun',
    description: 'Daftar atau masuk untuk mulai membuat pengaduan.',
  },
  {
    number: '02',
    title: 'Buat pengaduan',
    description: 'Jelaskan gangguan yang terjadi agar tim bisa membantu lebih cepat.',
  },
  {
    number: '03',
    title: 'Pantau penyelesaian',
    description: 'Ikuti status tiket sampai layanan kembali normal.',
  },
];

const timeline = [
  { label: 'Pengaduan diterima', time: '08.15', done: true, active: false },
  { label: 'Teknisi ditugaskan', time: '09.02', done: true, active: false },
  { label: 'Sedang diperbaiki', time: '10.30', done: false, active: true },
  { label: 'Selesai', time: '—', done: false, active: false },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FCFCFD] text-slate-800">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center" aria-label="Beranda LifeCare">
            <BrandLogo size="sm" />
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#fitur" className="transition hover:text-brand-600">Fitur</a>
            <a href="#cara-kerja" className="transition hover:text-brand-600">Cara Kerja</a>
            <Link href="/track" className="transition hover:text-brand-600">Lacak Tiket</Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 sm:px-4"
            >
              Masuk
            </Link>
            <Link href="/register" className="btn-primary px-4 py-2.5 shadow-sm shadow-brand-200/70">
              Daftar
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-slate-200 bg-white">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-20 top-0 h-72 w-72 rounded-full bg-orange-100/70 blur-3xl" />
            <div className="absolute right-0 top-10 h-80 w-80 rounded-full bg-rose-100/60 blur-3xl" />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-50/80 to-transparent" />
          </div>

          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:py-24">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-brand-700">
                <span className="h-2 w-2 rounded-full bg-brand-500" />
                Layanan pengaduan WiFi yang lebih teratur
              </div>

              <h1 className="mt-6 max-w-xl text-4xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-5xl">
                Ada kendala WiFi?
                <span className="mt-2 block text-brand-600">Laporkan dengan mudah.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
                LifeCare membantu Anda menyampaikan gangguan layanan, memantau proses penanganan,
                dan mengetahui status tiket dengan jelas sampai selesai.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/register" className="btn-primary px-6 py-3 text-base shadow-md shadow-brand-200/60">
                  Buat Pengaduan
                  <IconArrowRight />
                </Link>
                <Link href="/track" className="btn-secondary px-6 py-3 text-base">
                  Lacak Tiket
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-600">
                {['Proses pelaporan simpel', 'Status mudah dipantau', 'Riwayat penanganan jelas'].map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                      <IconCheck />
                    </span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Preview card */}
            <div className="relative mx-auto w-full max-w-[520px]">
              <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-orange-100/60 via-white to-rose-100/60 blur-2xl" />
              <div className="relative rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.25)] sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Status Pengaduan</p>
                    <h2 className="mt-2 text-xl font-semibold text-slate-900">Tiket #LC-2026-0182</h2>
                    <p className="mt-1 text-sm text-slate-500">Koneksi internet lambat dan sering putus</p>
                  </div>
                  <span className="inline-flex shrink-0 items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-200">
                    Sedang diproses
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                    <p className="text-xs font-medium text-slate-500">Kategori</p>
                    <p className="mt-1.5 text-sm font-semibold text-slate-800">Gangguan Koneksi</p>
                  </div>
                  <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                    <p className="text-xs font-medium text-slate-500">Prioritas</p>
                    <p className="mt-1.5 text-sm font-semibold text-rose-600">Tinggi</p>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-slate-100 bg-white">
                  <div className="border-b border-slate-100 px-4 py-3">
                    <p className="text-sm font-semibold text-slate-800">Riwayat Progres</p>
                  </div>
                  <div className="space-y-4 px-4 py-4">
                    {timeline.map((item, index) => (
                      <div key={item.label} className="flex items-start gap-3">
                        <div className="flex flex-col items-center">
                          <span
                            className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold ${
                              item.done
                                ? 'bg-emerald-100 text-emerald-700'
                                : item.active
                                  ? 'bg-brand-100 text-brand-700 ring-4 ring-brand-50'
                                  : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            {item.done ? (
                              <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 10.5 3.2 3.2 7.8-7.8" />
                              </svg>
                            ) : (
                              index + 1
                            )}
                          </span>
                          {index < timeline.length - 1 ? (
                            <span className={`mt-1 h-6 w-px ${item.done ? 'bg-emerald-200' : 'bg-slate-200'}`} />
                          ) : null}
                        </div>
                        <div className="flex min-w-0 flex-1 items-start justify-between gap-4 pt-0.5">
                          <div>
                            <p className={`text-sm ${item.active ? 'font-semibold text-slate-900' : item.done ? 'text-slate-700' : 'text-slate-400'}`}>
                              {item.label}
                            </p>
                            {item.active ? <p className="mt-0.5 text-xs text-brand-600">Tim teknisi sedang menangani kendala</p> : null}
                          </div>
                          <span className="shrink-0 text-xs text-slate-400">{item.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="fitur" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">Kenapa LifeCare</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Dibuat agar lebih nyaman digunakan
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Tampilan sederhana, alur jelas, dan informasi yang mudah dipahami untuk pelanggan.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="group rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-orange-100 hover:shadow-[0_16px_35px_-20px_rgba(234,88,12,0.35)]"
                >
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-brand-600 ring-1 ring-orange-100">
                    <Icon />
                  </div>
                  <h3 className="mt-5 text-xl font-semibold tracking-tight text-slate-900">{feature.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Steps */}
        <section id="cara-kerja" className="border-y border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">Cara Kerja</p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  Alur yang sederhana dari awal sampai selesai
                </h2>
                <p className="mt-4 max-w-md text-base leading-7 text-slate-600">
                  Tidak perlu proses rumit. Cukup buat pengaduan, lalu pantau perkembangannya langsung dari sistem.
                </p>

                <div className="mt-8 rounded-2xl border border-orange-100 bg-orange-50/60 p-5">
                  <p className="text-sm font-semibold text-slate-900">Butuh cek tiket yang sudah dibuat?</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">Anda bisa melacak status tiket kapan saja tanpa bingung.</p>
                  <Link href="/track" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-800">
                    Lacak tiket sekarang
                    <IconArrowRight />
                  </Link>
                </div>
              </div>

              <div className="grid gap-4">
                {steps.map((step) => (
                  <div key={step.number} className="flex gap-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-sm font-bold text-brand-600 shadow-sm ring-1 ring-slate-200">
                      {step.number}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">{step.title}</h3>
                      <p className="mt-1.5 text-sm leading-7 text-slate-600">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-700 via-brand-600 to-orange-500 px-6 py-12 text-white shadow-xl shadow-brand-200/50 sm:px-10 lg:px-14">
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
              <div className="absolute bottom-0 left-0 h-40 w-40 rounded-full bg-orange-200/20 blur-2xl" />
            </div>
            <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-orange-100">LifeCare Support</p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                  Bantu kendala WiFi ditangani lebih cepat
                </h2>
                <p className="mt-4 max-w-xl text-base leading-7 text-orange-50/90">
                  Sampaikan laporan Anda sekarang, lalu pantau perkembangannya dengan mudah dalam satu tempat.
                </p>
              </div>
              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-brand-700 transition hover:bg-orange-50"
                >
                  Mulai Sekarang
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
                >
                  Masuk
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <BrandLogo size="sm" />
            <div>
              <p className="text-sm font-medium text-slate-700">LifeCare</p>
              <p className="text-sm text-slate-500">Sistem pengaduan layanan WiFi.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
            <Link href="/track" className="transition hover:text-brand-600">Lacak Tiket</Link>
            <Link href="/login" className="transition hover:text-brand-600">Masuk</Link>
            <Link href="/register" className="transition hover:text-brand-600">Daftar</Link>
            <span className="text-slate-300">|</span>
            <span>© {new Date().getFullYear()} LifeCare</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
