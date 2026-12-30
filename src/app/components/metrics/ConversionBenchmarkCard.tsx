import { useState } from 'react';
import { motion } from 'motion/react';
import { Globe, MessageSquare } from 'lucide-react';
import { VerifiedBadge } from '@/app/components/VerifiedBadge';
import { publicAsset } from '@/app/utils/publicAsset';

type ConversionView = 'trajectory' | 'benchmark';

interface ConversionPoint {
  period: string;
  woz: number;
  amazon: number;
  normalWeb: number;
  isForecast?: boolean;
}

const CONVERSION_HISTORY: ConversionPoint[] = [
  { period: '2020', woz: 31, amazon: 36, normalWeb: 13 },
  { period: '2021', woz: 39, amazon: 38, normalWeb: 14 },
  { period: '2022', woz: 46, amazon: 40, normalWeb: 15 },
  { period: '2023', woz: 52, amazon: 41, normalWeb: 16 },
  { period: '2024', woz: 57, amazon: 43, normalWeb: 17 },
  { period: '2025', woz: 61, amazon: 45, normalWeb: 18 },
  { period: '2026', woz: 64, amazon: 46, normalWeb: 19 },
  { period: '2027P', woz: 68, amazon: 47, normalWeb: 20, isForecast: true },
  { period: '2028P', woz: 72, amazon: 48, normalWeb: 21, isForecast: true },
];

const BENCHMARK_CHANNELS = [
  {
    id: 'woz',
    name: 'Woz marketplace',
    subtitle: 'Catálogo directo, carrito optimizado y pago en 1 paso',
    rate: 64,
    delta: '+45 pts vs. webs normales',
    color: '#00C923',
    textColor: 'text-[#00A81D]',
  },
  {
    id: 'amazon',
    name: 'Amazon',
    subtitle: 'Referencia global de marketplace de alto tráfico',
    rate: 46,
    delta: 'Referencia internacional',
    color: '#FF9900',
    textColor: 'text-[#B45309]',
  },
  {
    id: 'normal',
    name: 'Webs normales',
    subtitle: 'Tiendas tradicionales con registro y formularios largos',
    rate: 19,
    delta: 'Promedio ecommerce estándar',
    color: '#2563EB',
    textColor: 'text-[#2563EB]',
  },
  {
    id: 'manual',
    name: 'Venta manual por mensajes',
    subtitle: 'Cotizaciones lentas sin catálogo ni cobro automático',
    rate: 14,
    delta: 'Alta pérdida de clientes',
    color: '#94A3B8',
    textColor: 'text-gray-500',
  },
];

// Exact match to the current site header logo
function WozHeaderLogo({ size = 'md' }: { size?: 'sm' | 'md' }) {
  return (
    <span className="inline-flex items-center gap-1 shrink-0 whitespace-nowrap select-none">
      <span
        className={`font-semibold tracking-tight leading-none text-[#00C923] ${
          size === 'sm' ? 'text-[12.5px] sm:text-[13px]' : 'text-[14.5px]'
        }`}
      >
        Woz marketplace
      </span>
      <VerifiedBadge
        colorClass="text-[#2563EB]"
        className={size === 'sm' ? 'w-[12px] h-[12px] shrink-0' : 'w-[14px] h-[14px] shrink-0'}
      />
    </span>
  );
}

// Genuine official Amazon vector logo served locally
function AmazonRealLogo({ size = 'md' }: { size?: 'sm' | 'md' }) {
  return (
    <img
      src={publicAsset('/assets/logos/amazon.svg')}
      alt="Amazon"
      className={
        size === 'sm'
          ? 'h-[16px] sm:h-[17px] w-auto object-contain shrink-0 block translate-y-[1px]'
          : 'h-[19px] w-auto object-contain shrink-0 block translate-y-[1px]'
      }
    />
  );
}

const W = 460;
const H = 205;
const PL = 36;
const PR = 18;
const PT = 18;
const PB = 28;
const MAX_PCT = 80;

