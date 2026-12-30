import { motion } from 'motion/react';
import { ConversionBenchmarkCard } from './metrics/ConversionBenchmarkCard';
import { VolatileSalesCard } from './metrics/VolatileSalesCard';
import { GlobalLogisticsMapCard } from './metrics/GlobalLogisticsMapCard';

export function ImpactMetricsSection() {
  return (
    <section
      id="metricas"
      aria-label="Resultados e impacto del ecosistema Woz Marketplaces"
      className="w-full bg-white border-t border-gray-100 py-14 md:py-20"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mb-10 md:mb-12 text-left"
        >
          <p className="text-[13px] font-semibold text-[#2563EB] tracking-[-0.01em] mb-2.5">
            Resultados comprobados · Ecosistema Woz Marketplaces desde 2020
          </p>
          <h2 className="text-[30px] sm:text-[36px] lg:text-[42px] font-extrabold text-[#080B14] leading-[1.08] tracking-[-0.025em] [text-wrap:balance]">
            Datos reales y proyecciones que impulsan tu tienda online
          </h2>
          <p className="mt-3 text-[15.5px] lg:text-[17px] text-[#4B5563] leading-relaxed">
            Compara la conversión de Woz Marketplaces frente a plataformas como Amazon y webs tradicionales, analiza el comportamiento del volumen procesado y visualiza la red global de envíos.
          </p>
        </motion.div>

        {/* Asymmetric Analytical Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <ConversionBenchmarkCard />
          <VolatileSalesCard />
          <GlobalLogisticsMapCard />
        </div>
      </div>
    </section>
  );
}
