import { useState } from 'react';
import { motion } from 'motion/react';

type SalesChartMode = 'monthly' | 'projection';

interface MonthlyVolatilityPoint {
  label: string;
  shortYear?: string;
  volumeK: number;
  maK: number;
  deltaPct: number;
  orders: number;
  isPeak?: boolean;
  isForecast?: boolean;
}

const VOLATILE_SERIES: MonthlyVolatilityPoint[] = [
  { label: 'Q1 2020', shortYear: '2020', volumeK: 11.4, maK: 11.4, deltaPct: 8.2, orders: 210 },
  { label: 'Q2 2020', volumeK: 16.8, maK: 14.1, deltaPct: 47.3, orders: 315 },
  { label: 'Q3 2020', volumeK: 14.2, maK: 14.5, deltaPct: -15.4, orders: 268 },
  { label: 'Q4 2020', volumeK: 26.5, maK: 18.2, deltaPct: 86.6, orders: 495, isPeak: true },
  { label: 'Q1 2021', shortYear: '2021', volumeK: 19.8, maK: 19.6, deltaPct: -25.2, orders: 372 },
  { label: 'Q2 2021', volumeK: 27.4, maK: 22.8, deltaPct: 38.4, orders: 518 },
  { label: 'Q3 2021', volumeK: 24.9, maK: 24.1, deltaPct: -9.1, orders: 474 },
  { label: 'Q4 2021', volumeK: 39.6, maK: 29.2, deltaPct: 59.0, orders: 740, isPeak: true },
  { label: 'Q1 2022', shortYear: '2022', volumeK: 31.2, maK: 30.8, deltaPct: -21.2, orders: 590 },
  { label: 'Q2 2022', volumeK: 38.9, maK: 34.4, deltaPct: 24.7, orders: 736 },
  { label: 'Q3 2022', volumeK: 34.5, maK: 35.2, deltaPct: -11.3, orders: 658 },
  { label: 'Q4 2022', volumeK: 52.8, maK: 41.0, deltaPct: 53.0, orders: 985, isPeak: true },
  { label: 'Q1 2023', shortYear: '2023', volumeK: 42.1, maK: 42.4, deltaPct: -20.2, orders: 794 },
  { label: 'Q2 2023', volumeK: 54.6, maK: 47.1, deltaPct: 29.7, orders: 1015 },
  { label: 'Q3 2023', volumeK: 48.2, maK: 48.3, deltaPct: -11.7, orders: 895 },
  { label: 'Q4 2023', volumeK: 69.4, maK: 55.4, deltaPct: 44.0, orders: 1290, isPeak: true },
  { label: 'Q1 2024', shortYear: '2024', volumeK: 56.8, maK: 57.1, deltaPct: -18.1, orders: 1060 },
  { label: 'Q2 2024', volumeK: 67.3, maK: 61.8, deltaPct: 18.5, orders: 1255 },
  { label: 'Q3 2024', volumeK: 62.1, maK: 63.0, deltaPct: -7.7, orders: 1152 },
  { label: 'Q4 2024', volumeK: 86.4, maK: 70.6, deltaPct: 39.1, orders: 1610, isPeak: true },
  { label: 'Q1 2025', shortYear: '2025', volumeK: 71.5, maK: 72.4, deltaPct: -17.2, orders: 1330 },
  { label: 'Q2 2025', volumeK: 84.2, maK: 77.6, deltaPct: 17.8, orders: 1565 },
  { label: 'Q3 2025', volumeK: 79.4, maK: 79.2, deltaPct: -5.7, orders: 1480 },
  { label: 'Q4 2025', volumeK: 96.8, maK: 85.4, deltaPct: 21.9, orders: 1820, isPeak: true },
  { label: 'Q1 2026', shortYear: '2026', volumeK: 88.6, maK: 87.9, deltaPct: -8.5, orders: 1650 },
  { label: 'Q2 2026', volumeK: 94.8, maK: 91.2, deltaPct: 7.0, orders: 1785, isPeak: true },
  { label: 'Q4 2026P', volumeK: 118.0, maK: 101.0, deltaPct: 24.5, orders: 2210, isForecast: true },
  { label: 'Q2 2027P', shortYear: '2027P', volumeK: 134.5, maK: 113.5, deltaPct: 14.0, orders: 2540, isForecast: true },
];

