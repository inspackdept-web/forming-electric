'use client';

import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { Lang, MachineAudit, SpareInventory, UNIT_COST, formatUsd } from '@/data/daEsoData';

const BLACK_TOOLTIP = {
  enabled: true,
  backgroundColor: '#090d16',
  titleColor: '#ffffff',
  bodyColor: '#e2e8f0',
  borderColor: 'rgba(52, 211, 153, 0.35)',
  borderWidth: 1,
  padding: 12,
  cornerRadius: 10,
  titleFont: { family: 'Plus Jakarta Sans, sans-serif', size: 12, weight: 700 },
  bodyFont: { family: 'JetBrains Mono, monospace', size: 11.5, weight: 600 },
  displayColors: true,
  boxPadding: 5,
};

interface DonutProps {
  totSect: number;
  totOld: number;
  totNew: number;
  tot239: number;
  totDiff: number;
  isDark: boolean;
  lang: Lang;
}

export function FleetCompositionDonut({
  totSect,
  totOld,
  totNew,
  tot239,
  totDiff,
  isDark,
  lang,
}: DonutProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);
  const isId = lang === 'id';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (chartRef.current) chartRef.current.destroy();

    chartRef.current = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: isId
          ? [
              'SCS-0361-GR01 (Obsolete)',
              'SCS-0851-GR01 (Produksi Baru)',
              'Diff / Slot Kosong',
              'SCS-0239 (Mismatch 4KW)',
            ]
          : [
              'SCS-0361-GR01 (Obsolete)',
              'SCS-0851-GR01 (Production)',
              'Diff / Missing Slot',
              'SCS-0239 (4KW Mismatch)',
            ],
        datasets: [
          {
            data: [totOld, totNew, totDiff, tot239],
            backgroundColor: ['#f43f5e', '#10b981', '#f59e0b', '#0ea5e9'],
            hoverBackgroundColor: ['#fb7185', '#34d399', '#fbbf24', '#38bdf8'],
            borderColor: isDark ? '#0b1a13' : '#ffffff',
            hoverBorderColor: '#ffffff',
            borderWidth: 3,
            hoverBorderWidth: 4,
            hoverOffset: 16,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        onHover: (event, elements) => {
          const target = event.native?.target as HTMLElement | null;
          if (target) target.style.cursor = elements.length ? 'pointer' : 'default';
        },
        transitions: {
          active: {
            animation: { duration: 320, easing: 'easeOutQuart' },
          },
        },
        animation: {
          animateRotate: true,
          animateScale: true,
          duration: 950,
          easing: 'easeOutQuart',
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            ...BLACK_TOOLTIP,
            callbacks: {
              label: (ctx) => {
                const v = Number(ctx.raw || 0);
                const pct = totSect ? ((v / totSect) * 100).toFixed(1) : '0.0';
                return ` ${v} ${isId ? 'unit' : 'units'} (${pct}%)`;
              },
            },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
    };
  }, [totSect, totOld, totNew, tot239, totDiff, isDark, isId]);

  return (
    <div className="relative h-[190px] w-[190px] shrink-0">
      <canvas ref={canvasRef} />
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono-num text-2xl font-extrabold">{totSect}</span>
        <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
          {isId ? 'Section' : 'Sections'}
        </span>
      </div>
    </div>
  );
}

