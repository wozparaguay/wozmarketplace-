import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { geoNaturalEarth1, geoPath, geoGraticule10 } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlasRaw from 'world-atlas/countries-110m.json';
import { VerifiedBadge } from '@/app/components/VerifiedBadge';
import { publicAsset } from '@/app/utils/publicAsset';

type RegionId = 'all' | 'latam' | 'north' | 'europe' | 'global';

interface CountryMetric {
  code: string;
  flagSrc: string;
  isoNum: string;
  name: string;
  region: Exclude<RegionId, 'all'>;
  registrationsPct: number;
  clientsPct: number;
  clientsLabel: string;
  coords: [number, number];
  color: string;
}

const ORIGIN_COORDS: [number, number] = [-57.63, -25.28]; // Paraguay — Woz marketplace

const ACTIVE_COUNTRY_REGIONS: Record<string, Exclude<RegionId, 'all'>> = {
  // Sudamérica y Latam (12)
  '600': 'latam',
  '076': 'latam',
  '032': 'latam',
  '858': 'latam',
  '152': 'latam',
  '068': 'latam',
  '604': 'latam',
  '170': 'latam',
  '218': 'latam',
  '862': 'latam',
  '591': 'latam',
  '188': 'latam',
  // Norteamérica y Caribe (6)
  '840': 'north',
  '124': 'north',
  '484': 'north',
  '214': 'north',
  '320': 'north',
  '222': 'north',
  // Europa (10)
  '724': 'europe',
  '620': 'europe',
  '250': 'europe',
  '826': 'europe',
  '276': 'europe',
  '380': 'europe',
  '528': 'europe',
  '756': 'europe',
  '056': 'europe',
  '752': 'europe',
  // Asia y Oceanía (5)
  '392': 'global',
  '410': 'global',
  '036': 'global',
  '784': 'global',
  '156': 'global',
};

const TOP_COUNTRIES: CountryMetric[] = [
  { code: 'PY', flagSrc: publicAsset('/assets/flags/py.svg'), isoNum: '600', name: 'Paraguay', region: 'latam', registrationsPct: 28.4, clientsPct: 26.8, clientsLabel: '12.900 clientes', coords: [-57.63, -25.28], color: '#00C923' },
  { code: 'BR', flagSrc: publicAsset('/assets/flags/br.svg'), isoNum: '076', name: 'Brasil', region: 'latam', registrationsPct: 16.6, clientsPct: 17.2, clientsLabel: '8.300 clientes', coords: [-46.63, -23.55], color: '#00C923' },
  { code: 'US', flagSrc: publicAsset('/assets/flags/us.svg'), isoNum: '840', name: 'Estados Unidos', region: 'north', registrationsPct: 13.8, clientsPct: 14.5, clientsLabel: '7.000 clientes', coords: [-80.19, 25.76], color: '#2563EB' },
  { code: 'AR', flagSrc: publicAsset('/assets/flags/ar.svg'), isoNum: '032', name: 'Argentina', region: 'latam', registrationsPct: 11.5, clientsPct: 11.2, clientsLabel: '5.400 clientes', coords: [-58.38, -34.6], color: '#00C923' },
  { code: 'ES', flagSrc: publicAsset('/assets/flags/es.svg'), isoNum: '724', name: 'España', region: 'europe', registrationsPct: 9.2, clientsPct: 9.8, clientsLabel: '4.700 clientes', coords: [-3.7, 40.42], color: '#2563EB' },
  { code: 'MX', flagSrc: publicAsset('/assets/flags/mx.svg'), isoNum: '484', name: 'México', region: 'north', registrationsPct: 7.4, clientsPct: 7.3, clientsLabel: '3.500 clientes', coords: [-99.13, 19.43], color: '#2563EB' },
  { code: 'CL', flagSrc: publicAsset('/assets/flags/cl.svg'), isoNum: '152', name: 'Chile y Uruguay', region: 'latam', registrationsPct: 6.2, clientsPct: 6.4, clientsLabel: '3.100 clientes', coords: [-70.66, -33.45], color: '#00C923' },
  { code: 'EU', flagSrc: publicAsset('/assets/flags/eu.svg'), isoNum: '276', name: 'Europa y Asia', region: 'global', registrationsPct: 6.9, clientsPct: 6.8, clientsLabel: '3.300 clientes', coords: [13.4, 52.52], color: '#64748B' },
];

