'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Calculator,
  CheckCircle2,
  Cpu,
  DollarSign,
  LayoutDashboard,
  Maximize2,
  Minimize2,
  Moon,
  Printer,
  Search,
  ShieldAlert,
  Sun,
  Wrench,
} from 'lucide-react';
import { MACHINES, SPARES, UNIT_COST, formatUsd } from '@/data/daEsoData';
import { IsMachineBanner } from '@/components/IsMachineBanner';
import {
  CostComparisonBarChart,
  FleetCompositionDonut,
  LegacyMachineBarChart,
  SpareInventoryBarChart,
} from '@/components/Charts';

type NavTab = 'overview' | 'audit' | 'cost' | 'simulator';
type LineFilter = 'ALL' | 'DG' | 'TG';

export default function DashboardPage() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [lineFilter, setLineFilter] = useState<LineFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [presentation, setPresentation] = useState(false);

  // Simulator state
  const [simMode, setSimMode] = useState<'upgrade' | 'repair'>('upgrade');
  const [simPreset, setSimPreset] = useState<'p1' | 'ppt1' | 'ppt2' | 'full' | 'custom'>('p1');
  const [selectedMcIds, setSelectedMcIds] = useState<Set<string>>(
    () => new Set(['21/TG', '14/DG'])
  );

  const isDark = theme === 'dark';

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    const apply = () => {
      setTheme(next);
      document.documentElement.setAttribute('data-theme', next);
    };
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };
    if (typeof doc.startViewTransition === 'function') {
      const t = doc.startViewTransition(apply);
      t.ready.then(() => {
        const maxR = Math.hypot(window.innerWidth, window.innerHeight);
        document.documentElement.animate(
          { clipPath: ['circle(0px at 0px 0px)', `circle(${maxR}px at 0px 0px)`] },
          {
            duration: 680,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      });
    } else {
      apply();
    }
  };

  const togglePresentation = async () => {
    try {
      if (!document.fullscreenElement) {
        setPresentation(true);
        await document.documentElement.requestFullscreen();
      } else {
        setPresentation(false);
        await document.exitFullscreen();
      }
    } catch {
      setPresentation((p) => !p);
    }
  };

  const filteredMachines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MACHINES.filter((m) => {
      const matchLine = lineFilter === 'ALL' || m.lineType === lineFilter;
      const matchQuery =
        !q || m.name.toLowerCase().includes(q) || m.note.toLowerCase().includes(q);
      return matchLine && matchQuery;
    });
  }, [lineFilter, searchQuery]);

  const totals = useMemo(() => {
    const totSect = filteredMachines.reduce((s, m) => s + m.sections, 0);
    const totOld = filteredMachines.reduce((s, m) => s + m.old361, 0);
    const tot239 = filteredMachines.reduce((s, m) => s + m.kw4_239, 0);
    const totNew = filteredMachines.reduce((s, m) => s + m.new851, 0);
    const totDiff = filteredMachines.reduce((s, m) => s + m.diff, 0);
    return {
      totSect,
      totOld,
      tot239,
      totNew,
      totDiff,
      needNew: totSect - totNew,
      needStd: totDiff + tot239,
      legacyPct: totSect ? ((totOld / totSect) * 100).toFixed(1) : '0.0',
      newPct: totSect ? ((totNew / totSect) * 100).toFixed(1) : '0.0',
    };
  }, [filteredMachines]);

  const simSummary = useMemo(() => {
    let units = 0;
    let cost = 0;
    let harvested = 0;
    let note = '';

    if (simPreset === 'ppt1') {
      units = 16;
      cost = 16 * UNIT_COST.old361;
      note = 'PPT Scenario 1: Keep SCS-0361 (16 spares needed vs 12 bad spares = -4 pcs deficit)';
    } else if (simPreset === 'ppt2') {
      units = 5;
      cost = 4 * UNIT_COST.old361 + UNIT_COST.new851;
      note = 'Exact calc: $7,971 (4×$1,078 + 1×$3,659) · PPT ref: $8,007';
    } else {
      MACHINES.filter((m) => selectedMcIds.has(m.id)).forEach((m) => {
        const u = simMode === 'upgrade' ? m.sections - m.new851 : m.old361 + m.diff + m.kw4_239;
        units += u;
        cost += u * (simMode === 'upgrade' ? UNIT_COST.new851 : UNIT_COST.old361);
        if (simMode === 'upgrade') harvested += m.old361;
      });
      const newPct = (((38 - harvested) / 54) * 100).toFixed(1);
      note =
        simMode === 'upgrade'
          ? `Plant obsolete exposure drops from 70.4% → ${newPct}%`
          : 'Maintains legacy SCS-0361 on selected machines';
    }
    return { units, cost, harvested, note };
  }, [simPreset, simMode, selectedMcIds]);

  const navItems: { id: NavTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'audit', label: 'Machine Audit', icon: Cpu },
    { id: 'cost', label: 'Cost & Spares', icon: Wrench },
    { id: 'simulator', label: 'Migration Simulator', icon: Calculator },
  ];

  const applyPreset = (preset: 'p1' | 'ppt1' | 'ppt2' | 'full') => {
    setSimPreset(preset);
    if (preset === 'p1') {
      setSimMode('upgrade');
      setSelectedMcIds(new Set(['21/TG', '14/DG']));
    } else if (preset === 'full') {
      setSimMode('upgrade');
      setSelectedMcIds(new Set(MACHINES.map((m) => m.id)));
    }
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg)] text-[var(--ink)] transition-colors duration-200">
      {/* LEFT SIDEBAR (Donezo / Finora Executive Style) */}
      {!presentation && (
        <aside className="no-print hidden md:flex fixed inset-y-0 left-0 w-[252px] flex-col border-r border-[var(--border)] bg-[var(--surface)] px-4 py-5 z-30">
          <div className="flex items-center gap-3 px-2 pb-5 border-b border-[var(--border)]">
            <div className="rounded-xl bg-white p-1.5 shadow-sm border border-slate-200/80">
              <img src="/kci-logo.png" alt="KCI Logo" className="h-7 w-auto block" />
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight leading-tight">
                Forming Electric
              </div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                Jakarta Plant · ESO
              </div>
            </div>
          </div>

          <div className="mt-5 px-2 font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--muted)]">
            Menu
          </div>
          <nav className="mt-2 flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-bold transition-all cursor-pointer text-left ${
                    active
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] shadow-xs'
                      : 'text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Bottom Status Card + Theme Switcher */}
          <div className="mt-auto space-y-3">
            <div className="fe-card-hero p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-200">
                DA ESO Initiative
              </div>
              <div className="mt-1 text-sm font-extrabold">54 Standard Sections</div>
              <p className="mt-1 text-[11px] text-emerald-100/80 leading-relaxed">
                6 IS Machines · 43 units targeted for SCS-0851 modernization.
              </p>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="w-full flex items-center justify-between rounded-xl border border-[var(--border-strong)] bg-[var(--surface-2)] px-3.5 py-2.5 text-xs font-bold text-[var(--ink)] hover:border-[var(--accent)] transition-all cursor-pointer"
            >
              <span className="flex items-center gap-2">
                {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-emerald-700" />}
                {isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              </span>
              <span className="font-mono text-[10px] uppercase text-[var(--muted)]">
                {isDark ? 'Dark' : 'Light'}
              </span>
            </button>
          </div>
        </aside>
      )}

      {/* MAIN WORKSPACE */}
      <div className={`flex-1 flex flex-col min-w-0 ${!presentation ? 'md:ml-[252px]' : ''}`}>
        {/* TOP HEADER */}
        <header className="no-print sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--surface)]/85 backdrop-blur-md px-5 md:px-8 py-3.5 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3 flex-1 min-w-[220px]">
            <div className="md:hidden rounded-lg bg-white p-1 border border-slate-200">
              <img src="/kci-logo.png" alt="KCI Logo" className="h-6 w-auto" />
            </div>
            <div className="relative flex-1 max-w-sm">
              <Search className="h-4 w-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search machine (MC 11–24) or finding..."
                className="w-full h-10 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-2)] pl-10 pr-4 text-xs font-medium text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex rounded-xl border border-[var(--border-strong)] bg-[var(--surface-2)] p-1 gap-1">
              {(['ALL', 'DG', 'TG'] as LineFilter[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setLineFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    lineFilter === f
                      ? 'bg-[var(--accent)] text-white shadow-xs'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {f === 'ALL' ? 'All (6 MC)' : f === 'DG' ? 'Double Gob' : 'Triple Gob'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="md:hidden h-9 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-xs font-bold cursor-pointer"
            >
              {isDark ? '☀️' : '🌙'}
            </button>

            <button
              type="button"
              onClick={togglePresentation}
              className="h-9 px-3.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-xs font-bold text-[var(--ink)] hover:border-[var(--accent)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {presentation ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              {presentation ? 'Exit Presentation' : 'Presentation'}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="h-9 px-4 rounded-xl bg-[var(--accent)] hover:brightness-110 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              Export PDF
            </button>
          </div>
        </header>

        {/* MOBILE NAV */}
        {!presentation && (
          <div className="no-print md:hidden flex gap-1.5 overflow-x-auto px-5 py-2.5 border-b border-[var(--border)] bg-[var(--surface)]">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--muted)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}

        {/* CONTENT */}
        <main className="p-5 md:p-8 max-w-[1400px] w-full mx-auto space-y-6">
          {/* Page Heading */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <div className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-[var(--accent)]">
                KCI Jakarta Plant · Drive Amplifier ESO Initiative
              </div>
              <h1 className="text-2xl md:text-[28px] font-extrabold tracking-tight mt-0.5">
                {activeTab === 'overview' && 'Executive Modernization Overview'}
                {activeTab === 'audit' && 'Standard vs. Actual Machine Audit'}
                {activeTab === 'cost' && 'Repair vs. Replacement Cost & Spares'}
                {activeTab === 'simulator' && 'Phased Migration & Budget Simulator'}
              </h1>
            </div>
            <div className="text-xs text-[var(--muted)] font-medium">
              325W Drive Amp · SCS-0361 (Obsolete) vs. SCS-0851 (Emhart Production)
            </div>
          </div>

          {/* Switchable Single Wide IS Machine Banner */}
          <IsMachineBanner />

          {/* 4 KPI CARDS (Featured Emerald Card + 3 Clean Cards) */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <article className="fe-card-hero p-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-100">
                  Standard Machine Scope
                </span>
                <Cpu className="h-4 w-4 text-emerald-200" />
              </div>
              <div className="mt-3 font-mono-num text-3xl font-extrabold">
                {totals.totSect}{' '}
                <span className="text-sm font-semibold text-emerald-100/85">Sections</span>
              </div>
              <div className="mt-2 text-xs text-emerald-100/85">
                {filteredMachines.length} IS Machines · 325W Drive Amp
              </div>
            </article>

            <article className="fe-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                  Obsolete Exposure
                </span>
                <AlertTriangle className="h-4 w-4 text-[var(--danger)]" />
              </div>
              <div className="mt-3 font-mono-num text-3xl font-extrabold">
                {totals.legacyPct}%
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs text-[var(--muted)]">
                <span className="rounded-full bg-[var(--danger-soft)] px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-[var(--danger)]">
                  {totals.totOld} SCS-0361
                </span>
                <span>{totals.newPct}% New ({totals.totNew} pcs)</span>
              </div>
            </article>

            <article className="fe-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                  Standard Gap &amp; Buffer
                </span>
                <ShieldAlert className="h-4 w-4 text-[var(--warn)]" />
              </div>
              <div className="mt-3 font-mono-num text-3xl font-extrabold">
                {totals.needStd}{' '}
                <span className="text-sm font-semibold text-[var(--muted)]">DA Needed</span>
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs text-[var(--muted)]">
                <span className="rounded-full bg-[var(--warn-soft)] px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-[var(--warn)]">
                  {totals.totDiff} Diff + {totals.tot239} (4KW)
                </span>
                <span>Store: 0 pcs</span>
              </div>
            </article>

            <article className="fe-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                  Full Migration Target
                </span>
                <DollarSign className="h-4 w-4 text-[var(--accent)]" />
              </div>
              <div className="mt-3 font-mono-num text-3xl font-extrabold">
                {formatUsd(totals.needNew * UNIT_COST.new851)}
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs text-[var(--muted)]">
                <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-[var(--accent)]">
                  {totals.needNew} × SCS-0851
                </span>
                <span>vs {formatUsd(totals.totSect * UNIT_COST.old361)} Repair</span>
              </div>
            </article>
          </section>

          {/* OVERVIEW / AUDIT CHARTS */}
          {(activeTab === 'overview' || activeTab === 'audit') && (
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <article className="fe-card p-6">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <h2 className="text-base font-extrabold">
                      100% Fleet Composition ({totals.totSect} Sections)
                    </h2>
                    <p className="text-xs text-[var(--muted)] mt-0.5">
                      Reconciled breakdown resolving the PPT 77% / 13% slide gap. Hover segments for details.
                    </p>
                  </div>
                  <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[10px] font-bold text-[var(--accent)]">
                    Chart.js
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <FleetCompositionDonut
                    totSect={totals.totSect}
                    totOld={totals.totOld}
                    totNew={totals.totNew}
                    tot239={totals.tot239}
                    totDiff={totals.totDiff}
                    isDark={isDark}
                  />
                  <div className="flex-1 w-full grid gap-2.5">
                    {[
                      { label: 'SCS-0361 (Obsolete)', val: totals.totOld, color: '#f43f5e' },
                      { label: 'SCS-0851 (Production)', val: totals.totNew, color: '#10b981' },
                      { label: 'Diff / Missing Slot', val: totals.totDiff, color: '#f59e0b' },
                      { label: 'SCS-0239 (4KW Mismatch)', val: totals.tot239, color: '#0ea5e9' },
                    ].map((it) => (
                      <div
                        key={it.label}
                        className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-2 text-xs font-semibold"
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-sm shrink-0"
                            style={{ background: it.color }}
                          />
                          {it.label}
                        </span>
                        <span className="font-mono-num font-bold">
                          {it.val} ({totals.totSect ? ((it.val / totals.totSect) * 100).toFixed(1) : '0.0'}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </article>

              <article className="fe-card p-6">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <h2 className="text-base font-extrabold">
                      Obsolete vs. New Drive Amp by Machine
                    </h2>
                    <p className="text-xs text-[var(--muted)] mt-0.5">
                      MC 21/TG (9 legacy) &amp; MC 12/DG (8 legacy, 100% old) carry the highest risk.
                    </p>
                  </div>
                  <BarChart3 className="h-4 w-4 text-[var(--accent)]" />
                </div>
                <LegacyMachineBarChart machines={filteredMachines} isDark={isDark} />
              </article>
            </section>
          )}

          {/* STANDARD VS ACTUAL TABLE */}
          {(activeTab === 'overview' || activeTab === 'audit') && (
            <section className="fe-card p-6">
              <div className="flex items-start justify-between gap-3 mb-4 flex-wrap">
                <div>
                  <h2 className="text-base font-extrabold">
                    Standard vs. Actual Drive Amplifier Audit
                  </h2>
                  <p className="text-xs text-[var(--muted)] mt-0.5">
                    Full machine-by-machine verification across 54 standard 325W sections.
                  </p>
                </div>
                <span className="rounded-full bg-[var(--info-soft)] px-3 py-1 font-mono text-[10.5px] font-bold text-[var(--info)]">
                  Source: DA ESO Jakarta PPT
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-strong)] bg-[var(--surface-2)] font-mono text-[10.5px] uppercase text-[var(--muted)]">
                      <th className="py-3 px-3">Machine</th>
                      <th className="py-3 px-3">Std Sect</th>
                      <th className="py-3 px-3">SCS-0361 (Old)</th>
                      <th className="py-3 px-3">SCS-0239 (4KW)</th>
                      <th className="py-3 px-3">SCS-0851 (New)</th>
                      <th className="py-3 px-3">Diff (Gap)</th>
                      <th className="py-3 px-3">Risk Priority</th>
                      <th className="py-3 px-3">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMachines.map((m) => (
                      <tr
                        key={m.id}
                        className="border-b border-[var(--border)] hover:bg-[var(--surface-2)] transition-colors"
                      >
                        <td className="py-3 px-3 font-extrabold">{m.name}</td>
                        <td className="py-3 px-3 font-mono-num font-bold">{m.sections}</td>
                        <td className="py-3 px-3 font-mono-num font-bold text-[var(--danger)]">
                          {m.old361}
                        </td>
                        <td className="py-3 px-3 font-mono-num font-bold">{m.kw4_239}</td>
                        <td className="py-3 px-3 font-mono-num font-bold text-[var(--accent)]">
                          {m.new851}
                        </td>
                        <td className="py-3 px-3 font-mono-num font-bold text-[var(--warn)]">
                          {m.diff}
                        </td>
                        <td className="py-3 px-3">
                          {m.id === '21/TG' ? (
                            <span className="rounded-full bg-[var(--danger-soft)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[var(--danger)]">
                              Critical #1
                            </span>
                          ) : m.id === '12/DG' ? (
                            <span className="rounded-full bg-[var(--danger-soft)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[var(--danger)]">
                              100% Legacy
                            </span>
                          ) : m.diff > 0 ? (
                            <span className="rounded-full bg-[var(--warn-soft)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[var(--warn)]">
                              Has Gap
                            </span>
                          ) : (
                            <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[var(--accent)]">
                              Partial New
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-[var(--muted)]">{m.note}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-[var(--border-strong)] bg-[var(--surface-2)] font-extrabold">
                      <td className="py-3 px-3">TOTAL ({filteredMachines.length} MC)</td>
                      <td className="py-3 px-3 font-mono-num">{totals.totSect}</td>
                      <td className="py-3 px-3 font-mono-num text-[var(--danger)]">{totals.totOld}</td>
                      <td className="py-3 px-3 font-mono-num">{totals.tot239}</td>
                      <td className="py-3 px-3 font-mono-num text-[var(--accent)]">{totals.totNew}</td>
                      <td className="py-3 px-3 font-mono-num text-[var(--warn)]">{totals.totDiff}</td>
                      <td colSpan={2} className="py-3 px-3 text-[var(--accent)]">
                        {totals.needNew} units needed for 100% SCS-0851
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>
          )}

          {/* COST & SPARES */}
          {(activeTab === 'overview' || activeTab === 'cost') && (
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <article className="fe-card p-6">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <h2 className="text-base font-extrabold">
                      Repair vs. New Replacement Cost (USD)
                    </h2>
                    <p className="text-xs text-[var(--muted)] mt-0.5">
                      SCS-0361 Repair ($1,078/sect · $58,212) vs. SCS-0851 New ($3,659/sect · $197,586).
                    </p>
                  </div>
                  <span className="rounded-full bg-[var(--warn-soft)] px-2.5 py-1 font-mono text-[10px] font-bold text-[var(--warn)]">
                    3.39× Delta
                  </span>
                </div>
                <CostComparisonBarChart machines={filteredMachines} isDark={isDark} />
              </article>

              <article className="fe-card p-6">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <h2 className="text-base font-extrabold">
                      Spare Parts Inventory (Good &amp; Bad Spares)
                    </h2>
                    <p className="text-xs text-[var(--muted)] mt-0.5">
                      Bad spares on hand (WS, DJ1, DJ2) vs. ready-to-deploy good spares.
                    </p>
                  </div>
                  <span className="rounded-full bg-[var(--danger-soft)] px-2.5 py-1 font-mono text-[10px] font-bold text-[var(--danger)]">
                    Store = 0 pcs
                  </span>
                </div>
                <SpareInventoryBarChart spares={SPARES} isDark={isDark} />
                <div className="mt-4 rounded-xl border-l-4 border-[var(--danger)] bg-[var(--danger-soft)] p-3.5 text-xs leading-relaxed">
                  <strong className="text-[var(--danger)]">Critical Spare Deficit:</strong>{' '}
                  Maintaining full legacy <strong>SCS-0361</strong> requires <strong>16 spares</strong> ($17,248 USD), but only <strong>12 bad spares</strong> exist (<strong>-4 pcs deficit</strong>), with <strong>0 good spares in Store</strong> (3.7% plant coverage).
                </div>
              </article>
            </section>
          )}

          {/* INTERACTIVE PHASED MIGRATION SIMULATOR */}
          {(activeTab === 'overview' || activeTab === 'simulator') && (
            <section className="fe-card p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-base font-extrabold">
                    Interactive Phased Migration &amp; Budget Simulator
                  </h2>
                  <p className="text-xs text-[var(--muted)] mt-0.5">
                    Select IS Machines or apply executive scenarios to simulate USD cost, obsolescence drop, and harvested spares.
                  </p>
                </div>
                <div className="inline-flex rounded-xl border border-[var(--border-strong)] bg-[var(--surface-2)] p-1 gap-1 self-start">
                  <button
                    type="button"
                    onClick={() => {
                      setSimMode('upgrade');
                      if (simPreset === 'ppt1' || simPreset === 'ppt2') setSimPreset('custom');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                      simMode === 'upgrade'
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    Upgrade SCS-0851 ($3,659)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSimMode('repair');
                      if (simPreset === 'ppt1' || simPreset === 'ppt2') setSimPreset('custom');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                      simMode === 'repair'
                        ? 'bg-[var(--accent)] text-white'
                        : 'text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    Repair SCS-0361 ($1,078)
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {[
                  { id: 'p1', label: 'Phase 1: Critical MC 21/TG + MC 14/DG' },
                  { id: 'ppt2', label: 'PPT Scenario 2: Mix Gap Closure (4 Old + 1 New)' },
                  { id: 'ppt1', label: 'PPT Scenario 1: Keep Legacy (16 Spares)' },
                  { id: 'full', label: 'Full Plant Migration (43 Units SCS-0851)' },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p.id as 'p1' | 'ppt1' | 'ppt2' | 'full')}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                      simPreset === p.id
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border-strong)] bg-[var(--surface-2)] text-[var(--ink-2)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
                {MACHINES.map((m) => {
                  const sel = selectedMcIds.has(m.id);
                  const u =
                    simMode === 'upgrade'
                      ? m.sections - m.new851
                      : m.old361 + m.diff + m.kw4_239;
                  const c = u * (simMode === 'upgrade' ? UNIT_COST.new851 : UNIT_COST.old361);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setSimPreset('custom');
                        setSelectedMcIds((prev) => {
                          const next = new Set(prev);
                          if (next.has(m.id)) next.delete(m.id);
                          else next.add(m.id);
                          return next;
                        });
                      }}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                        sel
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-[var(--border-strong)] bg-[var(--surface-2)] hover:border-[var(--accent)]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-extrabold">
                        <span className="flex items-center gap-1.5">
                          <CheckCircle2
                            className={`h-4 w-4 ${
                              sel ? 'text-[var(--accent)]' : 'text-[var(--muted)] opacity-40'
                            }`}
                          />
                          {m.name}
                        </span>
                        <span className="font-mono-num text-[var(--accent)]">{formatUsd(c)}</span>
                      </div>
                      <div className="mt-1 text-[11px] text-[var(--muted)]">
                        {u} units · Frees {m.old361} legacy spares if upgraded
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-2)] p-4">
                <div>
                  <div className="font-mono text-[10px] uppercase text-[var(--muted)]">
                    Selected Scope
                  </div>
                  <div className="mt-1 font-mono-num text-xl font-extrabold">
                    {simSummary.units} Units
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-[var(--muted)]">
                    Estimated Budget
                  </div>
                  <div className="mt-1 font-mono-num text-xl font-extrabold text-[var(--accent)]">
                    {formatUsd(simSummary.cost)}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-[var(--muted)]">
                    Harvested Spares
                  </div>
                  <div className="mt-1 font-mono-num text-xl font-extrabold text-emerald-500">
                    +{simSummary.harvested} pcs
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-[var(--muted)]">
                    Strategic Impact
                  </div>
                  <div className="mt-1 text-xs font-bold leading-snug">{simSummary.note}</div>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
