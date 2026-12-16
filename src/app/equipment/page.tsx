'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { dataProvider } from '@/lib/data-provider';
import { Equipment, EquipmentCondition } from '@/types';
import Link from 'next/link';
import {
  Cpu,
  Search,
  PlusCircle,
  Clock,
  ArrowRight,
  Filter,
  Layers,
  MapPin,
  Activity,
} from 'lucide-react';
import { formatDate, getStatusBadgeClass, formatStatusLabel } from '@/lib/utils';
import { useSearchParams } from 'next/navigation';
import { CreateEquipmentModal } from '@/components/modals/equipment-modal';

function EquipmentContent() {
  const searchParams = useSearchParams();
  const initialCondition = searchParams.get('condition') || 'all';

  const { isSupervisor } = useAuth();
  const { t, formatCondition } = useLanguage();
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [conditionFilter, setConditionFilter] = useState<string>(initialCondition);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const loadData = async () => {
    const eq = await dataProvider.getEquipment();
    setEquipmentList(eq);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const equipmentTypes = Array.from(new Set(equipmentList.map((e) => e.equipment_type)));

  const totalEquipment = equipmentList.length;
  const goodCount = equipmentList.filter((e) => e.condition === 'good').length;
  const fairCount = equipmentList.filter((e) => e.condition === 'fair').length;
  const poorCount = equipmentList.filter((e) => e.condition === 'poor').length;
  const outOfServiceCount = equipmentList.filter((e) => e.condition === 'out_of_service').length;

  const filteredEquipment = equipmentList.filter((eq) => {
    const matchesSearch =
      eq.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eq.equipment_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eq.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (eq.description && eq.description.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCondition = conditionFilter === 'all' || eq.condition === conditionFilter;
    const matchesType = typeFilter === 'all' || eq.equipment_type === typeFilter;

    return matchesSearch && matchesCondition && matchesType;
  });

  return (
    <Shell>
      <Header
        title={t('Facilities Equipment Registry', 'Daftar Peralatan Fasiliti')}
        subtitle={t(
          'Centralized facilities equipment inventory and health status at AMKOR Telok Panglima Garang',
          'Inventori peralatan fasiliti berpusat dan status kesihatan di AMKOR Telok Panglima Garang'
        )}
        actions={
          isSupervisor ? (
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#C9A55C] text-[#0B1F3F] text-xs font-bold rounded-lg hover:bg-[#B69147] transition shadow-xs"
            >
              <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
              {t('Add Equipment', 'Tambah Peralatan')}
            </button>
          ) : undefined
        }
      />

      <div className="p-4 sm:p-6 space-y-6">
        {/* Summary Statistics */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <button
            type="button"
            onClick={() => setConditionFilter('all')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-xl border transition shadow-xs group ${
              conditionFilter === 'all'
                ? 'border-[#0B1F3F] ring-1 ring-[#0B1F3F]/30 dark:border-[#C9A55C] dark:ring-[#C9A55C]/30'
                : 'border-[#E8E2D5] dark:border-slate-800 hover:border-[#C9A55C] dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <span className="text-[11px] font-bold uppercase tracking-wider">
                {t('Total Equipment', 'Jumlah Peralatan')}
              </span>
              <Cpu className="w-4 h-4 text-slate-400 group-hover:text-[#0B1F3F] dark:group-hover:text-[#C9A55C] transition" aria-hidden="true" />
            </div>
            <div className="mt-1.5 text-2xl font-mono font-bold text-slate-900 dark:text-white">{totalEquipment}</div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {equipmentTypes.length} {t('equipment types', 'jenis peralatan')}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setConditionFilter(conditionFilter === 'good' ? 'all' : 'good')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-xl border transition shadow-xs ${
              conditionFilter === 'good'
                ? 'border-emerald-500 ring-1 ring-emerald-500/30'
                : 'border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-slate-700'
            }`}
          >
            <span className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" /> {t('Good', 'Baik')}
            </span>
            <div className="mt-1.5 text-2xl font-mono font-bold text-slate-900 dark:text-white">{goodCount}</div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {t('Fully operational', 'Beroperasi sepenuhnya')}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setConditionFilter(conditionFilter === 'fair' ? 'all' : 'fair')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-xl border transition shadow-xs ${
              conditionFilter === 'fair'
                ? 'border-amber-500 ring-1 ring-amber-500/30'
                : 'border-slate-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-slate-700'
            }`}
          >
            <span className="text-[11px] font-bold uppercase text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" aria-hidden="true" /> {t('Fair', 'Sederhana')}
            </span>
            <div className="mt-1.5 text-2xl font-mono font-bold text-slate-900 dark:text-white">{fairCount}</div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {t('Minor wear recorded', 'Haus kecil direkodkan')}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setConditionFilter(conditionFilter === 'poor' ? 'all' : 'poor')}
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-xl border transition shadow-xs ${
              conditionFilter === 'poor'
                ? 'border-orange-500 ring-1 ring-orange-500/30'
                : 'border-slate-200 dark:border-slate-800 hover:border-orange-400 dark:hover:border-slate-700'
            }`}
          >
            <span className="text-[11px] font-bold uppercase text-orange-700 dark:text-orange-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-orange-500" aria-hidden="true" /> {t('Poor', 'Rosak')}
            </span>
            <div className="mt-1.5 text-2xl font-mono font-bold text-slate-900 dark:text-white">{poorCount}</div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {t('Pending overhaul', 'Menunggu baik pulih')}
            </p>
          </button>

          <button
            type="button"
            onClick={() =>
              setConditionFilter(conditionFilter === 'out_of_service' ? 'all' : 'out_of_service')
            }
            className={`text-left bg-white dark:bg-[#111827] p-4 rounded-xl border transition shadow-xs col-span-2 sm:col-span-1 ${
              conditionFilter === 'out_of_service'
                ? 'border-rose-500 ring-1 ring-rose-500/30'
                : 'border-slate-200 dark:border-slate-800 hover:border-rose-400 dark:hover:border-slate-700'
            }`}
          >
            <span className="text-[11px] font-bold uppercase text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500" aria-hidden="true" /> {t('Out of Service', 'Luar Perkhidmatan')}
            </span>
            <div className="mt-1.5 text-2xl font-mono font-bold text-slate-900 dark:text-white">{outOfServiceCount}</div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {t('LOTO locked out', 'Dikunci keluar (LOTO)')}
            </p>
          </button>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white dark:bg-[#111827] p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" aria-hidden="true" />
              <input
                type="text"
                placeholder={t(
                  'Search equipment by name, type, location or description...',
                  'Cari peralatan mengikut nama, jenis, lokasi atau penerangan...'
                )}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-[#1E293B] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-[#C9A55C] outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <select
                value={conditionFilter}
                onChange={(e) => setConditionFilter(e.target.value)}
                aria-label={t('Filter by Condition', 'Tapis mengikut Keadaan')}
                className="text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-700 dark:text-slate-100 font-medium"
              >
                <option value="all">{t('All Conditions', 'Semua Keadaan')}</option>
                <option value="good">{t('Good', 'Baik')}</option>
                <option value="fair">{t('Fair', 'Sederhana')}</option>
                <option value="poor">{t('Poor', 'Rosak')}</option>
                <option value="out_of_service">{t('Out of Service', 'Luar Perkhidmatan')}</option>
              </select>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                aria-label={t('Filter by Equipment Type', 'Tapis mengikut Jenis Peralatan')}
                className="text-xs border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2 bg-slate-50 dark:bg-[#1E293B] text-slate-700 dark:text-slate-100 font-medium"
              >
                <option value="all">{t('All Equipment Types', 'Semua Jenis Peralatan')}</option>
                {equipmentTypes.map((typeName) => (
                  <option key={typeName} value={typeName}>
                    {typeName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Equipment Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEquipment.length === 0 ? (
            <div className="col-span-full py-12 text-center text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800">
              {t('No equipment found matching criteria.', 'Tiada peralatan yang sepadan ditemui.')}
            </div>
          ) : (
            filteredEquipment.map((eq) => (
              <div
                key={eq.id}
                className="bg-white dark:bg-[#111827] rounded-2xl border border-[#E8E2D5] dark:border-slate-800 hover:border-[#C9A55C] dark:hover:border-[#C9A55C]/60 shadow-xs hover:shadow-md transition p-5 flex flex-col justify-between group"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                        eq.condition
                      )}`}
                    >
                      {formatCondition(eq.condition)}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {formatDate(eq.created_at)}
                    </span>
                  </div>

                  <Link
                    href={`/equipment/${eq.id}`}
                    className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 block transition pt-0.5"
                  >
                    {eq.name}
                  </Link>

                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    {t('Type', 'Jenis')}: <span className="text-emerald-700 dark:text-emerald-400 font-semibold">{eq.equipment_type}</span>
                  </div>

                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" aria-hidden="true" />
                    <span className="line-clamp-1">{eq.location}</span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 pt-1">
                    {eq.description || t('No equipment description provided.', 'Tiada penerangan peralatan disediakan.')}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <Link
                    href={`/equipment/${eq.id}`}
                    className="text-emerald-700 dark:text-emerald-400 hover:underline font-semibold flex items-center gap-1 text-[11px]"
                  >
                    {t('Maintenance History', 'Sejarah Penyelenggaraan')} &rarr;
                  </Link>
                  <span className="bg-[#0B1F3F]/10 dark:bg-[#C9A55C]/15 text-[#0B1F3F] dark:text-[#C9A55C] border border-[#0B1F3F]/20 dark:border-[#C9A55C]/35 text-[9px] font-bold px-1.5 py-0.5 rounded font-mono">
                    {t('ACTIVE', 'AKTIF')}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <CreateEquipmentModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreated={loadData}
      />
    </Shell>
  );
}

export default function EquipmentPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">Loading equipment...</div>}>
      <EquipmentContent />
    </Suspense>
  );
}