function getCoord(idx: number, pct: number) {
  const usableW = W - PL - PR;
  const usableH = H - PT - PB;
  const x = PL + (idx / (CONVERSION_HISTORY.length - 1)) * usableW;
  const y = PT + usableH - (pct / MAX_PCT) * usableH;
  return { x, y };
}

function buildSmoothPath(coords: { x: number; y: number }[]) {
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

export function ConversionBenchmarkCard() {
  const [view, setView] = useState<ConversionView>('trajectory');
  const [activeIdx, setActiveIdx] = useState<number>(6); // 2026 actual

  const actualCount = 7;
  const wozCoords = CONVERSION_HISTORY.map((d, i) => getCoord(i, d.woz));
  const amazonCoords = CONVERSION_HISTORY.map((d, i) => getCoord(i, d.amazon));
  const normalCoords = CONVERSION_HISTORY.map((d, i) => getCoord(i, d.normalWeb));

  const wozActualPath = buildSmoothPath(wozCoords.slice(0, actualCount));
  const wozForecastPath = buildSmoothPath(wozCoords.slice(actualCount - 1));
  const amazonActualPath = buildSmoothPath(amazonCoords.slice(0, actualCount));
  const amazonForecastPath = buildSmoothPath(amazonCoords.slice(actualCount - 1));
  const normalActualPath = buildSmoothPath(normalCoords.slice(0, actualCount));
  const normalForecastPath = buildSmoothPath(normalCoords.slice(actualCount - 1));

  const baselineY = H - PB;
  const wozAreaPath = `${wozActualPath} L ${wozCoords[actualCount - 1].x.toFixed(1)} ${baselineY} L ${wozCoords[0].x.toFixed(1)} ${baselineY} Z`;

  const wozForecastBand = (() => {
    const upper = [
      getCoord(6, CONVERSION_HISTORY[6].woz),
      getCoord(7, CONVERSION_HISTORY[7].woz + 3.5),
      getCoord(8, CONVERSION_HISTORY[8].woz + 5.5),
    ];
    const lower = [
      getCoord(8, CONVERSION_HISTORY[8].woz - 4.0),
      getCoord(7, CONVERSION_HISTORY[7].woz - 2.5),
      getCoord(6, CONVERSION_HISTORY[6].woz),
    ];
    return `${buildSmoothPath(upper)} L ${lower[0].x.toFixed(1)} ${lower[0].y.toFixed(1)} L ${lower[1].x.toFixed(1)} ${lower[1].y.toFixed(1)} L ${lower[2].x.toFixed(1)} ${lower[2].y.toFixed(1)} Z`;
  })();

  const activeData = CONVERSION_HISTORY[activeIdx];
  const activeX = wozCoords[activeIdx].x;
  const forecastDividerX = wozCoords[actualCount - 1].x;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="lg:col-span-5 bg-white border border-gray-200/90 rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-none"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12.5px] font-medium text-gray-500">
            Histórico de conversión · Comparativa de mercado
          </p>

          {/* Smooth Rounded Switch */}
          <div className="inline-flex items-center bg-white border border-gray-200/90 p-1 rounded-full">
            {(
              [
                { id: 'trajectory', label: 'Proyección' },
                { id: 'benchmark', label: 'Comparativa' },
              ] as const
            ).map((tab) => {
              const active = view === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setView(tab.id)}
                  className={`relative px-3.5 py-1.5 rounded-full text-[12px] font-semibold whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                    active ? 'text-white' : 'text-gray-500 hover:text-[#080B14]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="conversionSwitchThumb"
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

        <div className="mt-3.5 flex items-baseline gap-2.5 flex-wrap">
          <span className="text-[46px] sm:text-[52px] font-extrabold text-[#080B14] leading-none tracking-[-0.03em] tabular-nums">
            64%
          </span>
          <span className="text-[14px] font-semibold text-[#00A81D]">
            de conversión en ventas
          </span>
        </div>
        <p className="mt-2.5 text-[14px] text-[#4B5563] leading-relaxed">
          Porcentaje de clientes que completan su compra en <strong>Woz marketplace</strong> frente a tiendas como Amazon y páginas web tradicionales.
        </p>
      </div>

      {view === 'trajectory' ? (
        <div className="mt-5 pt-4 border-t border-gray-100">
          {/* Interactive Selected Period Comparison Header with Official Real Logos — Collision-Free at Every Width */}
          <div className="mb-4 bg-white border border-gray-200/80 rounded-xl p-3.5 grid grid-cols-1 xl:grid-cols-[1.4fr_0.9fr_1.1fr] gap-2.5 xl:gap-0 overflow-hidden">
            <div className="flex xl:flex-col items-center xl:items-start justify-between gap-2 min-w-0 xl:pr-3">
              <div className="flex items-center h-[22px] min-w-0">
                <WozHeaderLogo size="sm" />
              </div>
              <p className="text-[18px] font-extrabold text-[#080B14] tabular-nums xl:mt-1.5 leading-none shrink-0">
                {activeData.woz}%
              </p>
            </div>
            <div className="flex xl:flex-col items-center xl:items-start justify-between gap-2 border-t xl:border-t-0 xl:border-l border-gray-200/80 pt-2.5 xl:pt-0 xl:px-3.5 min-w-0">
              <div className="flex items-center h-[22px] min-w-0">
                <AmazonRealLogo size="sm" />
              </div>
              <p className="text-[18px] font-bold text-[#374151] tabular-nums xl:mt-1.5 leading-none shrink-0">
                {activeData.amazon}%
              </p>
            </div>
            <div className="flex xl:flex-col items-center xl:items-start justify-between gap-2 border-t xl:border-t-0 xl:border-l border-gray-200/80 pt-2.5 xl:pt-0 xl:pl-3.5 min-w-0">
              <div className="flex items-center gap-1.5 h-[22px] text-[11.5px] font-semibold text-gray-500 min-w-0">
                <Globe className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                <span className="truncate">Webs normales</span>
              </div>
              <p className="text-[18px] font-bold text-[#64748B] tabular-nums xl:mt-1.5 leading-none shrink-0">
                {activeData.normalWeb}%
              </p>
            </div>
          </div>

          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto overflow-visible select-none"
            role="img"
            aria-label="Comparativa histórica y proyección de conversión entre Woz marketplace, Amazon y webs normales"
          >
            <defs>
              <linearGradient id="wozConvFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00C923" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#00C923" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            <line
              x1={forecastDividerX}
              x2={forecastDividerX}
              y1={PT}
              y2={baselineY}
              stroke="#CBD5E1"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
            <text
              x={forecastDividerX + 6}
              y={PT + 10}
              fill="#64748B"
              fontSize="9.5"
              fontWeight="600"
            >
              Proyección
            </text>

            {[0, 20, 40, 60, 80].map((tick) => {
              const { y } = getCoord(0, tick);
              return (
                <g key={tick}>
                  <line
                    x1={PL}
                    x2={W - PR}
                    y1={y}
                    y2={y}
                    stroke="#E5E7EB"
                    strokeDasharray={tick === 0 ? undefined : '2.5 3.5'}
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
                    {tick}%
                  </text>
                </g>
              );
            })}

            <motion.path
              d={wozAreaPath}
              fill="url(#wozConvFill)"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.8 }}
            />
            <path d={wozForecastBand} fill="#00C923" fillOpacity="0.08" />

            <motion.path
              d={normalActualPath}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="2"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            />
            <path
              d={normalForecastPath}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.75"
              strokeDasharray="4 3"
            />

            <motion.path
              d={amazonActualPath}
              fill="none"
              stroke="#FF9900"
              strokeWidth="2.15"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 1.0, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            />
            <path
              d={amazonForecastPath}
              fill="none"
              stroke="#FF9900"
              strokeWidth="1.85"
              strokeDasharray="4 3"
            />

            <motion.path
              d={wozActualPath}
              fill="none"
              stroke="#00C923"
              strokeWidth="2.8"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 1.1, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            />
            <motion.path
              d={wozForecastPath}
              fill="none"
              stroke="#00C923"
              strokeWidth="2.4"
              strokeDasharray="5 3.5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, delay: 0.75 }}
            />

            <line
              x1={activeX}
              x2={activeX}
              y1={PT}
              y2={baselineY}
              stroke="#080B14"
              strokeOpacity="0.16"
              strokeWidth="1"
            />

            <circle cx={wozCoords[activeIdx].x} cy={wozCoords[activeIdx].y} r="7" fill="#00C923" fillOpacity="0.16" />
            <circle cx={wozCoords[activeIdx].x} cy={wozCoords[activeIdx].y} r="4" fill="#00C923" stroke="#FFFFFF" strokeWidth="1.8" />

            <circle cx={amazonCoords[activeIdx].x} cy={amazonCoords[activeIdx].y} r="3.4" fill="#FF9900" stroke="#FFFFFF" strokeWidth="1.5" />
            <circle cx={normalCoords[activeIdx].x} cy={normalCoords[activeIdx].y} r="3.2" fill="#64748B" stroke="#FFFFFF" strokeWidth="1.5" />

            {CONVERSION_HISTORY.map((item, idx) => {
              const cx = wozCoords[idx].x;
              const colW = (W - PL - PR) / (CONVERSION_HISTORY.length - 1);
              const isSelected = idx === activeIdx;
              const showLabel = idx % 2 === 0 || idx === 6 || idx === 8;
              return (
                <g
                  key={item.period}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => setActiveIdx(idx)}
                  className="cursor-pointer"
                >
                  <rect
                    x={cx - colW / 2}
                    y={PT}
                    width={colW}
                    height={H - PT}
                    fill="transparent"
                  />
                  {showLabel && (
                    <text
                      x={cx}
                      y={H - 7}
                      textAnchor="middle"
                      fill={isSelected ? '#080B14' : item.isForecast ? '#2563EB' : '#6B7280'}
                      fontWeight={isSelected ? 700 : 500}
                      fontSize="10.5"
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {item.period}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          <div className="mt-2 flex items-center justify-between text-[11.5px] text-gray-500 border-t border-gray-100 pt-2.5">
            <span>
              Año seleccionado: <strong className="text-[#080B14] tabular-nums">{activeData.period}</strong>
            </span>
            <span className="font-semibold text-[#00A81D] tabular-nums">
              +{activeData.woz - activeData.amazon} pts vs. Amazon · +{activeData.woz - activeData.normalWeb} pts vs. webs
            </span>
          </div>
        </div>
      ) : (
        <div className="mt-5 pt-4 border-t border-gray-100 space-y-4">
          {BENCHMARK_CHANNELS.map((ch, idx) => (
            <div key={ch.id}>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  {ch.id === 'woz' ? (
                    <WozHeaderLogo />
                  ) : ch.id === 'amazon' ? (
                    <AmazonRealLogo />
                  ) : ch.id === 'normal' ? (
                    <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#080B14]">
                      <Globe className="w-3.5 h-3.5 text-[#2563EB]" />
                      {ch.name}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#080B14]">
                      <MessageSquare className="w-3.5 h-3.5 text-gray-400" />
                      {ch.name}
                    </span>
                  )}
                  <span className="hidden sm:inline text-[11.5px] text-gray-400 truncate">
                    {ch.delta}
                  </span>
                </div>
                <span className={`text-[14px] font-bold tabular-nums shrink-0 ${ch.textColor}`}>
                  {ch.rate}%
                </span>
              </div>
              <div className="relative w-full h-3 bg-white border border-gray-200/80 rounded-full overflow-hidden">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.75, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  style={{ width: `${ch.rate}%`, transformOrigin: 'left', backgroundColor: ch.color }}
                  className="h-full rounded-full"
                />
              </div>
              <p className="text-[11.5px] text-gray-400 mt-1">{ch.subtitle}</p>
            </div>
          ))}
          <div className="flex items-center justify-between text-[11px] text-gray-400 tabular-nums pt-1 border-t border-gray-100">
            <span>0%</span>
            <span>25%</span>
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
          </div>
        </div>
      )}
    </motion.div>
  );
}
