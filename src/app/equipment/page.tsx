'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { Shell } from '@/components/layout/shell';
import { Header } from '@/components/layout/header';
import { useAuth } from '@/lib/auth-context';
import { dataProvider } from '@/lib/data-provider';
import { Equipment } from '@/types';
import Link from 'next/link';
import { Cpu, Search, PlusCircle, MapPin } from 'lucide-react';
import { formatDate, formatStatusLabel, getStatusTone } from '@/lib/utils';
import { useSearchParams } from 'next/navigation';
import { EmptyState, StatusDot } from '@/components/ui/tactile';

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

  const statCards = [
    { key: 'all', label: `${equipmentTypes.length} types`, count: totalEquipment, dotColor: undefined },
    { key: 'good', label: 'Good', count: goodCount, dotColor: 'var(--green-9)' },
    { key: 'fair', label: 'Fair', count: fairCount, dotColor: 'var(--amber-9)' },
    { key: 'poor', label: 'Poor', count: poorCount, dotColor: '#f76b15' },
    { key: 'out_of_service', label: 'Out of service', count: outOfServiceCount, dotColor: 'var(--red-9)' },
  ];

  return (
    <Shell>
      <Header
        title="Equipment Registry"
        subtitle="Semiconductor production and cleanroom machinery inventory at AMKOR Telok Panglima Garang."
        actions={
          isSupervisor ? (
            <Link href="/equipment/new" className="tactile-btn-primary">
              <PlusCircle className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
              <span>Add equipment</span>
            </Link>
          ) : undefined
        }
      />

      <div className="w-full max-w-[1200px] mx-auto px-5 sm:px-6 pt-6 pb-16 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {statCards.map((card, idx) => {
            const active = conditionFilter === card.key;
            return (
              <button
                key={card.key}
                type="button"
                onClick={() =>
                  setConditionFilter(card.key !== 'all' && active ? 'all' : card.key)
                }
                className={`surface-raised tactile-card !p-4 text-left transition-all duration-[var(--dur-hover)] active:scale-[0.99] ${
                  idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                } ${active ? '!bg-[var(--ink-2)] dark:!bg-[var(--ink-3)] ring-1 ring-[var(--ink-12)]' : ''}`}
              >
                <div className="text-[var(--text-figure)] leading-[var(--leading-figure)] text-[var(--ink-12)] font-medium tabular-nums">
                  {card.count}
                </div>
                <div className="mt-1 flex items-center gap-2 text-[var(--text-body)] text-[var(--ink-11)]">
                  {card.dotColor && (
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: card.dotColor }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate">{card.label}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Search & Filter Toolbar */}
        <div className="surface-raised tactile-card !p-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-10)] pointer-events-none"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <input
                type="text"
                placeholder="Search equipment by name, type, or cleanroom location…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="tactile-well pl-9"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={conditionFilter}
                onChange={(e) => setConditionFilter(e.target.value)}
                aria-label="Filter by Condition"
                className="tactile-well !w-auto min-w-[140px]"
              >
                <option value="all">All conditions</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="poor">Poor</option>
                <option value="out_of_service">Out of service</option>
              </select>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                aria-label="Filter by Machine Type"
                className="tactile-well !w-auto min-w-[160px]"
              >
                <option value="all">All machine types</option>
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
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="surface-raised tactile-card h-44 animate-pulse bg-[var(--ink-2)]" />
            ))}
          </div>
        ) : filteredEquipment.length === 0 ? (
          <EmptyState
            icon={<Cpu className="w-[18px] h-[18px]" strokeWidth={1.6} />}
            title="No matching equipment"
            description="Adjust search terms or register a new machine unit."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredEquipment.map((eq) => (
              <Link
                key={eq.id}
                href={`/equipment/${eq.id}`}
                className="surface-raised tactile-card !p-5 flex flex-col justify-between gap-4 transition-[background-color,transform] duration-[var(--dur-hover)] ease-[var(--ease-out)] hover:bg-[var(--root-ink-2)] dark:hover:bg-[var(--ink-3)] active:scale-[0.99]"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <StatusDot
                      tone={getStatusTone(eq.condition)}
                      label={formatStatusLabel(eq.condition)}
                      className="text-[var(--text-meta)]"
                    />
                    <span className="text-[var(--text-meta)] text-[var(--ink-10)] tabular-nums">
                      {formatDate(eq.created_at)}
                    </span>
                  </div>

                  <h3 className="text-[var(--text-title)] leading-[var(--leading-title)] text-[var(--ink-12)] font-medium truncate">
                    {eq.name}
                  </h3>

                  <div className="text-[var(--text-body)] text-[var(--ink-11)] flex items-center gap-1.5 truncate">
                    <span>{eq.equipment_type}</span>
                    <span>·</span>
                    <MapPin className="w-3.5 h-3.5 text-[var(--ink-9)] flex-shrink-0" strokeWidth={1.6} aria-hidden="true" />
                    <span className="truncate">{eq.location}</span>
                  </div>

                  <p className="text-[var(--text-body)] text-[var(--ink-10)] line-clamp-2 pt-0.5">
                    {eq.description || 'No description provided.'}
                  </p>
                </div>

                <div className="pt-3 relative flex items-center justify-between text-[var(--text-meta)] text-[var(--ink-11)]">
                  <div className="absolute inset-x-0 top-0 h-[0.5px] bg-[var(--line)]" aria-hidden="true" />
                  <span>View lifecycle &amp; history</span>
                  <span className="text-[var(--ink-10)]">Open</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Shell>
  );
}

export default function EquipmentPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-[var(--text-body)] text-[var(--ink-10)]">
          Loading equipment…
        </div>
      }
    >
      <EquipmentContent />
    </Suspense>
  );
}
