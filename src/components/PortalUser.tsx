import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Edit3,
  LogOut,
  Moon,
  Printer,
  Search,
  Star,
  Sun,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PrintStudioCanvas } from '../three/PrintStudioCanvas';
import type { PrintFinishMode } from '../three/models';
import type { Order, OrderStatus } from '../types/printkampus';
import { BINDING_LABELS, formatRupiah } from '../utils/pricing';
import { PrintKampusLogo, PrintKampusMarkSvg, PrintTypeIcon } from './BrandMark';
import { CreateOrderModal, type OrderPresetDraft } from './CreateOrderModal';
import { KatalogTarif } from './KatalogTarif';
import { OrderTrackerModal } from './OrderTrackerModal';
import { ReportIssueModal } from './ReportIssueModal';
import { IssueStatusText, OrderStatusText } from './StatusLabel';

type UserSection = 'beranda' | 'katalog' | 'kendala';

const STATUS_FILTERS: { id: 'all' | OrderStatus; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'menunggu_konfirmasi', label: 'Menunggu' },
  { id: 'diproses', label: 'Dicetak' },
  { id: 'siap_diambil', label: 'Siap Diambil' },
  { id: 'selesai', label: 'Selesai' },
];

export const PortalUser: React.FC = () => {
  const {
    navigatePortal,
    isDark,
    toggleDark,
    publicMitras,
    publicServices,
    userUid,
    userProfile,
    userOrders,
    userTickets,
    loginUserWithGoogle,
    logoutUser,
    updateUserProfile,
    updateUserTicket,
    deleteUserTicket,
  } = useApp();

  const [section, setSection] = useState<UserSection>('beranda');
  const [finishMode, setFinishMode] = useState<PrintFinishMode>('spiral');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [authLoading, setAuthLoading] = useState(false);

  // Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [orderPreset, setOrderPreset] = useState<OrderPresetDraft | null>(null);
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);
  const [reportingOrder, setReportingOrder] = useState<Order | null>(null);

  // Profile editor
  const [editingProfile, setEditingProfile] = useState(false);
  const [profName, setProfName] = useState('');
  const [profNim, setProfNim] = useState('');
  const [profFaculty, setProfFaculty] = useState('');
  const [profPhone, setProfPhone] = useState('');

  // Ticket edit
  const [editingTicketId, setEditingTicketId] = useState<string | null>(null);
  const [editTicketDesc, setEditTicketDesc] = useState('');
  const [editTicketCat, setEditTicketCat] = useState('lainnya');

  const orderCounts = useMemo(() => {
    const active = userOrders.filter(
      (o) => o.status !== 'selesai' && o.status !== 'dibatalkan',
    ).length;
    const ready = userOrders.filter((o) => o.status === 'siap_diambil').length;
    return { active, ready, total: userOrders.length };
  }, [userOrders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return userOrders.filter((o) => {
      const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
      const matchesQuery =
        !q ||
        o.orderNumber.toLowerCase().includes(q) ||
        o.documentTitle.toLowerCase().includes(q) ||
        o.mitraName.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [userOrders, searchQuery, statusFilter]);

  const handleGoogleLogin = async () => {
    setAuthLoading(true);
    await loginUserWithGoogle();
    setAuthLoading(false);
  };

  const openCreateModal = (preset?: OrderPresetDraft) => {
    if (!userUid) {
      void handleGoogleLogin();
      return;
    }
    setEditingOrder(null);
    setOrderPreset(preset ?? null);
    setCreateOpen(true);
  };

  const openEditModal = (order: Order) => {
    setOrderPreset(null);
    setEditingOrder(order);
    setCreateOpen(true);
  };

  const openProfileForm = () => {
    if (!userProfile) return;
    setProfName(userProfile.name);
    setProfNim(userProfile.nim);
    setProfFaculty(userProfile.faculty);
    setProfPhone(userProfile.phone);
    setEditingProfile(true);
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await updateUserProfile({
      name: profName.trim(),
      nim: profNim.trim(),
      faculty: profFaculty.trim(),
      phone: profPhone.trim(),
    });
    if (ok) setEditingProfile(false);
  };

  const anyModalOpen = createOpen || trackingOrder !== null || reportingOrder !== null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Strict 3-Zone Portal User Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-6">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigatePortal('home')}
              aria-label="Kembali ke beranda pilihan portal"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSection('beranda')}
              className="cursor-pointer shrink-0"
              aria-label="PRINT KAMPUS User Beranda"
            >
              <PrintKampusLogo size="sm" portalRole="user" />
            </button>
          </div>

          <nav aria-label="Navigasi Portal User" className="hidden md:flex items-center gap-6">
            {(
              [
                ['beranda', 'Pesanan & Mitra'],
                ['katalog', 'Katalog Tarif'],
                ['kendala', `Tiket Kendala (${userTickets.length})`],
              ] as [UserSection, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSection(id)}
                className={`py-1.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  section === id
                    ? 'border-[#082567] text-[#082567] dark:text-sky-400 dark:border-sky-400'
                    : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleDark}
              aria-label={isDark ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap'}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {userUid ? (
              <>
                <button
                  type="button"
                  onClick={() => openCreateModal()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 sm:px-4 rounded-xl bg-[#082567] hover:bg-[#0c3287] dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Pesan Cetak</span>
                </button>
                <button
                  type="button"
                  onClick={() => void logoutUser()}
                  aria-label="Keluar akun Google"
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Keluar</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={authLoading}
                className="inline-flex items-center gap-1.5 px-3 py-2 sm:px-4 rounded-xl bg-[#082567] hover:bg-[#0c3287] dark:bg-sky-600 dark:hover:bg-sky-500 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="sm:hidden">{authLoading ? 'Menghubungkan...' : 'Masuk Google'}</span>
                <span className="hidden sm:inline">{authLoading ? 'Menghubungkan...' : 'Masuk dengan Google'}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        {/* Mobile Section Switcher */}
        <div className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-1">
          {(
            [
              ['beranda', 'Pesanan & Mitra'],
              ['katalog', 'Katalog Tarif'],
              ['kendala', `Kendala (${userTickets.length})`],
            ] as [UserSection, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                section === id
                  ? 'bg-[#082567] dark:bg-sky-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {section === 'beranda' && (
          <div className="space-y-8">
            {/* Workspace Top Grid: Student Account/Quick Order on Left + Live 3D Print Preview on Right */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-between gap-4">
                {!userUid ? (
                  <div className="pk-surface-card rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                    <div className="flex items-center gap-3.5">
                      <PrintKampusMarkSvg className="w-12 h-12" />
                      <div>
                        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
                          Portal Mahasiswa
                        </h1>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Login Google · Pesan & Lacak Dokumen
                        </p>
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Masuk dengan akun Google untuk mengunggah file cetak, memilih mitra percetakan terdekat, memantau progres cetak, dan melaporkan kendala.
                    </p>
                    <button
                      type="button"
                      onClick={handleGoogleLogin}
                      disabled={authLoading}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#082567] hover:bg-[#0c3287] dark:bg-sky-600 dark:hover:bg-sky-500 disabled:opacity-50 text-white text-sm font-semibold whitespace-nowrap cursor-pointer"
                    >
                      <UserCheck className="w-4 h-4" />
                      <span>{authLoading ? 'Menghubungkan...' : 'Masuk dengan Google'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="pk-surface-card rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {userProfile?.photoUrl ? (
                          <img
                            src={userProfile.photoUrl}
                            alt={userProfile.name}
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-full bg-[#082567] text-white flex items-center justify-center font-bold text-sm shrink-0">
                            {userProfile?.name?.slice(0, 1).toUpperCase() ?? 'U'}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h1 className="text-base font-extrabold text-slate-900 dark:text-white truncate">
                            {userProfile?.name}
                          </h1>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {userProfile?.email}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                            NIM: {userProfile?.nim || 'Belum diisi'} ·{' '}
                            {userProfile?.faculty || 'Fakultas belum diisi'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={openProfileForm}
                        aria-label="Lengkapi Profil Mahasiswa"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Profil</span>
                      </button>
                    </div>

                    {editingProfile && (
                      <form
                        onSubmit={saveProfile}
                        className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800"
                      >
                        <input
                          type="text"
                          required
                          value={profName}
                          onChange={(e) => setProfName(e.target.value)}
                          placeholder="Nama Lengkap"
                          aria-label="Nama Lengkap"
                          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                        />
                        <input
                          type="text"
                          value={profNim}
                          onChange={(e) => setProfNim(e.target.value)}
                          placeholder="NIM"
                          aria-label="NIM"
                          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono-num"
                        />
                        <input
                          type="text"
                          value={profFaculty}
                          onChange={(e) => setProfFaculty(e.target.value)}
                          placeholder="Fakultas / Jurusan"
                          aria-label="Fakultas"
                          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                        />
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={profPhone}
                            onChange={(e) => setProfPhone(e.target.value)}
                            placeholder="No. WhatsApp"
                            aria-label="Nomor WhatsApp"
                            className="flex-1 min-w-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono-num"
                          />
                          <button
                            type="submit"
                            className="px-3 py-2 rounded-xl bg-[#082567] text-white text-xs font-semibold shrink-0 cursor-pointer"
                          >
                            Simpan
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Clean 4-Metric Hairline Strip */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
                      <div className="py-1">
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Berjalan</p>
                        <p className="text-lg font-bold font-mono-num text-[#082567] dark:text-sky-400">
                          {orderCounts.active}
                        </p>
                      </div>
                      <div className="py-1">
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Siap Ambil</p>
                        <p className="text-lg font-bold font-mono-num text-emerald-600 dark:text-emerald-400">
                          {orderCounts.ready}
                        </p>
                      </div>
                      <div className="py-1">
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Total Order</p>
                        <p className="text-lg font-bold font-mono-num">{orderCounts.total}</p>
                      </div>
                      <div className="py-1">
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Tiket</p>
                        <p className="text-lg font-bold font-mono-num">{userTickets.length}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Quick Preset Selector Cards */}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    Pesan Cepat Berdasarkan Jenis Cetak
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5">
                    <div className="pk-surface-card rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <PrintTypeIcon iconType="bw" className="w-5 h-5" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            Hitam Putih (B/W)
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            Diktat, makalah & draf hemat
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setFinishMode('bw')}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          3D
                        </button>
                        <button
                          type="button"
                          onClick={() => openCreateModal({ colorType: 'bw', binding: 'none' })}
                          className="px-3 py-1 rounded-lg bg-[#082567] hover:bg-[#0c3287] dark:bg-sky-600 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Pesan
                        </button>
                      </div>
                    </div>

                    <div className="pk-surface-card rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <PrintTypeIcon iconType="color" className="w-5 h-5" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            Berwarna (CLR)
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            Grafik penelitian, poster & slide
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setFinishMode('color')}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          3D
                        </button>
                        <button
                          type="button"
                          onClick={() => openCreateModal({ colorType: 'color', binding: 'none' })}
                          className="px-3 py-1 rounded-lg bg-[#082567] hover:bg-[#0c3287] dark:bg-sky-600 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Pesan
                        </button>
                      </div>
                    </div>

                    <div className="pk-surface-card rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <PrintTypeIcon iconType="hardcover" className="w-5 h-5" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            Paket Jilid Lengkap (JLD)
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            Spiral kawat & hardcover skripsi
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setFinishMode('hardcover')}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          3D
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            openCreateModal({ colorType: 'mixed', binding: 'hardcover' })
                          }
                          className="px-3 py-1 rounded-lg bg-[#082567] hover:bg-[#0c3287] dark:bg-sky-600 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Pesan
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Live 3D Print Studio Preview */}
              <div className="lg:col-span-7 pk-hero-shell rounded-3xl border border-sky-500/20 p-2.5 sm:p-3 shadow-xl flex flex-col justify-center">
                <PrintStudioCanvas
                  finishMode={finishMode}
                  onFinishModeChange={setFinishMode}
                  paused={anyModalOpen}
                  isDark={isDark}
                  heightClass="h-[340px] sm:h-[380px] lg:h-[420px]"
                  onQuickOrder={(mode) => {
                    if (mode === 'bw') openCreateModal({ colorType: 'bw', binding: 'none' });
                    else if (mode === 'color') openCreateModal({ colorType: 'color', binding: 'none' });
                    else if (mode === 'spiral')
                      openCreateModal({ colorType: 'mixed', binding: 'spiral_kawat' });
                    else openCreateModal({ colorType: 'bw', binding: 'hardcover' });
                  }}
                />
              </div>
            </section>

            {/* User Orders History (if logged in) */}
            {userUid && (
              <section aria-labelledby="order-history-heading" className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2
                      id="order-history-heading"
                      className="text-lg font-bold text-slate-900 dark:text-white"
                    >
                      Riwayat & Pelacakan Pesanan Saya
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono-num font-semibold">{orderCounts.active}</span>{' '}
                      pesanan berjalan ·{' '}
                      <span className="font-mono-num font-semibold">{orderCounts.total}</span>{' '}
                      total pesanan
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto max-w-full">
                      {STATUS_FILTERS.map((sf) => (
                        <button
                          key={sf.id}
                          type="button"
                          onClick={() => setStatusFilter(sf.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                            statusFilter === sf.id
                              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {sf.label}
                        </button>
                      ))}
                    </div>

                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari no. order atau judul..."
                        aria-label="Cari riwayat pesanan"
                        className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs w-56 focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="pk-surface-card rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden">
                  {filteredOrders.length === 0 ? (
                    <div className="p-10 text-center space-y-2">
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                        Belum ada pesanan cetak
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Klik tombol &quot;Pesan Cetak&quot; atau pilih Mitra percetakan di bawah untuk memulai.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-950/60">
                            <th className="py-3 px-4">No. Order</th>
                            <th className="py-3 px-4">Dokumen & Spesifikasi</th>
                            <th className="py-3 px-4">Mitra Percetakan</th>
                            <th className="py-3 px-4 text-right">Total</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4 text-right">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                          {filteredOrders.map((order) => (
                            <tr
                              key={order.id}
                              className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                            >
                              <td className="py-3.5 px-4 font-mono-num font-semibold whitespace-nowrap">
                                {order.orderNumber}
                              </td>
                              <td className="py-3.5 px-4 max-w-xs">
                                <p className="font-semibold truncate inline-flex items-center gap-1.5 max-w-full">
                                  <PrintTypeIcon iconType={order.colorType} className="w-3.5 h-3.5" />
                                  <span className="truncate">{order.documentTitle}</span>
                                </p>
                                <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                                  {order.pageCount} hal × {order.copies} · {order.paperSize}{' '}
                                  {order.paperWeight} · {BINDING_LABELS[order.binding]}
                                </p>
                              </td>
                              <td className="py-3.5 px-4">
                                <p className="font-medium inline-flex items-center gap-1.5">
                                  <PrintTypeIcon iconType="mitra" className="w-3.5 h-3.5" />
                                  <span>{order.mitraName}</span>
                                </p>
                                <p className="text-slate-500 dark:text-slate-400 mt-0.5 inline-flex items-center gap-1.5">
                                  <PrintTypeIcon iconType={order.paymentMethod} className="w-3.5 h-3.5" />
                                  <span>
                                    {order.paymentMethod} · {order.pickupDeadline}
                                  </span>
                                </p>
                              </td>
                              <td className="py-3.5 px-4 text-right font-mono-num font-semibold whitespace-nowrap">
                                {formatRupiah(order.totalAmount)}
                              </td>
                              <td className="py-3.5 px-4">
                                <OrderStatusText status={order.status} />
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => setTrackingOrder(order)}
                                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold whitespace-nowrap cursor-pointer"
                                >
                                  Detail & Lacak
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Mitra Directory */}
            <section aria-labelledby="mitra-directory-heading" className="space-y-4">
              <div className="flex items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-3">
                <div>
                  <h2
                    id="mitra-directory-heading"
                    className="text-lg font-bold text-slate-900 dark:text-white"
                  >
                    Mitra Percetakan Terdaftar
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Pilih mitra percetakan di sekitar kampus untuk langsung memesan.
                  </p>
                </div>
                <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                  {publicMitras.length} lokasi
                </span>
              </div>

              {publicMitras.length === 0 ? (
                <div className="pk-surface-card rounded-2xl border border-slate-200/80 dark:border-slate-800 p-10 text-center space-y-1.5">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Belum ada mitra percetakan yang terdaftar
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Admin Platform dapat mendaftarkan akun & lokasi Mitra melalui Portal Admin.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {publicMitras.map((mitra) => (
                    <div
                      key={mitra.id}
                      className="pk-surface-card rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span
                            className={`font-semibold ${
                              mitra.isOpen
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {mitra.isOpen ? 'Buka' : 'Tutup'}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono-num text-slate-600 dark:text-slate-300">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            {mitra.rating.toFixed(1)}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                          {mitra.name}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {mitra.campusArea} · {mitra.operatingHours}
                        </p>
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                          <span className="text-slate-500 dark:text-slate-400">
                            Antrean: <strong className="font-mono-num">{mitra.queueCount}</strong>
                          </span>
                          <span className="font-mono-num font-semibold text-[#082567] dark:text-sky-400">
                            B/W {formatRupiah(mitra.pricing.bwPerPage)}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!mitra.isOpen}
                        onClick={() => openCreateModal({ mitraId: mitra.id })}
                        className={`w-full py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                          mitra.isOpen
                            ? 'bg-[#082567] hover:bg-[#0c3287] dark:bg-sky-600 dark:hover:bg-sky-500 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {mitra.isOpen ? 'Pesan di Mitra Ini' : 'Sedang Tutup'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {section === 'katalog' && <KatalogTarif services={publicServices} readOnly />}

        {section === 'kendala' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Tiket Kendala Saya
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Kelola laporan kendala hasil cetak Anda. Untuk membuat tiket baru, buka detail pesanan Anda.
              </p>
            </div>

            {!userUid ? (
              <div className="pk-surface-card rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-3">
                <p className="text-sm font-semibold">Masuk dengan Google terlebih dahulu</p>
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="px-4 py-2 rounded-xl bg-[#082567] dark:bg-sky-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Masuk dengan Google
                </button>
              </div>
            ) : userTickets.length === 0 ? (
              <div className="pk-surface-card rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-xs text-slate-500">
                Belum ada tiket kendala yang dilaporkan.
              </div>
            ) : (
              <div className="space-y-3">
                {userTickets.map((t) => {
                  const isEditing = editingTicketId === t.id;
                  return (
                    <div
                      key={t.id}
                      className="pk-surface-card rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <span className="font-mono-num text-xs font-bold">{t.orderNumber}</span>
                          <IssueStatusText status={t.status} />
                        </div>
                        {t.status === 'terbuka' && (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTicketId(t.id);
                                setEditTicketDesc(t.description);
                                setEditTicketCat(t.category);
                              }}
                              aria-label={`Edit tiket ${t.orderNumber}`}
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void deleteUserTicket(t.id)}
                              aria-label={`Hapus tiket ${t.orderNumber}`}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="space-y-2">
                          <select
                            value={editTicketCat}
                            onChange={(e) => setEditTicketCat(e.target.value)}
                            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs"
                          >
                            <option value="salah_cetak">Salah Cetak</option>
                            <option value="keterlambatan">Keterlambatan</option>
                            <option value="kertas_rusak">Kertas Rusak</option>
                            <option value="salah_jilid">Salah Jilid</option>
                            <option value="pembayaran">Pembayaran</option>
                            <option value="lainnya">Lainnya</option>
                          </select>
                          <textarea
                            rows={2}
                            value={editTicketDesc}
                            onChange={(e) => setEditTicketDesc(e.target.value)}
                            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
                          />
                          <div className="flex gap-2 justify-end">
                            <button
                              type="button"
                              onClick={() => setEditingTicketId(null)}
                              className="px-3 py-1 rounded-lg border text-xs cursor-pointer"
                            >
                              Batal
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                const ok = await updateUserTicket(t.id, {
                                  category: editTicketCat,
                                  description: editTicketDesc,
                                });
                                if (ok) setEditingTicketId(null);
                              }}
                              className="px-3 py-1 rounded-lg bg-[#082567] text-white text-xs font-semibold cursor-pointer"
                            >
                              Simpan
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="text-sm text-slate-800 dark:text-slate-100">
                            {t.description}
                          </p>
                          {t.adminNote && (
                            <p className="text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl px-3 py-2">
                              Catatan Admin: {t.adminNote}
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      <CreateOrderModal
        isOpen={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setEditingOrder(null);
          setOrderPreset(null);
        }}
        editingOrder={editingOrder}
        preset={orderPreset}
      />

      <OrderTrackerModal
        order={trackingOrder}
        onClose={() => setTrackingOrder(null)}
        onEditOrder={openEditModal}
        onReportIssue={(order) => {
          setTrackingOrder(null);
          setReportingOrder(order);
        }}
      />

      <ReportIssueModal
        order={reportingOrder}
        onClose={() => setReportingOrder(null)}
      />
    </div>
  );
};