interface CumulativeProjection {
  year: string;
  base: number; // Cumulative total in $K USD
  annualAdded: number; // Incremental sales added that year in $K USD
  growthPct: number;
  low?: number;
  high?: number;
  orders: string;
  isForecast?: boolean;
}

// Realistic accelerated cumulative & incremental sales growth (beyond 2MM USD -> 5.6M USD in 2028P)
const PROJECTION_SERIES: CumulativeProjection[] = [
  { year: '2020', base: 185, annualAdded: 185, growthPct: 100, orders: '3.200 pedidos' },
  { year: '2021', base: 470, annualAdded: 285, growthPct: 54, orders: '8.900 pedidos' },
  { year: '2022', base: 860, annualAdded: 390, growthPct: 37, orders: '16.400 pedidos' },
  { year: '2023', base: 1320, annualAdded: 460, growthPct: 18, orders: '25.100 pedidos' },
  { year: '2024', base: 1780, annualAdded: 460, growthPct: 26, orders: '34.800 pedidos' },
  { year: '2025', base: 2120, annualAdded: 340, growthPct: 19, orders: '43.500 pedidos' },
  { year: '2026', base: 2480, annualAdded: 360, growthPct: 32, low: 2480, high: 2480, orders: '51.200 pedidos' },
  { year: '2027P', base: 3850, annualAdded: 1370, growthPct: 55, low: 3320, high: 4380, orders: '78.000+ est.', isForecast: true },
  { year: '2028P', base: 5600, annualAdded: 1750, growthPct: 45, low: 4720, high: 6420, orders: '112.000+ est.', isForecast: true },
];

// Simple everyday merchant terms (no jargon like "ticket promedio" or "tasa de recompra")
const SIMPLE_HIGHLIGHTS = [
  {
    label: 'Mejor mes en ventas',
    hint: 'Máximo vendido en 1 mes',
    value: '$96.8K',
    change: '+21.9%',
    color: '#00C923',
    points: [18, 26, 22, 34, 29, 45, 39, 58, 52, 74, 68, 92, 85, 97],
  },
  {
    label: 'Promedio por compra',
    hint: 'Valor medio de cada pedido',
    value: '$72 USD',
    change: '+11.4%',
    color: '#2563EB',
    points: [44, 48, 46, 51, 55, 52, 58, 61, 59, 65, 63, 68, 70, 72],
  },
  {
    label: 'Clientes que vuelven',
    hint: 'Compran más de una vez',
    value: '44.6%',
    change: '+6.8%',
    color: '#080B14',
    points: [24, 27, 25, 30, 32, 31, 35, 34, 38, 37, 41, 40, 43, 45],
  },
];

const W = 580;
const H = 205;
const PL = 46;
const PR = 18;
const PT = 18;
const PB = 26;