export function LegacyMachineBarChart({
  machines,
  isDark,
  lang,
}: {
  machines: MachineAudit[];
  isDark: boolean;
  lang: Lang;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);
  const isId = lang === 'id';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (chartRef.current) chartRef.current.destroy();

    const gridColor = isDark ? 'rgba(52, 211, 153, 0.1)' : '#e2ece7';
    const tickColor = isDark ? '#86a395' : '#647b70';

    chartRef.current = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: machines.map((m) => m.name),
        datasets: [
          {
            label: isId ? 'SCS-0361 (Lama)' : 'SCS-0361 (Obsolete)',
            data: machines.map((m) => m.old361),
            backgroundColor: machines.map((m) =>
              m.old361 >= 8 ? '#f43f5e' : m.old361 >= 5 ? '#10b981' : '#34d399'
            ),
            hoverBackgroundColor: machines.map((m) =>
              m.old361 >= 8 ? '#fb7185' : '#34d399'
            ),
            hoverBorderColor: '#ffffff',
            hoverBorderWidth: 2,
            borderRadius: 12,
            borderSkipped: false,
            barPercentage: 0.56,
          },
          {
            label: isId ? 'SCS-0851 (Baru)' : 'SCS-0851 (New)',
            data: machines.map((m) => m.new851),
            backgroundColor: isDark ? 'rgba(56, 189, 248, 0.75)' : '#0e4da4',
            hoverBackgroundColor: '#38bdf8',
            hoverBorderColor: '#ffffff',
            hoverBorderWidth: 2,
            borderRadius: 12,
            borderSkipped: false,
            barPercentage: 0.56,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        onHover: (event, elements) => {
          const target = event.native?.target as HTMLElement | null;
          if (target) target.style.cursor = elements.length ? 'pointer' : 'default';
        },
        transitions: {
          active: {
            animation: { duration: 280, easing: 'easeOutQuart' },
          },
        },
        animation: { duration: 900, easing: 'easeOutQuart' },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: tickColor, font: { weight: 700, size: 11 } },
          },
          y: {
            beginAtZero: true,
            suggestedMax: 10,
            grid: { color: gridColor },
            ticks: { stepSize: 2, color: tickColor, font: { family: 'JetBrains Mono', size: 11 } },
          },
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: tickColor,
              usePointStyle: true,
              pointStyle: 'circle',
              padding: 16,
              font: { size: 11, weight: 600 },
            },
          },
          tooltip: {
            ...BLACK_TOOLTIP,
            callbacks: {
              afterBody: (items) => {
                const idx = items[0]?.dataIndex ?? 0;
                const m = machines[idx];
                if (!m) return '';
                const pct = Math.round((m.old361 / m.sections) * 100);
                return isId
                  ? `Standar: ${m.sections} sect · Lama: ${pct}% · Diff: ${m.diff}`
                  : `Std: ${m.sections} sect · Legacy: ${pct}% · Diff: ${m.diff}`;
              },
            },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
    };
  }, [machines, isDark, isId]);

  return (
    <div className="relative h-[250px] w-full">
      <canvas ref={canvasRef} />
    </div>
  );
}

