'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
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

function EquipmentContent() {
  const searchParams = useSearchParams();
  const initialCondition = searchParams.get('condition') || 'all';

  const { isSupervisor } = useAuth();
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [conditionFilter, setConditionFilter] = useState<string>(initialCondition);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const eq = await dataProvider.getEquipment();
      setEquipmentList(eq);
      setLoading(false);
    }
    loadData();
  }, []);

  const equipmentTypes = Array.from(new Set(equipmentList.map((e) => e.equipment_type)));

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
        title="Semiconductor Equipment Registry"
        subtitle="Primary production & cleanroom equipment inventory at AMKOR Telok Panglima Garang"
        actions={
          isSupervisor ? (
            <Link
              href="/equipment/new"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 text-white text-xs font-semibold rounded-lg hover:bg-emerald-800 transition shadow-xs"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Add Equipment
            </Link>
          ) : undefined
        }
      />

      <div className="p-6 space-y-6">
        {/* Semiconductor Equipment Notice */}
        <div className="bg-slate-900 text-slate-100 p-4 rounded-xl flex items-center justify-between shadow-xs border border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-600/30 text-emerald-400 rounded-lg">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide">
                Semiconductor Machine Catalog (Equipment Only)
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Test Handlers, Curing Ovens, Wire Bonders, Die Attach, Molding, Plating, AOI, and Chillers. No separate facility/asset entities.
              </p>
            </div>
          </div>
          <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded tracking-wide font-mono">
            AMKOR PRODUCTION
          </span>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search equipment by name, type, location or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {/* Condition Filter */}
              <select
                value={conditionFilter}
                onChange={(e) => setConditionFilter(e.target.value)}
                className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 font-medium"
              >
                <option value="all">All Conditions</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="poor">Poor</option>
                <option value="out_of_service">Out of Service</option>
              </select>

              {/* Type Filter */}
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 font-medium"
              >
                <option value="all">All Machine Types</option>
                {equipmentTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Equipment Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEquipment.length === 0 ? (
            <div className="col-span-full py-12 text-center text-xs text-slate-500 bg-white rounded-xl border border-slate-200">
              No equipment found matching criteria.
            </div>
          ) : (
            filteredEquipment.map((eq) => (
              <div
                key={eq.id}
                className="bg-white rounded-xl border border-slate-200 hover:border-emerald-500 shadow-xs hover:shadow-md transition p-5 flex flex-col justify-between group"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${getStatusBadgeClass(
                        eq.condition
                      )}`}
                    >
                      {formatStatusLabel(eq.condition)}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {formatDate(eq.created_at)}
                    </span>
                  </div>

                  <Link
                    href={`/equipment/${eq.id}`}
                    className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 block transition"
                  >
                    {eq.name}
                  </Link>

                  <div className="text-xs text-slate-500 font-medium">
                    Type: <span className="text-slate-800">{eq.equipment_type}</span>
                  </div>

                  <div className="text-xs text-slate-500 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span className="line-clamp-1">{eq.location}</span>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 pt-1">
                    {eq.description || 'No equipment description provided.'}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <Link
                    href={`/equipment/${eq.id}`}
                    className="text-emerald-700 hover:text-emerald-900 font-semibold flex items-center gap-1 text-[11px]"
                  >
                    Maintenance History &rarr;
                  </Link>
                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-bold px-1.5 py-0.5 rounded font-mono">
                    ACTIVE
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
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

