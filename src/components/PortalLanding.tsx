import React, { useState } from 'react';
import { ArrowRight, ChevronRight, Moon, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PrintStudioCanvas } from '../three/PrintStudioCanvas';
import type { PrintFinishMode } from '../three/models';
import { PrintKampusLogo, PrintKampusMarkSvg, PrintTypeIcon } from './BrandMark';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Unggah & Atur Spesifikasi',
    desc: 'Pilih ukuran kertas (A4, F4, A3), warna hitam putih atau berwarna, jumlah salinan, dan opsi jilid secara presisi.',
  },
  {
    step: '02',
    title: 'Diproses Mitra Percetakan',
    desc: 'Mitra menerima pesanan dari antrean real-time, mencetak sesuai instruksi, dan memperbarui status pengerjaan bertahap.',
  },
  {
    step: '03',
    title: 'Siap Diambil di Kampus',
    desc: 'Dapatkan pembaruan langsung saat dokumen siap diambil tanpa perlu menunggu lama di lokasi percetakan.',
  },
];

export const PortalLanding: React.FC = () => {
  const { navigatePortal, isDark, toggleDark, publicMitras, publicServices } = useApp();
  const [finishMode, setFinishMode] = useState<PrintFinishMode>('spiral');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <button
            type="button"
            onClick={() => navigatePortal('home')}
            className="cursor-pointer shrink-0"
            aria-label="PRINT KAMPUS Beranda"
          >
            <PrintKampusLogo size="sm" />
          </button>

          <nav aria-label="Portal Aktor" className="hidden md:flex items-center gap-7">
            <button
              type="button"
              onClick={() => navigatePortal('user')}
              className="py-1.5 text-sm font-semibold text-slate-600 hover:text-[#082567] dark:text-slate-300 dark:hover:text-sky-400 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              Portal User
            </button>
            <button
              type="button"
              onClick={() => navigatePortal('mitra')}
              className="py-1.5 text-sm font-semibold text-slate-600 hover:text-emerald-600 dark:text-slate-300 dark:hover:text-emerald-400 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              Portal Mitra
            </button>
            <button
              type="button"
              onClick={() => navigatePortal('admin')}
              className="py-1.5 text-sm font-semibold text-slate-600 hover:text-amber-600 dark:text-slate-300 dark:hover:text-amber-400 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              Portal Admin
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleDark}
              aria-label={isDark ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap'}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isDark ? 'Terang' : 'Gelap'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigatePortal('user')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#082567] hover:bg-[#0c3287] dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <span>Masuk User</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-12">
        {/* Split Above-the-Fold Hero: Clear Role Entry on Left + Interactive 3D Studio on Right */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left: Brand Focus & Immediate 3-Portal Gateway */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3.5">
                <PrintKampusMarkSvg className="w-12 h-12 sm:w-14 sm:h-14" />
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#082567] dark:text-white text-balance">
                  PRINT KAMPUS
                </h1>
              </div>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Platform pemesanan cetak dokumen kampus dengan studio pratinjau 3D serta portal terpisah untuk Mahasiswa, Mitra Percetakan, dan Admin Platform.
              </p>

              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                <span>{publicMitras.length} Mitra Terdaftar</span>
                <span aria-hidden="true">·</span>
                <span>{publicServices.length} Layanan Aktif</span>
              </div>
            </div>

            {/* Direct Portal Switcher List (Zero Confusion, Always Above the Fold) */}
            <div className="space-y-2.5" aria-label="Pilih Portal Akses">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                Pilih Portal Sesuai Peran Anda
              </p>

              <button
                type="button"
                onClick={() => navigatePortal('user')}
                className="w-full pk-surface-card rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-sky-500 dark:hover:border-sky-500 p-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 flex items-center justify-center shrink-0">
                    <PrintTypeIcon iconType="user" className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      Portal User (Mahasiswa)
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      Masuk Google · Pesan cetak, lacak status, dan lapor kendala
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-sky-600 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => navigatePortal('mitra')}
                className="w-full pk-surface-card rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-500 p-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center shrink-0">
                    <PrintTypeIcon iconType="mitra" className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      Portal Mitra Percetakan
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      Masuk Google Mitra · Proses antrean, atur tarif, dan cairkan saldo
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => navigatePortal('admin')}
                className="w-full pk-surface-card rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-amber-500 dark:hover:border-amber-500 p-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 flex items-center justify-center shrink-0">
                    <PrintTypeIcon iconType="admin" className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      Portal Admin Platform
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      Masuk Google Admin · Atur komisi %, kelola mitra &amp; CRUD
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-amber-600 shrink-0" />
              </button>
            </div>
          </div>

          {/* Right: 3D Studio Viewport */}
          <div className="lg:col-span-7 pk-hero-shell rounded-3xl border border-sky-500/20 p-2.5 sm:p-3 shadow-2xl flex flex-col justify-center">
            <PrintStudioCanvas
              finishMode={finishMode}
              onFinishModeChange={setFinishMode}
              isDark={isDark}
              onQuickOrder={() => navigatePortal('user')}
              heightClass="h-[380px] sm:h-[430px] lg:h-[470px]"
            />
          </div>
        </section>

        {/* Clean 3-Step Flow Section */}
        <section aria-labelledby="workflow-heading" className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h2
                id="workflow-heading"
                className="text-xl font-bold text-slate-900 dark:text-white"
              >
                Alur Cetak Terstruktur
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Tiga tahap sederhana dari unggah dokumen hingga pengambilan di sekitar kampus.
              </p>
            </div>
            <span className="text-xs font-mono-num font-semibold text-[#082567] dark:text-sky-400">
              PDF → PRINT → PICK UP
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="pk-surface-card rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 space-y-2.5"
              >
                <span className="text-xs font-mono-num font-bold text-sky-600 dark:text-sky-400">
                  {item.step}.
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <PrintKampusLogo size="sm" />
          <p>Portal Terpisah: User · Mitra Percetakan · Admin Platform</p>
        </div>
      </footer>
    </div>
  );
};