export function CostComparisonBarChart({
  machines,
  isDark,
  lang,
}: {
  machines: MachineAudit[];
  isDark: boolean;
  lang: Lang;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);
  const isId = lang === 'id';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (chartRef.current) chartRef.current.destroy();

    const gridColor = isDark ? 'rgba(52, 211, 153, 0.1)' : '#e2ece7';
    const tickColor = isDark ? '#86a395' : '#647b70';

    chartRef.current = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: machines.map((m) => m.name),
        datasets: [
          {
            label: isId ? 'Repair SCS-0361 ($1,078/sect)' : 'SCS-0361 Repair ($1,078/sect)',
            data: machines.map((m) => m.sections * UNIT_COST.old361),
            backgroundColor: '#f59e0b',
            hoverBackgroundColor: '#fbbf24',
            hoverBorderColor: '#ffffff',
            hoverBorderWidth: 2,
            borderRadius: 10,
            borderSkipped: false,
            barPercentage: 0.6,
          },
          {
            label: isId ? 'Unit Baru SCS-0851 ($3,659/sect)' : 'SCS-0851 New Part ($3,659/sect)',
            data: machines.map((m) => m.sections * UNIT_COST.new851),
            backgroundColor: '#10b981',
            hoverBackgroundColor: '#34d399',
            hoverBorderColor: '#ffffff',
            hoverBorderWidth: 2,
            borderRadius: 10,
            borderSkipped: false,
            barPercentage: 0.6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        onHover: (event, elements) => {
          const target = event.native?.target as HTMLElement | null;
          if (target) target.style.cursor = elements.length ? 'pointer' : 'default';
        },
        transitions: {
          active: {
            animation: { duration: 280, easing: 'easeOutQuart' },
          },
        },
        animation: { duration: 950, easing: 'easeOutQuart' },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: tickColor, font: { weight: 700, size: 11 } },
          },
          y: {
            beginAtZero: true,
            grid: { color: gridColor },
            ticks: {
              color: tickColor,
              font: { family: 'JetBrains Mono', size: 10.5 },
              callback: (v) => '$' + Number(v).toLocaleString('en-US'),
            },
          },
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: tickColor,
              usePointStyle: true,
              pointStyle: 'circle',
              padding: 16,
              font: { size: 11, weight: 600 },
            },
          },
          tooltip: {
            ...BLACK_TOOLTIP,
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${formatUsd(Number(ctx.raw || 0))}`,
            },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
    };
  }, [machines, isDark, isId]);

  return (
    <div className="relative h-[260px] w-full">
      <canvas ref={canvasRef} />
    </div>
  );
}

export function SpareInventoryBarChart({
  spares,
  isDark,
  lang,
}: {
  spares: SpareInventory[];
  isDark: boolean;
  lang: Lang;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);
  const isId = lang === 'id';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (chartRef.current) chartRef.current.destroy();

    const gridColor = isDark ? 'rgba(52, 211, 153, 0.1)' : '#e2ece7';
    const tickColor = isDark ? '#86a395' : '#647b70';

    chartRef.current = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: isId
          ? ['Rusak: WS', 'Rusak: DJ1', 'Rusak: DJ2', 'Bagus: Store', 'Bagus: W/S']
          : ['Bad: WS', 'Bad: DJ1', 'Bad: DJ2', 'Good: Store', 'Good: W/S'],
        datasets: [
          {
            label: isId ? spares[0].typeId : spares[0].typeEn,
            data: [
              spares[0].wsBad,
              spares[0].dj1Bad,
              spares[0].dj2Bad,
              spares[0].storeGood,
              spares[0].workshopGood,
            ],
            backgroundColor: '#f43f5e',
            hoverBackgroundColor: '#fb7185',
            hoverBorderColor: '#ffffff',
            hoverBorderWidth: 2,
            borderRadius: 10,
            borderSkipped: false,
          },
          {
            label: isId ? spares[1].typeId : spares[1].typeEn,
            data: [
              spares[1].wsBad,
              spares[1].dj1Bad,
              spares[1].dj2Bad,
              spares[1].storeGood,
              spares[1].workshopGood,
            ],
            backgroundColor: '#10b981',
            hoverBackgroundColor: '#34d399',
            hoverBorderColor: '#ffffff',
            hoverBorderWidth: 2,
            borderRadius: 10,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        onHover: (event, elements) => {
          const target = event.native?.target as HTMLElement | null;
          if (target) target.style.cursor = elements.length ? 'pointer' : 'default';
        },
        transitions: {
          active: {
            animation: { duration: 280, easing: 'easeOutQuart' },
          },
        },
        animation: { duration: 900, easing: 'easeOutQuart' },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: tickColor, font: { weight: 700, size: 11 } },
          },
          y: {
            beginAtZero: true,
            suggestedMax: 9,
            grid: { color: gridColor },
            ticks: { stepSize: 2, color: tickColor, font: { family: 'JetBrains Mono', size: 11 } },
          },
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: tickColor,
              usePointStyle: true,
              pointStyle: 'circle',
              padding: 14,
              font: { size: 11, weight: 600 },
            },
          },
          tooltip: {
            ...BLACK_TOOLTIP,
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${ctx.raw} pcs`,
            },
          },
        },
      },
    });

    return () => {
      chartRef.current?.destroy();
    };
  }, [spares, isDark, isId]);

  return (
    <div className="relative h-[230px] w-full">
      <canvas ref={canvasRef} />
    </div>
  );
}
