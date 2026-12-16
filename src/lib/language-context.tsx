'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Globe } from 'lucide-react';

export type Language = 'en' | 'ms';

const STORAGE_KEY = 'amkor_fmms_lang';

const EN_TO_MS: Record<string, string> = {
  // App & Brand
  'Facility Maintenance Management System': 'Sistem Pengurusan Penyelenggaraan Fasiliti',
  'Facilities Maintenance Management System (FMMS)': 'Sistem Pengurusan Penyelenggaraan Fasiliti (FMMS)',
  'Facilities Dept.': 'Jabatan Fasiliti',
  'Cream Panel': 'Panel Krim',
  'Dark Panel': 'Panel Gelap',

  // Roles
  'supervisor': 'Penyelia',
  'Supervisor': 'Penyelia',
  'SUPERVISOR': 'PENYELIA',
  'engineer': 'Jurutera',
  'Engineer': 'Jurutera',
  'ENGINEER': 'JURUTERA',
  'Guest': 'Tetamu',

  // Sidebar & Page Titles
  'Dashboard': 'Papan Pemuka',
  'Supervisor Dashboard': 'Papan Pemuka Penyelia',
  'Engineer Dashboard': 'Papan Pemuka Jurutera',
  'Equipment': 'Peralatan',
  'Equipment Registry': 'Daftar Peralatan',
  'Facilities Equipment': 'Peralatan Fasiliti',
  'Work Orders': 'Pesanan Kerja',
  'Corrective Work Orders': 'Pesanan Kerja Pembetulan',
  'PM Schedule': 'Jadual PM',
  'Preventive Maintenance Schedules': 'Jadual Penyelenggaraan Pencegahan',
  'Preventive Maintenance': 'Penyelenggaraan Pencegahan',
  'Notifications': 'Notifikasi',
  'In-App Notifications': 'Notifikasi Dalam Aplikasi',
  'Reports': 'Laporan',
  'Maintenance Reports & Export': 'Laporan Penyelenggaraan & Eksport',
  'Reports & Export': 'Laporan & Eksport',
  'My Profile': 'Profil Saya',
  'User Management': 'Pengurusan Pengguna',
  'Staff & User Management': 'Pengurusan Staf & Pengguna',
  'Maintenance Requests': 'Permintaan Penyelenggaraan',
  'Log Out': 'Log Keluar',

  // Subtitles
  'Centralized overview of corrective work orders, preventive maintenance schedules, and equipment health':
    'Gambaran keseluruhan berpusat bagi pesanan kerja pembetulan, jadual penyelenggaraan pencegahan, dan status peralatan',
  'Your assigned corrective work orders, preventive maintenance tasks, and operational updates':
    'Pesanan kerja pembetulan yang ditugaskan kepada anda, tugasan penyelenggaraan pencegahan, dan kemas kini operasi',
  'Manage and track unscheduled repairs, corrective actions, and equipment recovery':
    'Urus dan pantau pembaikan tidak berjadual, tindakan pembetulan, dan pemulihan peralatan',
  'Recurring maintenance checklists, due dates, and automatic calendar reminders':
    'Senarai semak penyelenggaraan berkala, tarikh akhir, dan peringatan kalendar automatik',
  'Central registry of AMKOR plant facilities equipment and operational health status':
    'Daftar berpusat peralatan fasiliti kilang AMKOR dan status operasi semasa',
  'Centralized registry of AMKOR semiconductor facilities equipment and live operational condition':
    'Daftar berpusat peralatan fasiliti kilang AMKOR dan keadaan operasi semasa',
  'View, filter, and manage all your role-scoped in-app system alerts':
    'Lihat, tapis, dan urus semua amaran sistem dalam aplikasi mengikut peranan anda',
  'Generate and export centralized maintenance history reports in PDF or CSV format':
    'Jana dan eksport laporan sejarah penyelenggaraan berpusat dalam format PDF atau CSV',
  'Manage your personal AMKOR FMMS account details and security settings':
    'Urus butiran akaun peribadi AMKOR FMMS dan tetapan keselamatan anda',
  'Provision, activate, and manage Supervisor and Engineer accounts (no public self-registration)':
    'Daftar, aktifkan, dan urus akaun Penyelia dan Jurutera (tiada pendaftaran kendiri awam)',
  'Manage breakdown reports and maintenance intake requests':
    'Urus laporan kerosakan dan permintaan penyelenggaraan',
  'Manage corrective maintenance records and flexible status audit trails':
    'Urus rekod penyelenggaraan pembetulan dan jejak audit status fleksibel',
  'Manage recurring plant utility preventive maintenance schedules and reminders':
    'Urus jadual penyelenggaraan pencegahan berkala utiliti kilang dan peringatan',

  // Statuses
  'Pending': 'Menunggu',
  'In Progress': 'Dalam Proses',
  'Completed': 'Selesai',
  'Overdue': 'Lewat Tempoh',
  'Scheduled': 'Dijadualkan',
  'Due Today': 'Tamat Hari Ini',
  'Due Tomorrow': 'Tamat Esok',
  'Approaching Due': 'Hampir Tamat Tempoh',
  'Upcoming': 'Akan Datang',
  'Active': 'Aktif',
  'Inactive': 'Tidak Aktif',

  // Priorities
  'Low': 'Rendah',
  'Medium': 'Sederhana',
  'High': 'Tinggi',

  // Frequencies
  'Weekly': 'Mingguan',
  'Monthly': 'Bulanan',
  'Quarterly': 'Suku Tahun',
  'Yearly': 'Tahunan',

  // Equipment Conditions
  'Good': 'Baik',
  'Fair': 'Sederhana',
  'Bad': 'Rosak',
  'Poor': 'Rosak',
  'Under Maintenance': 'Dalam Penyelenggaraan',
  'Out of Service': 'Luar Perkhidmatan',
  'Operational': 'Beroperasi',
  'Needs Inspection': 'Perlu Pemeriksaan',
  'Down': 'Rosak / Berhenti',

  // Maintenance Types
  'Corrective': 'Pembetulan',
  'Preventive': 'Pencegahan',
  'CORRECTIVE': 'PEMBETULAN',
  'PREVENTIVE': 'PENCEGAHAN',

  // Common Buttons & Labels
  'Create Work Order': 'Cipta Pesanan Kerja',
  'New Work Order': 'Pesanan Kerja Baharu',
  'Report Breakdown': 'Lapor Kerosakan',
  'New PM Schedule': 'Jadual PM Baharu',
  'Add Equipment': 'Tambah Peralatan',
  'Provision User': 'Daftar Pengguna',
  'Add User': 'Tambah Pengguna',
  'Export PDF': 'Eksport PDF',
  'Export CSV': 'Eksport CSV',
  'Save Changes': 'Simpan Perubahan',
  'Cancel': 'Batal',
  'Close': 'Tutup',
  'Delete': 'Padam',
  'Edit': 'Sunting',
  'View': 'Lihat',
  'Search': 'Cari',
  'Reset': 'Set Semula',
  'Filter': 'Tapis',
  'All': 'Semua',
  'Loading...': 'Memuatkan...',
};