function buildSmoothCurve(coords: { x: number; y: number }[]) {
  if (coords.length === 0) return '';
  let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 1; i < coords.length; i++) {
    const prev = coords[i - 1];
    const curr = coords[i];
    const midX = ((prev.x + curr.x) / 2).toFixed(1);
    d += ` C ${midX} ${prev.y.toFixed(1)}, ${midX} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
  }
  return d;
}

export function VolatileSalesCard() {
  const [mode, setMode] = useState<SalesChartMode>('monthly');
  const [selectedVolIdx, setSelectedVolIdx] = useState<number>(25);
  const [selectedProjIdx, setSelectedProjIdx] = useState<number>(7); // 2027P

  const usableW = W - PL - PR;
  const usableH = H - PT - PB;
  const baselineY = H - PB;

  // --- Mode 1: Monthly volatile flow ---
  const maxVol = 148;
  const volPoints = VOLATILE_SERIES.map((d, i) => ({
    ...d,
    x: PL + (i / (VOLATILE_SERIES.length - 1)) * usableW,
    y: PT + usableH - (d.volumeK / maxVol) * usableH,
    maY: PT + usableH - (d.maK / maxVol) * usableH,
  }));

  const actualEndIdx = 25;
  const volActualPath = volPoints
    .slice(0, actualEndIdx + 1)
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const volForecastPath = volPoints
    .slice(actualEndIdx)
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const volAreaPath = `${volActualPath} L ${volPoints[actualEndIdx].x.toFixed(1)} ${baselineY} L ${volPoints[0].x.toFixed(1)} ${baselineY} Z`;
  const maLinePath = volPoints
    .slice(0, actualEndIdx + 1)
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.maY.toFixed(1)}`)
    .join(' ');

  // --- Mode 2: Realistic curved growth projection with incremental sales ---
  const maxProj = 6800;
  const projPoints = PROJECTION_SERIES.map((d, i) => ({
    ...d,
    x: PL + (i / (PROJECTION_SERIES.length - 1)) * usableW,
    y: PT + usableH - (d.base / maxProj) * usableH,
    yHigh: d.high ? PT + usableH - (d.high / maxProj) * usableH : undefined,
    yLow: d.low ? PT + usableH - (d.low / maxProj) * usableH : undefined,
  }));
  const projActualLine = buildSmoothCurve(projPoints.slice(0, 7));
  const projForecastLine = buildSmoothCurve(projPoints.slice(6));
  const projFanPolygon = [
    `${projPoints[6].x.toFixed(1)},${projPoints[6].y.toFixed(1)}`,
    `${projPoints[7].x.toFixed(1)},${(projPoints[7].yHigh ?? projPoints[7].y).toFixed(1)}`,
    `${projPoints[8].x.toFixed(1)},${(projPoints[8].yHigh ?? projPoints[8].y).toFixed(1)}`,
    `${projPoints[8].x.toFixed(1)},${(projPoints[8].yLow ?? projPoints[8].y).toFixed(1)}`,
    `${projPoints[7].x.toFixed(1)},${(projPoints[7].yLow ?? projPoints[7].y).toFixed(1)}`,
  ].join(' ');

  const activeHeaderReadout = (() => {
    if (mode === 'monthly') {
      const pt = VOLATILE_SERIES[selectedVolIdx];
      return {
        tag: pt.isForecast ? `${pt.label} · Estimado` : `${pt.label} · Ventas del trimestre`,
        value: `$${pt.volumeK.toFixed(1)}K USD`,
        sub: `${pt.deltaPct >= 0 ? '+' : ''}${pt.deltaPct.toFixed(1)}% · ${pt.orders.toLocaleString('es-PY')} pedidos`,
        positive: pt.deltaPct >= 0,
      };
    }
    const pr = PROJECTION_SERIES[selectedProjIdx];
    const totalFmt = pr.base >= 1000 ? `$${(pr.base / 1000).toFixed(2)}M USD` : `$${pr.base}K USD`;
    const addedFmt =
      pr.annualAdded >= 1000
        ? `+$${(pr.annualAdded / 1000).toFixed(2)}M nuevos ese año`
        : `+$${pr.annualAdded}K nuevos ese año`;
    return {
      tag: pr.isForecast ? `Proyección acumulada ${pr.year}` : `Total acumulado ${pr.year}`,
      value: totalFmt,
      sub: `${addedFmt} · +${pr.growthPct}%`,
      positive: true,
    };
  })();

  const sectionExplanation =
    mode === 'monthly'
      ? 'Muestra cómo suben y bajan las ventas en cada temporada (con picos en fechas fuertes como Black Friday y Navidad) manteniendo una tendencia de crecimiento real.'
      : 'Proyección realista del incremento acumulado de ventas hasta 2028 según el crecimiento de comercios activos, pasando de +$2.4M actuales a más de $5.6M USD estimados.';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="lg:col-span-7 bg-white border border-gray-200/90 rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-none"
    >
      {/* Top Header + Clean 2-Option Switch + Plain Explanation */}
      <div className="flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12.5px] font-medium text-gray-500">
            Ventas procesadas · Historial y proyección 2020 – 2028P
          </p>

          <div className="inline-flex items-center bg-white border border-gray-200/90 p-1 rounded-full">
            {(
              [
                { id: 'monthly', label: 'Flujo mensual' },
                { id: 'projection', label: 'Proyección de ventas' },
              ] as const
            ).map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={`relative px-3.5 py-1.5 rounded-full text-[12px] font-semibold whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                    active ? 'text-white' : 'text-gray-500 hover:text-[#080B14]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="salesModeSwitchThumb"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-[#00C923] rounded-full"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <span className="text-[46px] sm:text-[52px] font-extrabold text-[#080B14] leading-none tracking-[-0.03em] tabular-nums">
                {mode === 'projection' ? '$5.6M USD' : '+2MM USD'}
              </span>
              <span className="text-[14px] font-semibold text-[#2563EB]">
                {mode === 'projection'
                  ? 'proyectados al 2028 (+$3.1M incremento)'
                  : 'en ventas procesadas desde el 2020'}
              </span>
            </div>
          </div>

          <div className="shrink-0 text-left sm:text-right border-t sm:border-t-0 pt-2.5 sm:pt-0 border-gray-100">
            <p className="text-[11.5px] font-medium text-gray-400 tabular-nums">
              {activeHeaderReadout.tag}
            </p>
            <p className="text-[19px] font-extrabold text-[#080B14] tabular-nums leading-tight">
              {activeHeaderReadout.value}
            </p>
            <p
              className={`text-[11.5px] font-semibold tabular-nums mt-0.5 ${
                activeHeaderReadout.positive ? 'text-[#00A81D]' : 'text-[#D97706]'
              }`}
            >
              {activeHeaderReadout.sub}
            </p>
          </div>
        </div>

        {/* Plain-Spanish Explanation of Current Chart Sector */}
        <p className="text-[13.5px] text-[#4B5563] leading-relaxed">
          {sectionExplanation}
        </p>
      </div>

      {/* Main Animated Chart Canvas */}
      <div className="mt-4 pt-3 border-t border-gray-100">
        {mode === 'monthly' && (
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto overflow-visible select-none"
            role="img"
            aria-label="Gráfica de ventas por temporada desde 2020 con picos de alta demanda y proyección"
          >
            <defs>
              <linearGradient id="volatileAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563EB" stopOpacity="0.16" />
                <stop offset="65%" stopColor="#00C923" stopOpacity="0.05" />
                <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            <line
              x1={volPoints[actualEndIdx].x}
              x2={volPoints[actualEndIdx].x}
              y1={PT}
              y2={baselineY}
              stroke="#CBD5E1"
              strokeDasharray="3 3"
            />
            <text
              x={volPoints[actualEndIdx].x + 5}
              y={PT + 10}
              fill="#00A81D"
              fontSize="9.5"
              fontWeight="600"
            >
              Est.
            </text>

            {[0, 40, 80, 120].map((val) => {
              const y = PT + usableH - (val / maxVol) * usableH;
              return (
                <g key={val}>
                  <line
                    x1={PL}
                    x2={W - PR}
                    y1={y}
                    y2={y}
                    stroke="#E5E7EB"
                    strokeDasharray={val === 0 ? undefined : '2.5 3.5'}
                    strokeWidth="1"
                  />
                  <text
                    x={PL - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="#9CA3AF"
                    fontSize="10"
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    ${val}K
                  </text>
                </g>
              );
            })}

            {volPoints.map((pt, idx) => {
              const barH = (pt.volumeK / maxVol) * usableH * 0.34;
              const isSelected = idx === selectedVolIdx;
              return (
                <motion.rect
                  key={`bar-${pt.label}`}
                  x={pt.x - 4}
                  y={baselineY - barH}
                  width="8"
                  height={barH}
                  rx="2"
                  fill={
                    pt.isForecast
                      ? '#CBD5E1'
                      : isSelected
                      ? '#00C923'
                      : pt.deltaPct >= 0
                      ? '#DBEAFE'
                      : '#E2E8F0'
                  }
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.55, delay: idx * 0.018, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: `${pt.x}px ${baselineY}px` }}
                />
              );
            })}

            <motion.path
              d={volAreaPath}
              fill="url(#volatileAreaGrad)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7 }}
            />

            <motion.path
              d={maLinePath}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.4"
              strokeDasharray="3 3"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.0 }}
            />

            <motion.path
              d={volActualPath}
              fill="none"
              stroke="#2563EB"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
            />

            <motion.path
              d={volActualPath}
              fill="none"
              stroke="#00C923"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeDasharray="38 420"
              animate={{ strokeDashoffset: [458, 0] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'linear' }}
              opacity={0.78}
            />

            <motion.path
              d={volForecastPath}
              fill="none"
              stroke="#00C923"
              strokeWidth="2.3"
              strokeDasharray="5 3.5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7, delay: 0.55 }}
            />

            <line
              x1={volPoints[selectedVolIdx].x}
              x2={volPoints[selectedVolIdx].x}
              y1={PT}
              y2={baselineY}
              stroke="#2563EB"
              strokeOpacity="0.28"
              strokeDasharray="2.5 2.5"
            />
            <circle
              cx={volPoints[selectedVolIdx].x}
              cy={volPoints[selectedVolIdx].y}
              r="7.5"
              fill={volPoints[selectedVolIdx].deltaPct >= 0 ? '#00C923' : '#FF9900'}
              fillOpacity="0.18"
            />
            <circle
              cx={volPoints[selectedVolIdx].x}
              cy={volPoints[selectedVolIdx].y}
              r="4.2"
              fill={volPoints[selectedVolIdx].deltaPct >= 0 ? '#00C923' : '#FF9900'}
              stroke="#FFFFFF"
              strokeWidth="1.8"
            />

            {volPoints.map((pt, idx) => {
              const colW = usableW / (volPoints.length - 1);
              return (
                <g
                  key={pt.label}
                  onMouseEnter={() => setSelectedVolIdx(idx)}
                  onClick={() => setSelectedVolIdx(idx)}
                  className="cursor-pointer"
                >
                  <rect x={pt.x - colW / 2} y={PT} width={colW} height={H - PT} fill="transparent" />
                  {pt.isPeak && idx !== selectedVolIdx && (
                    <circle cx={pt.x} cy={pt.y} r="2.4" fill="#00C923" />
                  )}
                  {pt.shortYear && (
                    <text
                      x={pt.x}
                      y={H - 6}
                      textAnchor="middle"
                      fill={pt.isForecast ? '#00A81D' : '#6B7280'}
                      fontWeight={pt.isForecast ? 700 : 500}
                      fontSize="10.5"
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {pt.shortYear}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        )}

        {mode === 'projection' && (
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto overflow-visible select-none"
            role="img"
            aria-label="Proyección realista de crecimiento acumulado en ventas hasta 2028"
          >
            <defs>
              <linearGradient id="projConeGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#00C923" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#00C923" stopOpacity="0.06" />
              </linearGradient>
              <linearGradient id="projActualGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563EB" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {[0, 2000, 4000, 6000].map((val) => {
              const y = PT + usableH - (val / maxProj) * usableH;
              return (
                <g key={val}>
                  <line
                    x1={PL}
                    x2={W - PR}
                    y1={y}
                    y2={y}
                    stroke="#E5E7EB"
                    strokeDasharray={val === 0 ? undefined : '2.5 3.5'}
                    strokeWidth="1"
                  />
                  <text
                    x={PL - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="#9CA3AF"
                    fontSize="10"
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {val === 0 ? '$0' : `$${(val / 1000).toFixed(0)}M`}
                  </text>
                </g>
              );
            })}

            {/* Incremental annual bars underneath curve so growth jump is tangible */}
            {projPoints.map((pt, idx) => {
              const barH = (pt.annualAdded / maxProj) * usableH * 1.15;
              const isSelected = idx === selectedProjIdx;
              return (
                <motion.rect
                  key={`inc-${pt.year}`}
                  x={pt.x - 9}
                  y={baselineY - barH}
                  width="18"
                  height={barH}
                  rx="3"
                  fill={
                    pt.isForecast
                      ? isSelected
                        ? '#00C923'
                        : '#BBF7D0'
                      : isSelected
                      ? '#2563EB'
                      : '#DBEAFE'
                  }
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.6, delay: idx * 0.04 }}
                  style={{ transformOrigin: `${pt.x}px ${baselineY}px` }}
                />
              );
            })}

            <path
              d={`${projActualLine} L ${projPoints[6].x.toFixed(1)} ${baselineY} L ${projPoints[0].x.toFixed(1)} ${baselineY} Z`}
              fill="url(#projActualGrad)"
            />

            <motion.polygon
              points={projFanPolygon}
              fill="url(#projConeGrad)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7 }}
            />

            <line
              x1={projPoints[6].x}
              x2={projPoints[6].x}
              y1={PT}
              y2={baselineY}
              stroke="#CBD5E1"
              strokeDasharray="3 3"
            />
            <text x={projPoints[6].x + 7} y={PT + 11} fill="#00A81D" fontSize="9.5" fontWeight="700">
              Incremento proyectado 2027–2028
            </text>

            <motion.path
              d={projActualLine}
              fill="none"
              stroke="#2563EB"
              strokeWidth="2.7"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9 }}
            />

            <motion.path
              d={projForecastLine}
              fill="none"
              stroke="#00C923"
              strokeWidth="2.7"
              strokeDasharray="5 3.5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7, delay: 0.35 }}
            />

            {projPoints.map((pt, idx) => {
              const isSelected = idx === selectedProjIdx;
              const colW = usableW / (projPoints.length - 1);
              return (
                <g
                  key={pt.year}
                  onMouseEnter={() => setSelectedProjIdx(idx)}
                  onClick={() => setSelectedProjIdx(idx)}
                  className="cursor-pointer"
                >
                  <rect x={pt.x - colW / 2} y={PT} width={colW} height={H - PT} fill="transparent" />
                  {isSelected && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="8"
                      fill={pt.isForecast ? '#00C923' : '#2563EB'}
                      fillOpacity="0.18"
                    />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? '4.6' : '3.3'}
                    fill={pt.isForecast ? '#00C923' : isSelected ? '#2563EB' : '#FFFFFF'}
                    stroke={pt.isForecast ? '#00C923' : '#2563EB'}
                    strokeWidth="2"
                  />
                  <text
                    x={pt.x}
                    y={H - 6}
                    textAnchor="middle"
                    fill={isSelected ? '#080B14' : pt.isForecast ? '#00A81D' : '#6B7280'}
                    fontWeight={isSelected ? 700 : 500}
                    fontSize="10.5"
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {pt.year}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>

      {/* Simple Plain-Language Highlights — Pure White, Zero Shadow, Collision-Free */}
      <div className="mt-4 pt-3.5 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
        {SIMPLE_HIGHLIGHTS.map((spark, sIdx) => {
          const minV = Math.min(...spark.points);
          const maxV = Math.max(...spark.points);
          const sw = 140;
          const sh = 24;
          const path = spark.points
            .map((v, i) => {
              const x = (i / (spark.points.length - 1)) * sw;
              const y = sh - 3 - ((v - minV) / (maxV - minV || 1)) * (sh - 6);
              return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
            })
            .join(' ');
          return (
            <div
              key={spark.label}
              className="bg-white border border-gray-200/80 rounded-xl px-3.5 py-3 shadow-none flex flex-col justify-between gap-2 min-w-0 overflow-hidden"
            >
              <div className="min-w-0">
                <p className="text-[12px] font-bold text-[#080B14] leading-snug">
                  {spark.label}
                </p>
                <p className="text-[11px] text-gray-400 mt-0.5 leading-snug">
                  {spark.hint}
                </p>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                <span className="text-[16px] font-extrabold text-[#080B14] tabular-nums leading-none">
                  {spark.value}
                </span>
                <span className="text-[11.5px] font-semibold text-[#00A81D] tabular-nums leading-none">
                  {spark.change}
                </span>
              </div>
              <svg viewBox={`0 0 ${sw} ${sh}`} className="w-full h-[20px] block overflow-visible">
                <motion.path
                  d={path}
                  fill="none"
                  stroke={spark.color}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.9, delay: 0.1 + sIdx * 0.1 }}
                />
                <circle
                  cx={sw}
                  cy={
                    sh -
                    3 -
                    ((spark.points[spark.points.length - 1] - minV) / (maxV - minV || 1)) *
                      (sh - 6)
                  }
                  r="2.6"
                  fill={spark.color}
                />
              </svg>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
