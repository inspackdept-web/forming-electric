'use client';

import { useState } from 'react';
import { Zap } from 'lucide-react';
import { Lang } from '@/data/daEsoData';

export function IsMachineBanner({ lang = 'en' }: { lang?: Lang }) {
  const [mode, setMode] = useState<'8sect' | '12sect'>('8sect');
  const is12 = mode === '12sect';
  const isId = lang === 'id';

  const xs8 = [34, 86, 138, 190, 242, 294, 346, 398];
  const xs12 = [26, 64, 102, 140, 178, 216, 254, 292, 330, 368, 406, 444];

  return (
    <section
      className="relative overflow-hidden rounded-[22px] p-6 md:px-8 md:py-6 text-white shadow-xl border border-emerald-400/20"
      style={{
        background:
          'linear-gradient(125deg, #061b12 0%, #0b3322 52%, #0c3b3e 100%)',
      }}
    >
      {/* Subtle Blueprint Grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />

      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="max-w-[470px] flex-1">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/15 px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-wider text-emerald-300 mb-3">
            <Zap className="h-3 w-3" />
            {isId ? 'Forming Electric · Telemetri Line' : 'Forming Electric · Live Line Telemetry'}
          </div>
          <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-white mb-2">
            {is12
              ? 'Triple Gob · 12-Section IS Machine'
              : 'Double Gob · 8-Section IS Machine'}
          </h2>
          <p className="text-[13px] leading-relaxed text-slate-300 mb-4">
            {is12
              ? isId
                ? 'Aktif di MC 21/TG & MC 24/TG (total 24 section Drive Amplifier). Pilih tampilan di bawah untuk melihat line Double Gob.'
                : 'Active on MC 21/TG & MC 24/TG (24 Drive Amplifier sections total). Switch view below to inspect Double Gob lines.'
              : isId
                ? 'Aktif di MC 11/DG, MC 12/DG, MC 14/DG & MC 22/DG (total 30 section Drive Amplifier). Pilih tampilan di bawah untuk melihat line Triple Gob.'
                : 'Active on MC 11/DG, MC 12/DG, MC 14/DG & MC 22/DG (30 Drive Amplifier sections total). Switch view below to inspect Triple Gob lines.'}
          </p>

          <div className="inline-flex rounded-xl border border-white/15 bg-white/10 p-1 gap-1">
            <button
              type="button"
              onClick={() => setMode('8sect')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                !is12
                  ? 'bg-gradient-to-r from-[#0e4da4] to-[#009944] text-white shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              8-Section Double Gob
            </button>
            <button
              type="button"
              onClick={() => setMode('12sect')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                is12
                  ? 'bg-gradient-to-r from-[#0e4da4] to-[#009944] text-white shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              12-Section Triple Gob
            </button>
          </div>
        </div>

        <div className="flex-1 flex justify-center lg:justify-end w-full min-w-0">
          {!is12 ? (
            <svg
              className="hero-art"
              viewBox="0 0 460 210"
              role="img"
              aria-label="8 Section IS Machine Double Gob Animation"
            >
              <defs>
                <linearGradient id="moltenGob" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="45%" stopColor="#f97316" />
                  <stop offset="100%" stopColor="#dc2626" />
                </linearGradient>
                <linearGradient id="redBottle" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fca5a5" />
                  <stop offset="35%" stopColor="#ef4444" />
                  <stop offset="100%" stopColor="#b91c1c" />
                </linearGradient>
                <linearGradient id="moldMetal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#334155" />
                  <stop offset="100%" stopColor="#0f172a" />
                </linearGradient>
                <radialGradient id="redGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ff6b35" stopOpacity="0.9" />
                  <stop offset="55%" stopColor="#ef4444" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                </radialGradient>
                <clipPath id="convClip">
                  <rect x="10" y="60" width="438" height="130" rx="4" />
                </clipPath>
                <path id="chute1" d="M216 40 C160 56, 52 62, 34 100" />
                <path id="chute2" d="M216 40 C172 58, 98 66, 86 100" />
                <path id="chute3" d="M216 40 C188 60, 146 70, 138 100" />
                <path id="chute4" d="M216 40 C205 62, 194 75, 190 100" />
                <path id="chute5" d="M216 40 C227 62, 238 75, 242 100" />
                <path id="chute6" d="M216 40 C244 60, 286 70, 294 100" />
                <path id="chute7" d="M216 40 C260 58, 334 66, 346 100" />
                <path id="chute8" d="M216 40 C272 56, 380 62, 398 100" />
                <g id="redBottleShape">
                  <path
                    d="M-4.4 0 V-13 Q-4.4-16.5 -2-19 V-26.5 H2 V-19 Q4.4-16.5 4.4-13 V0 Q4.4 2.5 2 2.5 H-2 Q-4.4 2.5 -4.4 0 Z"
                    fill="url(#redBottle)"
                    stroke="#fecaca"
                    strokeWidth="0.95"
                  />
                  <rect x="-2.5" y="-28.8" width="5" height="2.2" rx="0.7" fill="#fca5a5" />
                  <path d="M-1.7 -12 V-2.5" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1" strokeLinecap="round" />
                </g>
                <g id="bottlePair">
                  <use href="#redBottleShape" x="-6.2" y="0" />
                  <use href="#redBottleShape" x="6.2" y="0" />
                </g>
                <g id="doubleGob">
                  <rect x="-5.5" y="-5" width="4.4" height="10" rx="2.2" fill="url(#moltenGob)" />
                  <rect x="1.1" y="-5" width="4.4" height="10" rx="2.2" fill="url(#moltenGob)" />
                  <circle cx="0" cy="0" r="8.5" fill="#f97316" opacity="0.28" />
                </g>
                <g id="moldHalfL">
                  <path d="M-21 102 H-8 V136 H-21 Q-23.5 136 -23.5 133.5 V104.5 Q-23.5 102 -21 102 Z" fill="url(#moldMetal)" stroke="#64748b" strokeWidth="1.1" />
                  <line x1="-18" y1="109" x2="-18" y2="129" stroke="#38bdf8" strokeWidth="1.4" strokeLinecap="round" opacity="0.75" />
                </g>
                <g id="moldHalfR">
                  <path d="M8 102 H21 Q23.5 102 23.5 104.5 V133.5 Q23.5 136 21 136 H8 V102 Z" fill="url(#moldMetal)" stroke="#64748b" strokeWidth="1.1" />
                  <line x1="18" y1="109" x2="18" y2="129" stroke="#38bdf8" strokeWidth="1.4" strokeLinecap="round" opacity="0.75" />
                </g>
                <g id="blowHeadUnit">
                  <rect x="-9" y="88" width="18" height="6" rx="2" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
                  <rect x="-2.5" y="94" width="5" height="5" rx="1.2" fill="#38bdf8" />
                </g>
              </defs>
              <g fill="none" stroke="#64748b" strokeWidth="5" strokeLinecap="round" opacity="0.88">
                {xs8.map((_, i) => <use key={i} href={`#chute${i + 1}`} />)}
              </g>
              <g fill="none" stroke="#7dd3fc" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.88">
                {xs8.map((_, i) => <use key={i} href={`#chute${i + 1}`} />)}
              </g>
              <path d="M196 4 H236 L229 25 H203 Z" fill="url(#moldMetal)" stroke="#64748b" strokeWidth="1.2" />
              <rect x="207" y="25" width="18" height="5" rx="1.8" fill="#f97316" />
              <text x="216" y="17" textAnchor="middle" fill="#e2e8f0" fontFamily="JetBrains Mono, monospace" fontSize="7" fontWeight="700">FEEDER</text>
              <g className="f-shear-l">
                <rect x="182" y="33" width="20" height="7.5" rx="2.2" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.1" />
                <polygon points="202,34 211,36.8 202,39.5" fill="#38bdf8" />
              </g>
              <g className="f-shear-r">
                <rect x="230" y="33" width="20" height="7.5" rx="2.2" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.1" />
                <polygon points="230,34 221,36.8 230,39.5" fill="#38bdf8" />
              </g>
              <circle className="f-spark" cx="216" cy="38" r="6.5" fill="#fef08a" opacity="0" />
              {[8, 7, 6, 5, 4, 3, 2, 1].map((n, i) => (
                <g key={n} opacity="0">
                  <use href="#doubleGob" />
                  <animateMotion dur="8s" begin={`${i}s`} repeatCount="indefinite" keyTimes="0;0.065;0.066;1" keyPoints="0;1;1;1" calcMode="linear">
                    <mpath href={`#chute${n}`} />
                  </animateMotion>
                  <animate attributeName="opacity" dur="8s" begin={`${i}s`} repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;0.01;0.058;0.072;1" />
                </g>
              ))}
              {xs8.map((x, i) => (
                <g key={x} transform={`translate(${x},0)`}>
                  <circle className={`sect-glow st-${i + 1}`} cx="0" cy="119" r="18" fill="url(#redGlow)" />
                  <g className={`m-head st-${i + 1}`}><use href="#blowHeadUnit" /></g>
                  <g className={`m-l st-${i + 1}`}><use href="#moldHalfL" /></g>
                  <g className={`m-r st-${i + 1}`}><use href="#moldHalfR" /></g>
                </g>
              ))}
              <g>
                <rect x="16" y="138" width="406" height="6" rx="2.5" fill="#334155" stroke="#94a3b8" strokeWidth="1.2" />
                <g fill="none" stroke="#64748b" strokeWidth="5.5" strokeLinecap="round" opacity="0.9">
                  {xs8.map((x) => <path key={x} d={`M${x} 140 V170`} />)}
                </g>
                <g fill="none" stroke="#fbbf24" strokeWidth="1.6" strokeDasharray="3 3" opacity="0.95">
                  {xs8.map((x) => <path key={x} d={`M${x} 140 V170`} />)}
                </g>
                <line x1="16" y1="156" x2="438" y2="156" stroke="#cbd5e1" strokeWidth="1.8" strokeDasharray="7 4" opacity="0.75" />
              </g>
              <rect x="12" y="172" width="436" height="9" rx="4.5" fill="#1e293b" stroke="#475569" strokeWidth="1.2" />
              <line className="belt-roll" x1="20" y1="176.5" x2="440" y2="176.5" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
              <g clipPath="url(#convClip)">
                {xs8.map((x, i) => (
                  <g key={x} className={`sect-bottles st-${i + 1}`}>
                    <use href="#bottlePair" x={x} y="142" />
                  </g>
                ))}
              </g>
              <text x="230" y="198" textAnchor="middle" fill="#94a3b8" fontFamily="JetBrains Mono, monospace" fontSize="8.2" fontWeight="700">
                DOUBLE GOB · 8 SECTION IS MACHINE
              </text>
            </svg>
          ) : (
            <svg
              className="hero-art"
              viewBox="0 0 496 210"
              role="img"
              aria-label="12 Section IS Machine Triple Gob Animation"
            >
              <defs>
                <linearGradient id="moltenGob12" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="45%" stopColor="#f97316" />
                  <stop offset="100%" stopColor="#dc2626" />
                </linearGradient>
                <linearGradient id="redBottle12" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fca5a5" />
                  <stop offset="35%" stopColor="#ef4444" />
                  <stop offset="100%" stopColor="#b91c1c" />
                </linearGradient>
                <linearGradient id="moldMetal12" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#334155" />
                  <stop offset="100%" stopColor="#0f172a" />
                </linearGradient>
                <radialGradient id="redGlow12" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ff6b35" stopOpacity="0.9" />
                  <stop offset="55%" stopColor="#ef4444" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                </radialGradient>
                <clipPath id="convClip12">
                  <rect x="8" y="60" width="472" height="130" rx="4" />
                </clipPath>
                {xs12.map((x, i) => (
                  <path key={x} id={`c12-${i + 1}`} d={`M235 40 C${Math.round((235 + x) / 2)} 56, ${x} 66, ${x} 100`} />
                ))}
                <g id="redBottle12Shape">
                  <path d="M-3.1 0 V-11 Q-3.1-14 -1.4-16.5 V-23 H1.4 V-16.5 Q3.1-14 3.1-11 V0 Q3.1 2 1.4 2 H-1.4 Q-3.1 2 -3.1 0 Z" fill="url(#redBottle12)" stroke="#fecaca" strokeWidth="0.8" />
                  <rect x="-1.8" y="-25" width="3.6" height="1.9" rx="0.6" fill="#fca5a5" />
                  <path d="M-1.1 -10 V-2" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="0.85" strokeLinecap="round" />
                </g>
                <g id="bottleTriple">
                  <use href="#redBottle12Shape" x="-7.2" y="0" />
                  <use href="#redBottle12Shape" x="0" y="0" />
                  <use href="#redBottle12Shape" x="7.2" y="0" />
                </g>
                <g id="tripleGob">
                  <rect x="-6.4" y="-4.5" width="3.4" height="9" rx="1.7" fill="url(#moltenGob12)" />
                  <rect x="-1.7" y="-4.5" width="3.4" height="9" rx="1.7" fill="url(#moltenGob12)" />
                  <rect x="3" y="-4.5" width="3.4" height="9" rx="1.7" fill="url(#moltenGob12)" />
                  <circle cx="0" cy="0" r="9" fill="#f97316" opacity="0.26" />
                </g>
                <g id="mold12L">
                  <path d="M-15.5 102 H-6 V136 H-15.5 Q-17.5 136 -17.5 134 V104 Q-17.5 102 -15.5 102 Z" fill="url(#moldMetal12)" stroke="#64748b" strokeWidth="1" />
                  <line x1="-13.5" y1="109" x2="-13.5" y2="129" stroke="#38bdf8" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
                </g>
                <g id="mold12R">
                  <path d="M6 102 H15.5 Q17.5 102 17.5 104 V134 Q17.5 136 15.5 136 H6 V102 Z" fill="url(#moldMetal12)" stroke="#64748b" strokeWidth="1" />
                  <line x1="13.5" y1="109" x2="13.5" y2="129" stroke="#38bdf8" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
                </g>
                <g id="head12">
                  <rect x="-7.5" y="89" width="15" height="5.5" rx="2" fill="#1e293b" stroke="#38bdf8" strokeWidth="0.95" />
                  <rect x="-2" y="94.5" width="4" height="4.5" rx="1" fill="#38bdf8" />
                </g>
              </defs>
              <g fill="none" stroke="#64748b" strokeWidth="4" strokeLinecap="round" opacity="0.88">
                {xs12.map((_, i) => <use key={i} href={`#c12-${i + 1}`} />)}
              </g>
              <g fill="none" stroke="#7dd3fc" strokeWidth="1.3" strokeDasharray="3.5 3.5" opacity="0.88">
                {xs12.map((_, i) => <use key={i} href={`#c12-${i + 1}`} />)}
              </g>
              <path d="M214 4 H256 L249 25 H221 Z" fill="url(#moldMetal12)" stroke="#64748b" strokeWidth="1.2" />
              <rect x="225" y="25" width="20" height="5" rx="1.8" fill="#f97316" />
              <text x="235" y="17" textAnchor="middle" fill="#e2e8f0" fontFamily="JetBrains Mono, monospace" fontSize="7" fontWeight="700">FEEDER</text>
              <g className="f12-shear-l">
                <rect x="200" y="33" width="21" height="7.5" rx="2.2" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.1" />
                <polygon points="221,34 230,36.8 221,39.5" fill="#38bdf8" />
              </g>
              <g className="f12-shear-r">
                <rect x="249" y="33" width="21" height="7.5" rx="2.2" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.1" />
                <polygon points="249,34 240,36.8 249,39.5" fill="#38bdf8" />
              </g>
              <circle className="f12-spark" cx="235" cy="38" r="6.5" fill="#fef08a" opacity="0" />
              {[12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n, i) => (
                <g key={n} opacity="0">
                  <use href="#tripleGob" />
                  <animateMotion dur="9.6s" begin={`${(i * 0.8).toFixed(1)}s`} repeatCount="indefinite" keyTimes="0;0.055;0.056;1" keyPoints="0;1;1;1" calcMode="linear">
                    <mpath href={`#c12-${n}`} />
                  </animateMotion>
                  <animate attributeName="opacity" dur="9.6s" begin={`${(i * 0.8).toFixed(1)}s`} repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;0.01;0.048;0.062;1" />
                </g>
              ))}
              {xs12.map((x, i) => (
                <g key={x} transform={`translate(${x},0)`}>
                  <circle className={`sect12-glow st12-${i + 1}`} cx="0" cy="119" r="15" fill="url(#redGlow12)" />
                  <g className={`m12-head st12-${i + 1}`}><use href="#head12" /></g>
                  <g className={`m12-l st12-${i + 1}`}><use href="#mold12L" /></g>
                  <g className={`m12-r st12-${i + 1}`}><use href="#mold12R" /></g>
                </g>
              ))}
              <g>
                <rect x="10" y="138" width="452" height="6" rx="2.5" fill="#334155" stroke="#94a3b8" strokeWidth="1.2" />
                <g fill="none" stroke="#64748b" strokeWidth="4.5" strokeLinecap="round" opacity="0.9">
                  {xs12.map((x) => <path key={x} d={`M${x} 140 V170`} />)}
                </g>
                <g fill="none" stroke="#fbbf24" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.95">
                  {xs12.map((x) => <path key={x} d={`M${x} 140 V170`} />)}
                </g>
                <line x1="10" y1="156" x2="478" y2="156" stroke="#cbd5e1" strokeWidth="1.8" strokeDasharray="7 4" opacity="0.75" />
              </g>
              <rect x="8" y="172" width="478" height="9" rx="4.5" fill="#1e293b" stroke="#475569" strokeWidth="1.2" />
              <line className="belt-roll" x1="16" y1="176.5" x2="478" y2="176.5" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
              <g clipPath="url(#convClip12)">
                {xs12.map((x, i) => (
                  <g key={x} className={`sect12-bottles st12-${i + 1}`}>
                    <use href="#bottleTriple" x={x} y="142" />
                  </g>
                ))}
              </g>
              <text x="248" y="198" textAnchor="middle" fill="#94a3b8" fontFamily="JetBrains Mono, monospace" fontSize="8.2" fontWeight="700">
                TRIPLE GOB · 12 SECTION IS MACHINE
              </text>
            </svg>
          )}
        </div>
      </div>
    </section>
  );
}