const REGION_SUMMARY: {
  id: Exclude<RegionId, 'all'>;
  label: string;
  countries: number;
  pct: number;
  color: string;
}[] = [
  { id: 'latam', label: 'Sudamérica y Latam', countries: 12, pct: 54.4, color: '#00C923' },
  { id: 'north', label: 'Norteamérica', countries: 6, pct: 21.9, color: '#2563EB' },
  { id: 'europe', label: 'Europa', countries: 10, pct: 16.1, color: '#0EA5E9' },
  { id: 'global', label: 'Asia y Oceanía', countries: 5, pct: 7.6, color: '#64748B' },
];

interface CorridorRoute {
  id: string;
  isoNum: string;
  label: string;
  region: Exclude<RegionId, 'all'>;
  dest: [number, number];
  share: string;
  color: string;
  labelOffset: { dx: number; dy: number; anchor: 'start' | 'middle' | 'end' };
}

const CORRIDORS: CorridorRoute[] = [
  {
    id: 'us',
    isoNum: '840',
    label: 'EE. UU. · 14.5%',
    region: 'north',
    dest: [-95.0, 38.5],
    share: '14.5%',
    color: '#2563EB',
    labelOffset: { dx: 0, dy: -10, anchor: 'middle' },
  },
  {
    id: 'mx',
    isoNum: '484',
    label: 'México · 7.4%',
    region: 'north',
    dest: [-101.5, 22.0],
    share: '7.4%',
    color: '#2563EB',
    labelOffset: { dx: -8, dy: 4, anchor: 'end' },
  },
  {
    id: 'br',
    isoNum: '076',
    label: 'Brasil · 16.8%',
    region: 'latam',
    dest: [-46.6, -21.0],
    share: '16.8%',
    color: '#00C923',
    labelOffset: { dx: 8, dy: 4, anchor: 'start' },
  },
  {
    id: 'cl',
    isoNum: '152',
    label: 'Cono Sur · 17.5%',
    region: 'latam',
    dest: [-68.0, -35.0],
    share: '17.5%',
    color: '#00C923',
    labelOffset: { dx: -8, dy: 12, anchor: 'end' },
  },
  {
    id: 'es',
    isoNum: '724',
    label: 'España · 9.8%',
    region: 'europe',
    dest: [-3.7, 40.4],
    share: '9.8%',
    color: '#2563EB',
    labelOffset: { dx: -8, dy: -6, anchor: 'end' },
  },
  {
    id: 'eu',
    isoNum: '276',
    label: 'Europa · 6.3%',
    region: 'europe',
    dest: [12.5, 50.5],
    share: '6.3%',
    color: '#0EA5E9',
    labelOffset: { dx: 8, dy: -8, anchor: 'start' },
  },
  {
    id: 'jp',
    isoNum: '392',
    label: 'Asia & Global · 7.6%',
    region: 'global',
    dest: [137.0, 36.2],
    share: '7.6%',
    color: '#00C923',
    labelOffset: { dx: -4, dy: -10, anchor: 'end' },
  },
  {
    id: 'au',
    isoNum: '036',
    label: 'Oceanía',
    region: 'global',
    dest: [134.0, -25.0],
    share: '2.1%',
    color: '#0EA5E9',
    labelOffset: { dx: 0, dy: 14, anchor: 'middle' },
  },
];

const MAP_W = 780;
const MAP_H = 370;