interface LanguageContextValue {
  lang: Language;
  isMalay: boolean;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (en: string, ms: string) => string;
  tr: (text?: string | null) => string;
  formatRole: (role?: string | null) => string;
  formatStatus: (status?: string | null) => string;
  formatPriority: (priority?: string | null) => string;
  formatFrequency: (freq?: string | null) => string;
  formatCondition: (cond?: string | null) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>('en');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'ms' || saved === 'en') {
        setLangState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const setLang = (next: Language) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next;
    }
  };

  const toggleLang = () => {
    setLang(lang === 'en' ? 'ms' : 'en');
  };

  const t = (en: string, ms: string) => (lang === 'ms' ? ms : en);

  const tr = (text?: string | null) => {
    if (!text) return '';
    if (lang !== 'ms') return text;
    return EN_TO_MS[text] ?? text;
  };

  const formatRole = (role?: string | null) => {
    if (!role) return lang === 'ms' ? 'Tetamu' : 'Guest';
    const lower = role.toLowerCase();
    if (lower === 'supervisor') return lang === 'ms' ? 'Penyelia' : 'Supervisor';
    if (lower === 'engineer') return lang === 'ms' ? 'Jurutera' : 'Engineer';
    return role;
  };

  const formatStatus = (status?: string | null) => {
    if (!status) return '';
    const map: Record<string, [string, string]> = {
      pending: ['Pending', 'Menunggu'],
      in_progress: ['In Progress', 'Dalam Proses'],
      completed: ['Completed', 'Selesai'],
      overdue: ['Overdue', 'Lewat Tempoh'],
      scheduled: ['Scheduled', 'Dijadualkan'],
      due_today: ['Due Today', 'Tamat Hari Ini'],
      due_tomorrow: ['Due Tomorrow', 'Tamat Esok'],
      approaching: ['Approaching Due', 'Hampir Tamat Tempoh'],
      upcoming: ['Upcoming', 'Akan Datang'],
      open: ['Pending', 'Menunggu'],
    };
    const key = status.toLowerCase().replace(/\s+/g, '_');
    const pair = map[key];
    if (pair) return lang === 'ms' ? pair[1] : pair[0];
    return tr(status);
  };

  const formatPriority = (priority?: string | null) => {
    if (!priority) return '';
    const map: Record<string, [string, string]> = {
      low: ['Low', 'Rendah'],
      medium: ['Medium', 'Sederhana'],
      high: ['High', 'Tinggi'],
      critical: ['Critical', 'Kritikal'],
    };
    const pair = map[priority.toLowerCase()];
    if (pair) return lang === 'ms' ? pair[1] : pair[0];
    return tr(priority);
  };

  const formatFrequency = (freq?: string | null) => {
    if (!freq) return '';
    const map: Record<string, [string, string]> = {
      weekly: ['Weekly', 'Mingguan'],
      monthly: ['Monthly', 'Bulanan'],
      quarterly: ['Quarterly', 'Suku Tahun'],
      yearly: ['Yearly', 'Tahunan'],
    };
    const pair = map[freq.toLowerCase()];
    if (pair) return lang === 'ms' ? pair[1] : pair[0];
    return tr(freq);
  };

  const formatCondition = (cond?: string | null) => {
    if (!cond) return '';
    const map: Record<string, [string, string]> = {
      good: ['Good', 'Baik'],
      fair: ['Fair', 'Sederhana'],
      bad: ['Bad', 'Rosak'],
      poor: ['Poor', 'Rosak'],
      operational: ['Operational', 'Beroperasi'],
      under_maintenance: ['Under Maintenance', 'Dalam Penyelenggaraan'],
      out_of_service: ['Out of Service', 'Luar Perkhidmatan'],
      needs_inspection: ['Needs Inspection', 'Perlu Pemeriksaan'],
      down: ['Down', 'Berhenti'],
    };
    const key = cond.toLowerCase().replace(/\s+/g, '_');
    const pair = map[key];
    if (pair) return lang === 'ms' ? pair[1] : pair[0];
    return tr(cond);
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        isMalay: lang === 'ms',
        setLang,
        toggleLang,
        t,
        tr,
        formatRole,
        formatStatus,
        formatPriority,
        formatFrequency,
        formatCondition,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}

