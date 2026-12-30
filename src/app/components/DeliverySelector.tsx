import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { VerifiedBadge } from '@/app/components/VerifiedBadge';

interface DeliverySelectorProps {
  shipperName?: string;
  variant?: 'list' | 'carousel';
}

export const DeliverySelector = ({ shipperName = '', variant = 'list' }: DeliverySelectorProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const allMethods = shipperName ? shipperName.split(',').map((s) => s.trim()).filter(Boolean) : [];

  // Default to these if nothing specific provided
  const methodsToShow =
    allMethods.length > 0 && shipperName !== 'No especificado'
      ? allMethods
      : ['Jahapy Envios', 'Uber', 'Bolt', 'Muv'];

  const getMethodStyle = (name: string) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('uber'))
      return { color: 'text-black', text: 'Uber', sub: 'Entrega rápida en vehículos' };
    if (lowerName.includes('bolt'))
      return { color: 'text-[#34D186]', text: 'Bolt', sub: 'Operador de transporte local' };
    if (lowerName.includes('muv'))
      return { color: 'text-[#FF6B00]', text: 'MUV', sub: 'Operador nacional paraguayo' };
    if (lowerName.includes('jahapy'))
      return {
        color: 'text-purple-600',
        text: 'Jahapy Xpress',
        sub: 'Entrega rápida de Woz Cars con seguimiento en tiempo real.',
      };
    return { color: 'text-blue-600', text: name, sub: 'Flota de entregas del vendedor' };
  };

  const scrollByAmount = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const offset = direction === 'left' ? -190 : 190;
    scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  if (variant === 'carousel') {
    const hasMultiple = methodsToShow.length > 1;
    return (
      <div className="relative">
        <div
          ref={scrollRef}
          className="flex gap-2.5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {methodsToShow.map((method, idx) => {
            const { color, text, sub } = getMethodStyle(method);
            return (
              <div
                key={idx}
                className={`snap-start shrink-0 rounded-lg border border-gray-200 bg-gray-50/70 px-3 py-2.5 text-left ${
                  hasMultiple ? 'w-[175px]' : 'w-full'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="font-semibold text-sm text-gray-900 leading-none truncate">
                    {text}
                  </span>
                  <VerifiedBadge colorClass={color} className="w-3.5 h-3.5 shrink-0" />
                </div>
                <div className="text-xs text-gray-600 leading-snug line-clamp-2">{sub}</div>
              </div>
            );
          })}
        </div>

        {hasMultiple && (
          <div className="flex items-center justify-between mt-2">
            <span className="text-[11px] text-gray-400">Desliza para ver más operadores</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => scrollByAmount('left')}
                aria-label="Anterior operador"
                className="w-6 h-6 rounded-full border border-gray-200 bg-white flex items-center justify-center text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollByAmount('right')}
                aria-label="Siguiente operador"
                className="w-6 h-6 rounded-full border border-gray-200 bg-white flex items-center justify-center text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col text-sm">
      {methodsToShow.map((method, idx) => {
        const { color, text, sub } = getMethodStyle(method);
        return (
          <div key={idx} className="flex flex-col py-4 border-b border-gray-200 last:border-0 text-left">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="font-bold text-[16px] text-gray-900 leading-none">{text}</span>
              <VerifiedBadge colorClass={color} />
            </div>
            <div className="text-[14px] text-gray-500 leading-tight">{sub}</div>
          </div>
        );
      })}
    </div>
  );
};