function buildCurvedArc(
  start: [number, number],
  end: [number, number],
  arcLift = 0.24
): string {
  const [x1, y1] = start;
  const [x2, y2] = end;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 - Math.min(dist * arcLift, 92);
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

export function GlobalLogisticsMapCard() {
  const [selectedRegion, setSelectedRegion] = useState<RegionId>('all');
  const [hoveredCountryIso, setHoveredCountryIso] = useState<string | null>(null);

  const { countries, graticulePath, originPx, projectedRoutes } = useMemo(() => {
    const topology = worldAtlasRaw as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    const geojson = feature(topology, topology.objects.countries);

    const filteredFeatures = geojson.features.filter((f) => String(f.id) !== '010');

    const projection = geoNaturalEarth1().fitExtent(
      [
        [2, 4],
        [MAP_W - 2, MAP_H - 4],
      ],
      { type: 'FeatureCollection', features: filteredFeatures }
    );

    const pathGen = geoPath(projection);
    const grat = pathGen(geoGraticule10()) ?? '';

    const countryPaths = filteredFeatures.map((f, idx) => {
      const id = f.id != null ? String(f.id).padStart(3, '0') : '';
      return {
        key: id ? `${id}-${idx}` : `territory-${idx}`,
        id,
        d: pathGen(f) ?? '',
        region: id ? ACTIVE_COUNTRY_REGIONS[id] ?? null : null,
      };
    });

    const origin = (projection(ORIGIN_COORDS) ?? [260, 265]) as [number, number];

    const routes = CORRIDORS.map((r) => {
      const destPx = (projection(r.dest) ?? [400, 140]) as [number, number];
      return {
        ...r,
        destPx,
        pathD: buildCurvedArc(origin, destPx, r.id === 'jp' || r.id === 'au' ? 0.28 : 0.22),
      };
    });

    return {
      countries: countryPaths,
      graticulePath: grat,
      originPx: origin,
      projectedRoutes: routes,
    };
  }, []);

  const donutRadius = 42;
  const donutCircumference = 2 * Math.PI * donutRadius;
  let cumulativeOffset = 0;
  const donutSegments = REGION_SUMMARY.map((reg) => {
    const segLen = (reg.pct / 100) * donutCircumference;
    const offset = cumulativeOffset;
    cumulativeOffset += segLen;
    return { ...reg, segLen, offset };
  });

  const activeRegionObj =
    selectedRegion === 'all'
      ? null
      : REGION_SUMMARY.find((r) => r.id === selectedRegion) ?? null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.7, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
      className="lg:col-span-12 bg-white border border-gray-200/90 rounded-2xl p-6 sm:p-8 lg:p-9 shadow-none"
    >
      {/* Top Titles Block */}
      <div className="max-w-3xl">
        <p className="text-[12.5px] font-medium text-gray-500">
          Cobertura logística internacional · Envíos locales y al exterior
        </p>
        <div className="mt-2.5 flex items-baseline gap-3 flex-wrap">
          <span className="text-[46px] sm:text-[54px] font-extrabold text-[#080B14] leading-none tracking-[-0.03em] tabular-nums">
            +30 países
          </span>
          <span className="text-[16px] sm:text-[18px] font-bold text-[#080B14]">
            Envíos globales a más de 30 países
          </span>
        </div>
        <p className="mt-2 text-[14px] text-[#4B5563] leading-relaxed">
          Entregas locales rápidas con Bolt, Uber o MUV combinadas con despachos internacionales desde{' '}
          <span className="inline-flex items-center gap-1 font-semibold tracking-tight text-[#00C923] align-baseline whitespace-nowrap">
            Woz marketplace
            <VerifiedBadge colorClass="text-[#2563EB]" className="w-3.5 h-3.5 inline shrink-0" />
          </span>{' '}
          hacia América, Europa, Asia y Oceanía.
        </p>
      </div>

      {/* Region Filter Bar — Horizontal Carousel on Mobile/Tablet, Centered 5-Column Bar on Desktop, Woz Green Active */}
      <div className="mt-5 pt-5 border-t border-gray-100">
        <div className="flex lg:grid lg:grid-cols-5 gap-2.5 w-full overflow-x-auto lg:overflow-visible snap-x snap-mandatory pb-1 lg:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {(
            [
              { id: 'all', label: 'Global (32 países)' },
              { id: 'latam', label: 'Latam · 54.4%' },
              { id: 'north', label: 'Norteamérica · 21.9%' },
              { id: 'europe', label: 'Europa · 16.1%' },
              { id: 'global', label: 'Asia y otros · 7.6%' },
            ] as const
          ).map((tab) => {
            const active = selectedRegion === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedRegion(tab.id)}
                className={`shrink-0 lg:shrink lg:w-full px-4 py-2 rounded-full text-[12px] font-semibold whitespace-nowrap border transition-all duration-200 cursor-pointer tabular-nums text-center snap-start ${
                  active
                    ? 'bg-[#00C923] border-[#00C923] text-white'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-[#00C923]/60 hover:text-[#080B14]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Middle Row: Larger Borderless Natural Earth Map (8 cols) + Regional Donut Summary (4 cols) */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Realistic Natural Earth World Map — Borderless, No Box, Larger Visual Footprint */}
        <div className="lg:col-span-8 bg-transparent border-0 p-0 shadow-none flex flex-col justify-between min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] mb-2.5">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 font-bold text-[#080B14]">
              <span className="whitespace-nowrap">Mapa global de envíos ·</span>
              <span className="inline-flex items-center gap-1 font-semibold tracking-tight text-[#00C923] whitespace-nowrap">
                Woz marketplace
                <VerifiedBadge colorClass="text-[#2563EB]" className="w-3.5 h-3.5 shrink-0" />
              </span>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-gray-500">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="w-2.5 h-2.5 rounded-full bg-[#00C923]" />
                Origen / Mercosur
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
                Destinos activos
              </span>
            </div>
          </div>

          <div className="w-full overflow-hidden bg-white my-auto">
            <svg
              viewBox={`0 0 ${MAP_W} ${MAP_H}`}
              className="w-full h-auto block select-none bg-white"
              role="img"
              aria-label="Mapa mundial realista con rutas de envío de Woz marketplace hacia más de 30 países"
            >
              <rect x="0" y="0" width={MAP_W} height={MAP_H} fill="#FFFFFF" />
              <path
                d={graticulePath}
                fill="none"
                stroke="#E5E7EB"
                strokeWidth="0.55"
                strokeDasharray="2 3"
                opacity="0.7"
              />

              <g>
                {countries.map((c) => {
                  const isOrigin = c.id === '600';
                  const isHovered = hoveredCountryIso === c.id;
                  const isActive = c.region !== null;
                  const matchesFilter =
                    selectedRegion === 'all' || c.region === selectedRegion;

                  let fill = '#E5E7EB';
                  if (isOrigin) {
                    fill = '#00C923';
                  } else if (isActive) {
                    if (isHovered) {
                      fill = c.region === 'latam' ? '#00C923' : '#2563EB';
                    } else if (matchesFilter) {
                      fill = c.region === 'latam' ? '#BBF7D0' : '#BFDBFE';
                    } else {
                      fill = '#E5E7EB';
                    }
                  }

                  return (
                    <path
                      key={c.key}
                      d={c.d}
                      fill={fill}
                      stroke="#FFFFFF"
                      strokeWidth={isOrigin || isHovered ? '1' : '0.55'}
                      className="transition-colors duration-200"
                    />
                  );
                })}
              </g>

              {projectedRoutes.map((route, i) => {
                const isDimmed =
                  selectedRegion !== 'all' && route.region !== selectedRegion;
                const isHighlighted =
                  hoveredCountryIso === route.isoNum ||
                  (selectedRegion !== 'all' && route.region === selectedRegion);

                return (
                  <g key={route.id} opacity={isDimmed ? 0.16 : 1}>
                    <motion.path
                      d={route.pathD}
                      fill="none"
                      stroke={route.color}
                      strokeWidth={isHighlighted ? '2.4' : '1.7'}
                      strokeLinecap="round"
                      strokeDasharray="4 3.5"
                      initial={{ pathLength: 0, opacity: 0 }}
                      whileInView={{ pathLength: 1, opacity: 0.9 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.95, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                    />

                    {!isDimmed && (
                      <circle r={isHighlighted ? '3.4' : '2.5'} fill={route.color}>
                        <animateMotion
                          dur={`${2.6 + (i % 4) * 0.55}s`}
                          repeatCount="indefinite"
                          path={route.pathD}
                        />
                      </circle>
                    )}

                    <g
                      onMouseEnter={() => setHoveredCountryIso(route.isoNum)}
                      onMouseLeave={() => setHoveredCountryIso(null)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={route.destPx[0]}
                        cy={route.destPx[1]}
                        r={isHighlighted ? '8.5' : '6'}
                        fill={route.color}
                        fillOpacity="0.16"
                      />
                      <circle
                        cx={route.destPx[0]}
                        cy={route.destPx[1]}
                        r={isHighlighted ? '4.2' : '3.2'}
                        fill={route.color}
                        stroke="#FFFFFF"
                        strokeWidth="1.4"
                      />
                      <text
                        x={route.destPx[0] + route.labelOffset.dx}
                        y={route.destPx[1] + route.labelOffset.dy}
                        textAnchor={route.labelOffset.anchor}
                        fill={isHighlighted ? '#080B14' : '#334155'}
                        fontSize={isHighlighted ? '10.8' : '9.8'}
                        fontWeight={isHighlighted ? 700 : 600}
                        style={{
                          fontVariantNumeric: 'tabular-nums',
                          paintOrder: 'stroke',
                          stroke: '#FFFFFF',
                          strokeWidth: 3.2,
                          strokeLinejoin: 'round',
                        }}
                      >
                        {route.label}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* Origin Node: Woz marketplace */}
              <g>
                <circle
                  cx={originPx[0]}
                  cy={originPx[1]}
                  r="13"
                  fill="#00C923"
                  fillOpacity="0.18"
                />
                <circle
                  cx={originPx[0]}
                  cy={originPx[1]}
                  r="5.5"
                  fill="#00C923"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                />
                <text
                  x={originPx[0] + 11}
                  y={originPx[1] + 17}
                  fill="#080B14"
                  fontSize="11.5"
                  fontWeight="700"
                  style={{
                    paintOrder: 'stroke',
                    stroke: '#FFFFFF',
                    strokeWidth: 3.5,
                    strokeLinejoin: 'round',
                  }}
                >
                  Woz marketplace
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* Right Side: Regional Donut Distribution Matching Map Height */}
        <div className="lg:col-span-4 bg-white border border-gray-200/80 rounded-xl p-5 flex flex-col justify-between gap-5 shadow-none">
          <div>
            <p className="text-[13px] font-bold text-[#080B14]">
              Distribución de envíos por región
            </p>
            <p className="text-[12px] text-gray-500 mt-0.5">
              Haz clic en una región para filtrar el mapa y los destinos.
            </p>
          </div>

          <div className="relative w-[142px] h-[142px] mx-auto my-1">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle
                cx="50"
                cy="50"
                r={donutRadius}
                fill="none"
                stroke="#E5E7EB"
                strokeWidth="10"
              />
              {donutSegments.map((seg) => {
                const isFocused =
                  selectedRegion === 'all' || selectedRegion === seg.id;
                return (
                  <motion.circle
                    key={seg.id}
                    cx="50"
                    cy="50"
                    r={donutRadius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={selectedRegion === seg.id ? '12.5' : '10'}
                    strokeDasharray={`${seg.segLen - 1.5} ${donutCircumference}`}
                    strokeDashoffset={-seg.offset}
                    opacity={isFocused ? 1 : 0.25}
                    initial={{ strokeDasharray: `0 ${donutCircumference}` }}
                    whileInView={{
                      strokeDasharray: `${seg.segLen - 1.5} ${donutCircumference}`,
                    }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                    onClick={() =>
                      setSelectedRegion(selectedRegion === seg.id ? 'all' : seg.id)
                    }
                    className="cursor-pointer transition-opacity"
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="text-[22px] font-extrabold text-[#080B14] leading-none tabular-nums">
                {activeRegionObj ? `${activeRegionObj.pct}%` : '32+'}
              </span>
              <span className="text-[11px] font-medium text-gray-500 mt-1">
                {activeRegionObj ? `${activeRegionObj.countries} países` : 'países activos'}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-gray-100">
            {REGION_SUMMARY.map((reg) => {
              const isSelected = selectedRegion === reg.id;
              return (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => setSelectedRegion(isSelected ? 'all' : reg.id)}
                  className={`w-full flex items-center justify-between text-[12.5px] py-1.5 px-2.5 rounded-full border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#00C923] border-[#00C923] text-white'
                      : 'bg-white border-transparent hover:border-gray-200 text-[#374151]'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: isSelected ? '#FFFFFF' : reg.color }}
                    />
                    <span className="font-medium truncate">{reg.label}</span>
                  </span>
                  <span className={`font-bold tabular-nums ml-2 shrink-0 ${isSelected ? 'text-white' : 'text-[#080B14]'}`}>
                    {reg.pct}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Ordered Grid: Countries with Highest Registrations & Active Clients (Real Flat Flags) */}
      <div className="mt-6 pt-6 border-t border-gray-100">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-[15px] font-bold text-[#080B14]">
              Países con mayores registros y clientes
            </h3>
            <p className="text-[12.5px] text-gray-500">
              Porcentaje de usuarios registrados y clientes activos por país. Pasa el cursor sobre cualquier país para destacarlo en el mapa.
            </p>
          </div>
          <div className="flex items-center gap-4 text-[11.5px] font-medium text-gray-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00C923]" />
              % Registros
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
              % Clientes
            </span>
          </div>
        </div>

        {/* Mobile Horizontal Swipeable Carousel -> Desktop 4-Column Ordered Grid */}
        <div className="flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-3.5 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {TOP_COUNTRIES.map((country, idx) => {
            const isMatch =
              selectedRegion === 'all' || country.region === selectedRegion;
            const isHovered = hoveredCountryIso === country.isoNum;

            return (
              <div
                key={country.code}
                onMouseEnter={() => setHoveredCountryIso(country.isoNum)}
                onMouseLeave={() => setHoveredCountryIso(null)}
                className={`min-w-[235px] max-w-[255px] md:min-w-0 md:max-w-none shrink-0 snap-start bg-white rounded-xl p-4 border transition-colors cursor-pointer shadow-none ${
                  isHovered ? 'border-[#00C923]' : 'border-gray-200/80 hover:border-gray-300'
                } ${isMatch ? 'opacity-100' : 'opacity-40'}`}
              >
                {/* Header: Flat Official Flag + Country Name + Clients Count */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={country.flagSrc}
                      alt={`Bandera de ${country.name}`}
                      className="w-6 h-[18px] object-cover rounded-[3px] border border-gray-200/90 shrink-0 block"
                    />
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-bold text-[#080B14] truncate leading-tight">
                        {country.name}
                      </p>
                      <p className="text-[11px] text-gray-400 leading-tight mt-0.5 tabular-nums">
                        {country.clientsLabel}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Metric 1: % de Registros */}
                <div className="space-y-2">
                  <div>
                    <div className="flex items-center justify-between text-[11.5px] mb-1">
                      <span className="text-gray-500 font-medium">Registros</span>
                      <span className="font-bold text-[#080B14] tabular-nums">
                        {country.registrationsPct.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-white border border-gray-200/80 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{
                          duration: 0.7,
                          delay: idx * 0.04,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        style={{
                          width: `${Math.min(100, country.registrationsPct * 3.2)}%`,
                          transformOrigin: 'left',
                          backgroundColor: '#00C923',
                        }}
                        className="h-full rounded-full"
                      />
                    </div>
                  </div>

                  {/* Metric 2: % de Clientes */}
                  <div>
                    <div className="flex items-center justify-between text-[11.5px] mb-1">
                      <span className="text-gray-500 font-medium">Clientes</span>
                      <span className="font-bold text-[#2563EB] tabular-nums">
                        {country.clientsPct.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-white border border-gray-200/80 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{
                          duration: 0.75,
                          delay: idx * 0.04 + 0.08,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        style={{
                          width: `${Math.min(100, country.clientsPct * 3.2)}%`,
                          transformOrigin: 'left',
                          backgroundColor: '#2563EB',
                        }}
                        className="h-full rounded-full"
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