export function LanguageToggle({
  variant = 'dark',
  className = '',
}: {
  variant?: 'dark' | 'light';
  className?: string;
}) {
  const { lang, setLang } = useLanguage();

  const isDark = variant === 'dark';

  return (
    <div
      role="group"
      aria-label={lang === 'ms' ? 'Pilih Bahasa' : 'Select Language'}
      className={`inline-flex items-center gap-0.5 rounded-lg p-0.5 border text-[11px] font-semibold transition ${
        isDark
          ? 'bg-white/10 border-white/15 text-white backdrop-blur-md'
          : 'bg-[#F9F6EF] dark:bg-slate-800 border-[#E6DFD1] dark:border-slate-700 text-[#0B1F3F] dark:text-slate-200'
      } ${className}`}
    >
      <Globe
        className={`w-3.5 h-3.5 ml-1.5 mr-1 flex-shrink-0 ${
          isDark ? 'text-[#C9A55C]' : 'text-[#0B1F3F] dark:text-[#C9A55C]'
        }`}
        aria-hidden="true"
      />
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        title="Switch to English"
        className={`px-2 py-1 rounded-md font-mono font-bold tracking-wide transition ${
          lang === 'en'
            ? 'bg-[#C9A55C] text-[#0B1F3F] shadow-xs'
            : isDark
            ? 'text-white/80 hover:text-white hover:bg-white/10'
            : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1F3F] dark:hover:text-white'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('ms')}
        aria-pressed={lang === 'ms'}
        title="Tukar ke Bahasa Melayu"
        className={`px-2 py-1 rounded-md font-mono font-bold tracking-wide transition ${
          lang === 'ms'
            ? 'bg-[#C9A55C] text-[#0B1F3F] shadow-xs'
            : isDark
            ? 'text-white/80 hover:text-white hover:bg-white/10'
            : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1F3F] dark:hover:text-white'
        }`}
      >
        BM
      </button>
    </div>
  );
}
