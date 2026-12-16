'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Cpu,
  DollarSign,
  Languages,
  Maximize2,
  Minimize2,
  Moon,
  Printer,
  ShieldAlert,
  Sun,
} from 'lucide-react';
import { Lang, MACHINES, SPARES, UNIT_COST, formatUsd } from '@/data/daEsoData';
import { IsMachineBanner } from '@/components/IsMachineBanner';
import {
  CostComparisonBarChart,
  FleetCompositionDonut,
  LegacyMachineBarChart,
  SpareInventoryBarChart,
} from '@/components/Charts';

type LineFilter = 'ALL' | 'DG' | 'TG';

export default function DashboardPage() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [lang, setLang] = useState<Lang>('en');
  const [lineFilter, setLineFilter] = useState<LineFilter>('ALL');
  const [presentation, setPresentation] = useState(false);

  // Simulator state
  const [simMode, setSimMode] = useState<'upgrade' | 'repair'>('upgrade');
  const [simPreset, setSimPreset] = useState<'p1' | 'ppt1' | 'ppt2' | 'full' | 'custom'>('p1');
  const [selectedMcIds, setSelectedMcIds] = useState<Set<string>>(
    () => new Set(['21/TG', '14/DG'])
  );

  const isDark = theme === 'dark';
  const isId = lang === 'id';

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

  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setPresentation(false);
      }
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const filteredMachines = useMemo(() => {
    return MACHINES.filter((m) => lineFilter === 'ALL' || m.lineType === lineFilter);
  }, [lineFilter]);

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
      note = isId
        ? 'Skenario 1: Pertahankan SCS-0361 (butuh 16 spare vs 12 bad spare = defisit -4 pcs)'
        : 'Scenario 1: Keep SCS-0361 (16 spares needed vs 12 bad spares = -4 pcs deficit)';
    } else if (simPreset === 'ppt2') {
      units = 5;
      cost = 4 * UNIT_COST.old361 + UNIT_COST.new851;
      note = isId
        ? 'Hitungan persis: $7,971 (4×$1,078 + 1×$3,659) · Ref PPT: $8,007'
        : 'Exact calc: $7,971 (4×$1,078 + 1×$3,659) · PPT ref: $8,007';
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
          ? isId
            ? `Risiko unit obsolete plant turun dari 70.4% → ${newPct}%`
            : `Plant obsolete exposure drops from 70.4% → ${newPct}%`
          : isId
            ? 'Mempertahankan tipe lama SCS-0361 pada mesin terpilih'
            : 'Maintains legacy SCS-0361 on selected machines';
    }
    return { units, cost, harvested, note };
  }, [simPreset, simMode, selectedMcIds, isId]);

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
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)] transition-colors duration-200">
      {/* CLEAN SINGLE-ROW FULL-WIDTH HEADER */}
      {!presentation && (
        <header className="no-print sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-md">
          <div className="max-w-[1440px] mx-auto px-5 md:px-8 py-3 flex items-center justify-between gap-3 flex-wrap">
            {/* Brand Lockup with KCI Logo */}
            <div className="flex items-center gap-3.5">
              <div className="rounded-xl bg-white p-1.5 shadow-sm border border-slate-200/80">
                <img src="/kci-logo.png" alt="KCI Logo" className="h-7 w-auto block" />
              </div>
              <div>
                <div className="text-sm font-extrabold tracking-tight leading-tight">
                  Forming Electric
                </div>
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Jakarta Plant · DA ESO Initiative
                </div>
              </div>
            </div>

            {/* Line Filter + EN/ID + Icon-only Controls */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="inline-flex rounded-xl border border-[var(--border-strong)] bg-[var(--surface-2)] p-1 gap-1">
                {(['ALL', 'DG', 'TG'] as LineFilter[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setLineFilter(f)}
                    className={`fe-interactive px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      lineFilter === f
                        ? 'bg-[var(--accent)] text-white shadow-xs'
                        : 'text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {f === 'ALL'
                      ? isId
                        ? 'Semua (6 MC)'
                        : 'All (6 MC)'
                      : f === 'DG'
                        ? 'Double Gob'
                        : 'Triple Gob'}
                  </button>
                ))}
              </div>

              {/* Language Switcher EN / ID */}
              <button
                type="button"
                onClick={() => setLang((l) => (l === 'en' ? 'id' : 'en'))}
                title={isId ? 'Switch to English' : 'Ganti ke Bahasa Indonesia'}
                className="fe-interactive h-9 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-xs font-extrabold text-[var(--ink)] hover:border-[var(--accent)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Languages className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>{lang.toUpperCase()}</span>
              </button>

              {/* Icon-only: Dark/Light */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                title={isDark ? (isId ? 'Mode Terang' : 'Light Mode') : (isId ? 'Mode Gelap' : 'Dark Mode')}
                className="fe-interactive h-9 w-9 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)] grid place-items-center cursor-pointer"
              >
                {isDark ? (
                  <Sun className="h-4 w-4 text-amber-400" />
                ) : (
                  <Moon className="h-4 w-4 text-emerald-700" />
                )}
              </button>

              {/* Icon-only: Presentation */}
              <button
                type="button"
                onClick={togglePresentation}
                aria-label="Presentation Mode"
                title={isId ? 'Mode Presentasi' : 'Presentation Mode'}
                className="fe-interactive h-9 w-9 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)] grid place-items-center cursor-pointer"
              >
                <Maximize2 className="h-4 w-4" />
              </button>

              {/* Icon-only: Export PDF */}
              <button
                type="button"
                onClick={() => window.print()}
                aria-label="Export PDF"
                title={isId ? 'Cetak / Export PDF' : 'Print / Export PDF'}
                className="fe-interactive h-9 w-9 rounded-xl bg-[var(--accent)] hover:brightness-110 text-white grid place-items-center shadow-sm cursor-pointer"
              >
                <Printer className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>
      )}

      {presentation && (
        <button
          type="button"
          onClick={togglePresentation}
          title={isId ? 'Keluar Presentasi' : 'Exit Presentation'}
          className="fe-interactive no-print fixed top-4 right-4 z-50 h-9 w-9 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] shadow-lg grid place-items-center cursor-pointer"
        >
          <Minimize2 className="h-4 w-4" />
        </button>
      )}

      {/* SINGLE-PAGE FULL-WIDTH CONTENT */}
      <main className="p-5 md:p-8 max-w-[1440px] w-full mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-[var(--accent)]">
              {isId
                ? 'KCI Plant Jakarta · Inisiatif Drive Amplifier ESO'
                : 'KCI Jakarta Plant · Drive Amplifier ESO Initiative'}
            </div>
            <h1 className="text-2xl md:text-[28px] font-extrabold tracking-tight mt-0.5">
              {isId
                ? 'Analisa Modernisasi & Risiko Drive Amplifier'
                : 'Executive Modernization & Risk Analytics'}
            </h1>
          </div>
          <div className="text-xs text-[var(--muted)] font-medium">
            {isId
              ? '325W Drive Amp · SCS-0361 (Obsolete) vs. SCS-0851 (Produksi Emhart)'
              : '325W Drive Amp · SCS-0361 (Obsolete) vs. SCS-0851 (Emhart Production)'}
          </div>
        </div>

        {/* Switchable Wide IS Machine Banner */}
        <IsMachineBanner lang={lang} />

        {/* 4 KPI CARDS (COMPACT SINGLE ROW ON DESKTOP/LAPTOP) */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <article className="fe-card-hero p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-emerald-100">
                {isId ? 'Kapasitas Standar' : 'Standard Scope'}
              </span>
              <Cpu className="h-4 w-4 text-emerald-200 shrink-0" />
            </div>
            <div className="mt-2 font-mono-num text-2xl font-extrabold">
              {totals.totSect}{' '}
              <span className="text-xs font-semibold text-emerald-100/85">
                {isId ? 'Section' : 'Sections'}
              </span>
            </div>
            <div className="mt-1.5 text-[11px] text-emerald-100/85">
              {filteredMachines.length} {isId ? 'Mesin IS · 325W DA' : 'IS Machines · 325W DA'}
            </div>
          </article>

          <article className="fe-card p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--muted)]">
                {isId ? 'Eksposur Obsolete' : 'Obsolete Exposure'}
              </span>
              <AlertTriangle className="h-4 w-4 text-[var(--danger)] shrink-0" />
            </div>
            <div className="mt-2 font-mono-num text-2xl font-extrabold">{totals.legacyPct}%</div>
            <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[var(--muted)] flex-wrap">
              <span className="rounded-full bg-[var(--danger-soft)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--danger)]">
                {totals.totOld} SCS-0361
              </span>
              <span>
                {totals.newPct}% {isId ? 'Baru' : 'New'} ({totals.totNew})
              </span>
            </div>
          </article>

          <article className="fe-card p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--muted)]">
                {isId ? 'Gap & Buffer' : 'Gap & Buffer'}
              </span>
              <ShieldAlert className="h-4 w-4 text-[var(--warn)] shrink-0" />
            </div>
            <div className="mt-2 font-mono-num text-2xl font-extrabold">
              {totals.needStd}{' '}
              <span className="text-xs font-semibold text-[var(--muted)]">
                {isId ? 'DA Butuh' : 'DA Needed'}
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[var(--muted)] flex-wrap">
              <span className="rounded-full bg-[var(--warn-soft)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--warn)]">
                {totals.totDiff} Diff + {totals.tot239} (4KW)
              </span>
              <span>Store: 0</span>
            </div>
          </article>

          <article className="fe-card p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--muted)]">
                {isId ? 'Target Migrasi' : 'Migration Target'}
              </span>
              <DollarSign className="h-4 w-4 text-[var(--accent)] shrink-0" />
            </div>
            <div className="mt-2 font-mono-num text-2xl font-extrabold">
              {formatUsd(totals.needNew * UNIT_COST.new851)}
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[var(--muted)] flex-wrap">
              <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--accent)]">
                {totals.needNew} × SCS-0851
              </span>
              <span>vs {formatUsd(totals.totSect * UNIT_COST.old361)}</span>
            </div>
          </article>
        </section>

        {/* ROW 1: DONUT COMPOSITION + OBSOLETE VS NEW BAR CHART */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <article className="fe-card p-6">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-extrabold">
                  {isId
                    ? `Komposisi Fleet 100% (${totals.totSect} Section)`
                    : `100% Fleet Composition (${totals.totSect} Sections)`}
                </h2>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  {isId
                    ? 'Rincian lengkap 54 section (melengkapi selisih 77% / 13% di slide PPT). Arahkan kursor untuk detail.'
                    : 'Reconciled breakdown resolving the PPT 77% / 13% slide gap. Hover segments for details.'}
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
                lang={lang}
              />
              <div className="flex-1 w-full grid gap-2.5">
                {[
                  {
                    label: 'SCS-0361 (Obsolete)',
                    val: totals.totOld,
                    color: '#f43f5e',
                  },
                  {
                    label: isId ? 'SCS-0851 (Produksi Baru)' : 'SCS-0851 (Production)',
                    val: totals.totNew,
                    color: '#10b981',
                  },
                  {
                    label: isId ? 'Diff / Slot Kosong' : 'Diff / Missing Slot',
                    val: totals.totDiff,
                    color: '#f59e0b',
                  },
                  {
                    label: isId ? 'SCS-0239 (Mismatch 4KW)' : 'SCS-0239 (4KW Mismatch)',
                    val: totals.tot239,
                    color: '#0ea5e9',
                  },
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
                  {isId
                    ? 'Drive Amp Tipe Lama vs. Baru per Mesin'
                    : 'Obsolete vs. New Drive Amp by Machine'}
                </h2>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  {isId
                    ? 'MC 21/TG (9 unit lama) & MC 12/DG (8 unit lama, 100% old) memiliki risiko tertinggi.'
                    : 'MC 21/TG (9 legacy) & MC 12/DG (8 legacy, 100% old) carry the highest risk.'}
                </p>
              </div>
              <BarChart3 className="h-4 w-4 text-[var(--accent)]" />
            </div>
            <LegacyMachineBarChart machines={filteredMachines} isDark={isDark} lang={lang} />
          </article>
        </section>

        {/* ROW 2: STANDARD VS ACTUAL AUDIT TABLE */}
        <section className="fe-card p-6">
          <div className="flex items-start justify-between gap-3 mb-4 flex-wrap">
            <div>
              <h2 className="text-base font-extrabold">
                {isId
                  ? 'Audit Drive Amplifier: Standar vs. Aktual'
                  : 'Standard vs. Actual Drive Amplifier Audit'}
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {isId
                  ? 'Verifikasi lengkap tiap mesin pada 54 section standar 325W.'
                  : 'Full machine-by-machine verification across 54 standard 325W sections.'}
              </p>
            </div>
            <span className="rounded-full bg-[var(--info-soft)] px-3 py-1 font-mono text-[10.5px] font-bold text-[var(--info)]">
              {isId ? 'Sumber: PPT DA ESO Jakarta' : 'Source: DA ESO Jakarta PPT'}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-center text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-strong)] bg-[var(--surface-2)] font-mono text-[10.5px] uppercase text-[var(--muted)]">
                  <th className="py-3 px-3 text-center">{isId ? 'Mesin' : 'Machine'}</th>
                  <th className="py-3 px-3 text-center">Std Sect</th>
                  <th className="py-3 px-3 text-center">{isId ? 'SCS-0361 (Lama)' : 'SCS-0361 (Old)'}</th>
                  <th className="py-3 px-3 text-center">SCS-0239 (4KW)</th>
                  <th className="py-3 px-3 text-center">{isId ? 'SCS-0851 (Baru)' : 'SCS-0851 (New)'}</th>
                  <th className="py-3 px-3 text-center">Diff (Gap)</th>
                  <th className="py-3 px-3 text-center">{isId ? 'Prioritas Risiko' : 'Risk Priority'}</th>
                  <th className="py-3 px-3 text-center">{isId ? 'Catatan' : 'Notes'}</th>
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
                          {isId ? 'Kritis #1' : 'Critical #1'}
                        </span>
                      ) : m.id === '12/DG' ? (
                        <span className="rounded-full bg-[var(--danger-soft)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[var(--danger)]">
                          {isId ? '100% Lama' : '100% Legacy'}
                        </span>
                      ) : m.diff > 0 ? (
                        <span className="rounded-full bg-[var(--warn-soft)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[var(--warn)]">
                          {isId ? 'Ada Gap' : 'Has Gap'}
                        </span>
                      ) : (
                        <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[var(--accent)]">
                          {isId ? 'Sebagian Baru' : 'Partial New'}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-[var(--muted)]">
                      {isId ? m.noteId : m.noteEn}
                    </td>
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
                    {isId
                      ? `${totals.needNew} unit dibutuhkan untuk 100% SCS-0851`
                      : `${totals.needNew} units needed for 100% SCS-0851`}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        {/* ROW 3: COST & SPARES */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <article className="fe-card p-6">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-extrabold">
                  {isId
                    ? 'Perbandingan Biaya Repair vs. Unit Baru (USD)'
                    : 'Repair vs. New Replacement Cost (USD)'}
                </h2>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  {isId
                    ? 'Repair SCS-0361 ($1,078/sect · $58,212) vs. Baru SCS-0851 ($3,659/sect · $197,586).'
                    : 'SCS-0361 Repair ($1,078/sect · $58,212) vs. SCS-0851 New ($3,659/sect · $197,586).'}
                </p>
              </div>
              <span className="rounded-full bg-[var(--warn-soft)] px-2.5 py-1 font-mono text-[10px] font-bold text-[var(--warn)]">
                {isId ? 'Selisih 3,39×' : '3.39× Delta'}
              </span>
            </div>
            <CostComparisonBarChart machines={filteredMachines} isDark={isDark} lang={lang} />
          </article>

          <article className="fe-card p-6">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-extrabold">
                  {isId
                    ? 'Stok Spare Part (Good & Bad Spare)'
                    : 'Spare Parts Inventory (Good & Bad Spares)'}
                </h2>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  {isId
                    ? 'Bad spare di lapangan (WS, DJ1, DJ2) vs. good spare siap pakai.'
                    : 'Bad spares on hand (WS, DJ1, DJ2) vs. ready-to-deploy good spares.'}
                </p>
              </div>
              <span className="rounded-full bg-[var(--danger-soft)] px-2.5 py-1 font-mono text-[10px] font-bold text-[var(--danger)]">
                Store = 0 pcs
              </span>
            </div>
            <SpareInventoryBarChart spares={SPARES} isDark={isDark} lang={lang} />
            <div className="mt-4 rounded-xl border-l-4 border-[var(--danger)] bg-[var(--danger-soft)] p-3.5 text-xs leading-relaxed">
              <strong className="text-[var(--danger)]">
                {isId ? 'Peringatan Defisit Spare:' : 'Critical Spare Deficit:'}
              </strong>{' '}
              {isId ? (
                <>
                  Mempertahankan tipe lama <strong>SCS-0361</strong> butuh minimal{' '}
                  <strong>16 spare</strong> ($17,248 USD), namun bad spare hanya ada{' '}
                  <strong>12 pcs</strong> (<strong>defisit -4 pcs</strong>), dengan{' '}
                  <strong>0 good spare di Store</strong> (cadangan plant hanya 3,7%).
                </>
              ) : (
                <>
                  Maintaining full legacy <strong>SCS-0361</strong> requires{' '}
                  <strong>16 spares</strong> ($17,248 USD), but only <strong>12 bad spares</strong>{' '}
                  exist (<strong>-4 pcs deficit</strong>), with <strong>0 good spares in Store</strong>{' '}
                  (3.7% plant coverage).
                </>
              )}
            </div>
          </article>
        </section>

        {/* ROW 4: INTERACTIVE PHASED MIGRATION SIMULATOR */}
        <section className="fe-card p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-extrabold">
                {isId
                  ? 'Simulator Migrasi Bertahap & Anggaran Interaktif'
                  : 'Interactive Phased Migration & Budget Simulator'}
              </h2>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {isId
                  ? 'Pilih mesin atau skenario di bawah untuk menghitung estimasi biaya USD, penurunan risiko, dan spare lama yang bisa dialihkan.'
                  : 'Select IS Machines or apply executive scenarios to simulate USD cost, obsolescence drop, and harvested spares.'}
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-[var(--border-strong)] bg-[var(--surface-2)] p-1 gap-1 self-start">
              <button
                type="button"
                onClick={() => {
                  setSimMode('upgrade');
                  if (simPreset === 'ppt1' || simPreset === 'ppt2') setSimPreset('custom');
                }}
                className={`fe-interactive px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  simMode === 'upgrade'
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {isId ? 'Upgrade SCS-0851 ($3,659)' : 'Upgrade SCS-0851 ($3,659)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSimMode('repair');
                  if (simPreset === 'ppt1' || simPreset === 'ppt2') setSimPreset('custom');
                }}
                className={`fe-interactive px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  simMode === 'repair'
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {isId ? 'Repair SCS-0361 ($1,078)' : 'Repair SCS-0361 ($1,078)'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {[
              {
                id: 'p1',
                label: isId
                  ? 'Fase 1: Kritis MC 21/TG + MC 14/DG'
                  : 'Phase 1: Critical MC 21/TG + MC 14/DG',
              },
              {
                id: 'ppt2',
                label: isId
                  ? 'Skenario 2: Mix Gap (4 Lama + 1 Baru)'
                  : 'Scenario 2: Mix Gap Closure (4 Old + 1 New)',
              },
              {
                id: 'ppt1',
                label: isId
                  ? 'Skenario 1: Tipe Lama (16 Spare)'
                  : 'Scenario 1: Keep Legacy (16 Spares)',
              },
              {
                id: 'full',
                label: isId
                  ? 'Migrasi Penuh Plant (43 Unit SCS-0851)'
                  : 'Full Plant Migration (43 Units SCS-0851)',
              },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id as 'p1' | 'ppt1' | 'ppt2' | 'full')}
                className={`fe-interactive px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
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
                simMode === 'upgrade' ? m.sections - m.new851 : m.old361 + m.diff + m.kw4_239;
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
                  className={`fe-interactive p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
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
                    {isId
                      ? `${u} unit · Membebaskan ${m.old361} spare lama jika di-upgrade`
                      : `${u} units · Frees ${m.old361} legacy spares if upgraded`}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-2)] p-4">
            <div>
              <div className="font-mono text-[10px] uppercase text-[var(--muted)]">
                {isId ? 'Cakupan Terpilih' : 'Selected Scope'}
              </div>
              <div className="mt-1 font-mono-num text-xl font-extrabold">
                {simSummary.units} {isId ? 'Unit' : 'Units'}
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-[var(--muted)]">
                {isId ? 'Estimasi Anggaran' : 'Estimated Budget'}
              </div>
              <div className="mt-1 font-mono-num text-xl font-extrabold text-[var(--accent)]">
                {formatUsd(simSummary.cost)}
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-[var(--muted)]">
                {isId ? 'Spare Lama Tersedia' : 'Harvested Spares'}
              </div>
              <div className="mt-1 font-mono-num text-xl font-extrabold text-emerald-500">
                +{simSummary.harvested} pcs
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-[var(--muted)]">
                {isId ? 'Dampak Strategis' : 'Strategic Impact'}
              </div>
              <div className="mt-1 text-xs font-bold leading-snug">{simSummary.note}</div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl border border-[var(--border)] bg-[var(--accent-soft)]/40 p-3.5 text-[11px] leading-relaxed text-[var(--ink-2)]">
            <div>
              <strong className="text-[var(--ink)] block mb-0.5">
                {isId ? '1. Mode Upgrade vs. Repair' : '1. Upgrade vs. Repair Mode'}
              </strong>
              {isId
                ? 'Bandingkan biaya beli unit baru SCS-0851 ($3,659) vs. perbaikan unit lama SCS-0361 ($1,078).'
                : 'Compare buying new SCS-0851 units ($3,659) vs. repairing legacy SCS-0361 ($1,078).'}
            </div>
            <div>
              <strong className="text-[var(--ink)] block mb-0.5">
                {isId ? '2. Skenario & Pilih Mesin' : '2. Scenarios & Machine Picks'}
              </strong>
              {isId
                ? 'Klik 4 skenario cepat di atas atau centang mesin (MC 11–24) secara manual sesuai anggaran.'
                : 'Use the 4 preset scenarios above or toggle individual machines (MC 11–24) to match budget.'}
            </div>
            <div>
              <strong className="text-[var(--ink)] block mb-0.5">
                {isId ? '3. Spare Lama Tersedia (+pcs)' : '3. Harvested Spares (+pcs)'}
              </strong>
              {isId
                ? 'Unit SCS-0361 sehat yang dilepas dari mesin ter-upgrade dan dialihkan jadi stok cadangan mesin lain.'
                : 'Healthy SCS-0361 units freed from upgraded machines to serve as spare buffer for other lines.'}
            </div>
            <div>
              <strong className="text-[var(--ink)] block mb-0.5">
                {isId ? '4. Dampak Strategis' : '4. Strategic Impact'}
              </strong>
              {isId
                ? 'Menunjukkan penurunan persentase unit obsolete (70.4%) di seluruh plant setelah eksekusi.'
                : 'Shows the plant-wide obsolete exposure drop (from 70.4%) after executing the selection.'}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
