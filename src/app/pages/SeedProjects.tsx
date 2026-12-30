import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import {
  Car,
  Cloud,
  ShieldCheck,
  BookOpen,
  Tv,
  Coffee,
  Music,
  ArrowRight,
  ArrowLeft,
  Check,
  Lock,
  Network,
  Cpu,
  Compass
} from 'lucide-react';
import { VerifiedBadge } from '@/app/components/VerifiedBadge';

const PROJECTS = [
  {
    id: 'cars',
    name: 'Woz Cars',
    icon: Car,
    headerBg: 'bg-black',
    headerPattern: 'bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1)_0,transparent_100%)]',
    subtitle: 'Conecta pasajeros con conductores bajo un modelo de comisiones justas y tecnología de vanguardia, revolucionando la movilidad urbana y ofreciendo mayor seguridad en cada viaje.',
    description: 'Plataforma de transporte privado inteligente diseñada para brindar máxima seguridad y eficiencia. Implementamos un modelo disruptivo que beneficia tanto a los conductores, con menores comisiones, como a los pasajeros, garantizando tarifas competitivas y atención 24/7.',
    progress: 12, meta: '70.000.000', recaudo: '8.400.000', inicio: '15/12/2025', tipo: 'Desarrollo de app',
    benefits: [
      { title: 'Viajes gratis en Woz Cars', subtitle: 'Viajes ilimitados en la plataforma para nuestros inversores fundadores.' },
      { title: 'Comisiones preferenciales', subtitle: 'Descuentos exclusivos y tarifas reducidas en todos los servicios de la app.' },
      { title: 'Flota premium garantizada', subtitle: 'Prioridad máxima al solicitar viajes en horas pico y acceso a vehículos de alta gama.' },
      { title: 'Soporte VIP 24/7', subtitle: 'Línea directa y exclusiva de asistencia para inversores en cualquier eventualidad.' }
    ]
  },
  {
    id: 'cloud',
    name: 'Woz Cloud Service',
    icon: Cloud,
    headerBg: 'bg-slate-900',
    headerPattern: 'bg-[radial-gradient(ellipse_at_top,rgba(14,165,233,0.3)_0,transparent_80%)]',
    subtitle: 'Ofrece almacenamiento escalable, seguro y rápido para empresas y desarrolladores que buscan potenciar sus operaciones con tecnología de punta y redundancia garantizada.',
    description: 'Infraestructura de servidores de alta disponibilidad. Una solución en la nube pensada para escalar negocios globales, eliminando la dependencia de servidores externos costosos y brindando una capa de protección de datos de nivel militar.',
    progress: 5, meta: '500.000.000', recaudo: '25.000.000', inicio: '20/12/2025', tipo: 'Infraestructura cloud',
    benefits: [
      { title: 'Alojamiento en la web', subtitle: 'Hosting seguro y de alta disponibilidad para tus proyectos de por vida.' },
      { title: 'Protección de datos', subtitle: 'Acceso a bases de datos escalables y encriptación de extremo a extremo sin costo.' },
      { title: 'Ancho de banda ilimitado', subtitle: 'Transferencia de datos sin restricciones ni cobros ocultos por picos de tráfico.' },
      { title: 'Servidores dedicados', subtitle: 'Prioridad de procesamiento y acceso a clusters exclusivos de alto rendimiento.' }
    ]
  },
  {
    id: 'security',
    name: 'Woz Security',
    icon: ShieldCheck,
    headerBg: 'bg-blue-950',
    headerPattern: 'bg-[radial-gradient(circle_at_bottom,rgba(59,130,246,0.2)_0,transparent_100%)]',
    subtitle: 'Protege datos sensibles, realiza auditorías proactivas y previene ataques informáticos en todo tipo de infraestructuras digitales para asegurar la continuidad de los negocios.',
    description: 'Soluciones avanzadas de ciberseguridad. En un mundo hiperconectado, resguardamos la integridad de los datos de empresas y particulares a través de Inteligencia Artificial para el monitoreo de amenazas en tiempo real.',
    progress: 0, meta: '100.000.000', recaudo: '0', inicio: '28/12/2025', tipo: 'Ciberseguridad',
    benefits: [
      { title: 'Auditorías de seguridad', subtitle: 'Análisis de vulnerabilidades y penetration testing sin costo para tus empresas.' },
      { title: 'VPN premium', subtitle: 'Acceso a una red privada virtual de alta velocidad e ilimitada de forma gratuita.' },
      { title: 'Monitoreo de amenazas 24/7', subtitle: 'Alertas tempranas y sistema de prevención de intrusos activado permanentemente.' },
      { title: 'Asesoría legal digital', subtitle: 'Consultoría gratuita sobre protección de datos y normativas internacionales.' }
    ]
  },
  {
    id: 'ebooks',
    name: 'Woz Ebooks',
    icon: BookOpen,
    headerBg: 'bg-zinc-900',
    headerPattern: 'bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.15)_0,transparent_100%)]',
    subtitle: 'Democratiza el acceso a libros, audiolibros y cursos online creados por expertos de todo el mundo, en un solo lugar y desde cualquier dispositivo inteligente.',
    description: 'Plataforma de libros digitales y educación enfocada en el crecimiento personal y profesional. Buscamos ser el hub principal de conocimiento, incentivando a autores independientes y facilitando herramientas de aprendizaje.',
    progress: 34, meta: '60.000.000', recaudo: '20.400.000', inicio: '05/01/2026', tipo: 'Desarrollo de app',
    benefits: [
      { title: 'Suscripción premium', subtitle: 'Acceso vitalicio y sin restricciones a todo el catálogo de libros digitales y audiolibros.' },
      { title: 'Cursos gratuitos', subtitle: 'Educación online liberada en áreas de tecnología, finanzas y desarrollo personal.' },
      { title: 'Biblioteca anticipada', subtitle: 'Acceso exclusivo a best-sellers y nuevos lanzamientos una semana antes del estreno.' },
      { title: 'Publicación sin comisiones', subtitle: 'Si eres creador o autor, publica tu obra recibiendo el 100% de las regalías.' }
    ]
  },
  {
    id: 'tv',
    name: 'Woz TV',
    icon: Tv,
    headerBg: 'bg-neutral-900',
    headerPattern: 'bg-[radial-gradient(ellipse_at_bottom,rgba(139,92,246,0.25)_0,transparent_80%)]',
    subtitle: 'Ofrece entretenimiento, series, películas y contenido original en alta definición para toda la familia y en múltiples pantallas simultáneas.',
    description: 'Servicio de streaming y transmisión de contenido. Un entorno donde el talento audiovisual local e internacional encuentra un espacio para brillar, garantizando calidad cinematográfica y producciones interactivas.',
    progress: 7, meta: '123.500.000', recaudo: '8.645.000', inicio: '10/01/2026', tipo: 'Desarrollo de app',
    benefits: [
      { title: 'Acceso VIP', subtitle: 'Disfruta de todos los contenidos exclusivos, estrenos y series originales sin pagar extra.' },
      { title: 'Sin publicidad', subtitle: 'Transmisión de contenido fluida, ininterrumpida y libre de anuncios para siempre.' },
      { title: 'Calidad 4K/8K desbloqueada', subtitle: 'Visualiza tus películas y series favoritas en la máxima resolución soportada.' },
      { title: 'Entradas a Avant-Premieres', subtitle: 'Invitaciones exclusivas a alfombras rojas y lanzamientos de producciones originales.' }
    ]
  },
  {
    id: 'coffee',
    name: 'Woz Coffee Center',
    icon: Coffee,
    headerBg: 'bg-[#1a1412]',
    headerPattern: 'bg-[radial-gradient(circle_at_top,rgba(217,119,6,0.15)_0,transparent_100%)]',
    subtitle: 'Brinda un entorno ideal para networking, reuniones de negocios, coworking y relax, acompañado del mejor café de especialidad y una infraestructura moderna.',
    description: 'Espacio físico diseñado para conectar y crear. Será el epicentro donde startups, freelancers e inversores convergen para generar sinergias, potenciar negocios y cerrar tratos comerciales en un ambiente premium.',
    progress: 0, meta: '1.200.000.000', recaudo: '0', inicio: '15/01/2026', tipo: 'Infraestructura',
    benefits: [
      { title: 'Membresía fundadora', subtitle: 'Acceso preferencial e ilimitado a todos los espacios de coworking diseñados para inspirar.' },
      { title: 'Consumo exclusivo', subtitle: 'Café de especialidad y bocadillos gratuitos todos los días para nuestros socios VIP.' },
      { title: 'Salas de reuniones liberadas', subtitle: 'Uso de espacios privados equipados con la mejor tecnología sin costo por reserva.' },
      { title: 'Eventos de networking', subtitle: 'Entrada libre y prioritaria a conferencias cerradas, pitch days y rondas de negocios.' }
    ]
  },
  {
    id: 'guitars',
    name: 'Woz Guitars',
    icon: Music,
    headerBg: 'bg-[#1c1917]',
    headerPattern: 'bg-[radial-gradient(ellipse_at_center,rgba(225,29,72,0.15)_0,transparent_100%)]',
    subtitle: 'Fabrica guitarras de alta gama y diseño exclusivo, combinando la mejor artesanía tradicional con tecnología moderna para músicos apasionados.',
    description: 'Diseño y creación de instrumentos musicales con un estándar de luthería premium. Seleccionamos maderas exóticas y componentes electrónicos de élite para entregar piezas únicas que elevan la experiencia sonora y artística.',
    progress: 10, meta: '150.000.000', recaudo: '15.000.000', inicio: '20/01/2026', tipo: 'Instrumentos musicales',
    benefits: [
      { title: 'Instrumento personalizado', subtitle: 'Una guitarra de edición limitada diseñada con especificaciones exclusivas para ti.' },
      { title: 'Descuentos especiales', subtitle: 'Precios preferenciales y de fábrica en toda nuestra línea de instrumentos y accesorios.' },
      { title: 'Mantenimiento vitalicio', subtitle: 'Servicio técnico, calibración y ajustes periódicos gratuitos de por vida.' },
      { title: 'Clínicas musicales VIP', subtitle: 'Acceso exclusivo a masterclasses impartidas por reconocidos artistas internacionales.' }
    ]
  }
];

export default function SeedProjects() {
  const navigate = useNavigate();
  const [showLanding, setShowLanding] = useState(true);
  const [activeProject, setActiveProject] = useState(0);

  const filterContainerRef = useRef<HTMLDivElement>(null);
  const filterRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const item = PROJECTS[activeProject];

  const handleFilterClick = (idx: number) => {
    setActiveProject(idx);
    const container = filterContainerRef.current;
    const button = filterRefs.current[idx];
    
    if (container && button) {
      const scrollLeft = button.offsetLeft - 24;
      container.scrollTo({ left: scrollLeft, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (!showLanding) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeProject, showLanding]);

  if (showLanding) {
    return (
      <div className="bg-white min-h-screen flex flex-col font-roboto text-[#050B14] relative overflow-hidden">
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap');
          .font-roboto { font-family: 'Roboto', sans-serif; }
        `}</style>
        
        {/* Simple top bar just with back button */}
        <div className="absolute top-0 left-0 w-full p-6 z-50">
          <button 
            onClick={() => navigate(-1)}
            className="w-10 h-10 flex items-center justify-center bg-white border border-gray-200 shadow-sm rounded-full text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 flex flex-col justify-center items-start px-8 pt-28 pb-24 relative z-10 max-w-3xl mx-auto w-full">
          
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-[42px] md:text-[56px] font-bold tracking-tight text-[#050B14] mb-12 leading-[1.1]"
          >
            Nuestra visión no se detiene aquí.
          </motion.h1>

          <div className="w-full text-left mb-16">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
              className="pb-8"
            >
              <div className="flex items-center gap-3 mb-3">
                <Network className="w-6 h-6 text-blue-600" />
                <h2 className="text-[22px] font-bold text-[#050B14] tracking-wide">Ecosistema en evolución</h2>
              </div>
              <p className="text-[17px] text-gray-600 leading-relaxed font-light">
                Woz Paraguay Holding es un ecosistema en constante evolución. Nos encontramos desarrollando nuevas plataformas y servicios diseñados para llevar la innovación tecnológica a cada aspecto de tu vida y tus negocios.
              </p>
            </motion.div>

            <div className="w-full h-px bg-gray-100 mb-8"></div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8, ease: "easeOut" }}
              className="pb-8"
            >
              <div className="flex items-center gap-3 mb-3">
                <Cpu className="w-6 h-6 text-blue-600" />
                <h2 className="text-[22px] font-bold text-[#050B14] tracking-wide">Tecnología como motor</h2>
              </div>
              <p className="text-[17px] text-gray-600 leading-relaxed font-light">
                Creemos firmemente que la tecnología es el motor del cambio. Por ello, estamos incubando proyectos disruptivos que redefinirán industrias enteras, ofreciendo soluciones escalables y conectando mercados a nivel global.
              </p>
            </motion.div>

            <div className="w-full h-px bg-gray-100 mb-8"></div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8, ease: "easeOut" }}
              className="pb-8"
            >
              <div className="flex items-center gap-3 mb-3">
                <Compass className="w-6 h-6 text-blue-600" />
                <h2 className="text-[22px] font-bold text-[#050B14] tracking-wide">El futuro en tus manos</h2>
              </div>
              <p className="text-[17px] text-gray-600 leading-relaxed font-light">
                Desde la transformación de la movilidad y ciberseguridad, hasta el entretenimiento y la creación de espacios físicos de networking, nuestro objetivo es generar un valor incalculable. Descubre los proyectos semillas que liderarán el futuro y prepárate para ser parte de esta revolución invirtiendo junto a nosotros.
              </p>
            </motion.div>
          </div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8, ease: "easeOut" }}
            className="w-full flex justify-start"
          >
            <button 
              onClick={() => setShowLanding(false)}
              className="flex items-center justify-center gap-3 bg-blue-600 text-white px-8 py-4 rounded-full font-bold hover:bg-blue-700 transition-all shadow-[0_0_20px_rgba(37,99,235,0.4)] text-[16px] active:scale-95 w-full md:w-auto"
            >
              Explorar plataformas
              <ArrowRight className="w-5 h-5" />
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen font-roboto text-[#050B14] flex flex-col relative">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap');
        .font-roboto { font-family: 'Roboto', sans-serif; }
        ::-webkit-scrollbar { width: 0px; background: transparent; }
        * { scrollbar-width: none; }
      `}</style>

      {/* HEADER / PORTADA FIJA (Cambia con animación) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`header-${item.id}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className={`relative w-full pt-20 pb-12 px-6 flex flex-col items-start justify-center ${item.headerBg} overflow-hidden`}
        >
          {/* Header top bar embedded inside the colored background */}
          <div className="absolute top-0 left-0 w-full p-4 z-50 flex justify-between items-center">
            <button 
              onClick={() => setShowLanding(true)}
              className="w-10 h-10 flex items-center justify-center bg-white/10 rounded-full text-white hover:bg-white/20 transition-colors backdrop-blur-sm"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-10"></div>
          </div>

          {/* Pattern */}
          <div className={`absolute inset-0 z-0 ${item.headerPattern}`}></div>
          
          {/* Portada content: Ícono, Título, tipo y descripción */}
          <div className="relative z-10 flex flex-col items-start mt-4 w-full max-w-3xl mx-auto px-1 md:px-4">
            <div className="flex items-center gap-4 mb-5 w-full">
              <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md text-white flex items-center justify-center flex-shrink-0 border border-white/20">
                <item.icon className="w-7 h-7" />
              </div>
              <div className="flex flex-col justify-center">
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-[24px] font-bold tracking-tight text-white leading-none">
                    {item.name}
                  </h1>
                  <VerifiedBadge colorClass="text-blue-400" className="w-[18px] h-[18px]" />
                </div>
                <span className="text-white/70 text-[14px] font-normal tracking-wide block">
                  {item.tipo}
                </span>
              </div>
            </div>
            
            <p className="text-white/85 text-[15px] md:text-[17px] font-light leading-relaxed">
              {item.subtitle}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* FILTRO DE PLATAFORMAS HORIZONTAL (Estático para no perder el scroll) */}
      <div 
        ref={filterContainerRef}
        className="w-full overflow-x-auto py-4 px-6 border-b border-gray-100 flex gap-3 snap-x bg-white sticky top-0 z-40 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] scroll-smooth"
      >
        {PROJECTS.map((proj, idx) => (
          <button
            key={proj.id}
            ref={(el) => (filterRefs.current[idx] = el)}
            onClick={() => handleFilterClick(idx)}
            className={`snap-start flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-full border transition-all text-[14px] font-medium ${
              activeProject === idx 
                ? 'border-blue-600 bg-blue-50 text-blue-700' 
                : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <proj.icon className="w-4 h-4" />
            {proj.name}
            <VerifiedBadge colorClass={activeProject === idx ? 'text-blue-600' : 'text-blue-500'} className="w-[14px] h-[14px]" />
          </button>
        ))}
      </div>

      {/* CONTENIDO (Cambia con animación) */}
      <div className="flex-1 bg-white relative w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={`content-${item.id}`}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-2xl mx-auto px-6 py-8 pb-24"
          >
            
            {/* DESCRIPCIÓN BIEN DETALLADA */}
            <div className="mb-10">
              <h3 className="text-[17px] font-bold text-gray-900 mb-3">Descripción de la plataforma</h3>
              <p className="text-[16px] text-gray-600 leading-relaxed font-normal">
                {item.description}
              </p>
            </div>

            {/* CUADRO DE INVERSIÓN EMPAREJADO CON TEXTOS DE AFUERA */}
            <div className="mb-12">
              <h4 className="text-[17px] font-bold text-gray-900 w-full text-left mb-3">Detalles de inversión</h4>
              <div className="w-full bg-white border border-gray-200 rounded-xl p-0 flex flex-col text-left relative z-10 shadow-sm">
                <div className="flex justify-between items-center py-3.5 px-5 border-b border-gray-100">
                  <span className="text-[15px] font-medium text-gray-500 whitespace-nowrap">Tipo:</span>
                  <span className="text-[15px] font-medium text-gray-900 truncate pl-2">{item.tipo}</span>
                </div>
                <div className="flex justify-between items-center py-3.5 px-5 border-b border-gray-100">
                  <span className="text-[15px] font-medium text-gray-500 whitespace-nowrap">Meta:</span>
                  <span className="text-[15px] font-medium text-gray-900 truncate pl-2">{item.meta} Gs</span>
                </div>
                <div className="flex justify-between items-center py-3.5 px-5 border-b border-gray-100">
                  <span className="text-[15px] font-medium text-gray-500 whitespace-nowrap">Recaudación:</span>
                  <span className="text-[15px] font-medium text-gray-900 truncate pl-2">{item.recaudo} Gs</span>
                </div>
                <div className="flex justify-between items-center py-3.5 px-5 border-b border-gray-100">
                  <span className="text-[15px] font-medium text-gray-500 whitespace-nowrap">Inicio:</span>
                  <span className="text-[15px] font-medium text-gray-900 truncate pl-2">{item.inicio}</span>
                </div>
                
                {/* Barra de progreso */}
                <div className="py-5 px-5">
                  <div className="w-full h-7 bg-gray-100 rounded-full overflow-hidden relative">
                    <div 
                      className="h-full bg-green-500 rounded-full transition-all duration-1000 ease-out flex items-center justify-center min-w-[36px]" 
                      style={{ width: `${item.progress}%` }}
                    >
                      <span className="text-[12px] font-bold text-white tracking-wide">{item.progress}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* BENEFICIOS CON CHECK */}
            <div className="mb-10">
              <h3 className="text-[17px] font-bold text-gray-900 mb-4">Beneficios como inversor</h3>
              <div className="flex flex-col border border-gray-100 rounded-xl overflow-hidden bg-white shadow-sm">
                {item.benefits.map((benefit, bIdx) => (
                  <div 
                    key={bIdx} 
                    className={`flex items-start gap-4 p-5 ${bIdx !== item.benefits.length - 1 ? 'border-b border-gray-100' : ''}`}
                  >
                    <div className="bg-green-100/60 p-1.5 rounded-full mt-0.5 flex-shrink-0">
                      <Check className="w-4 h-4 text-green-600 stroke-[3]" />
                    </div>
                    <div>
                      <h4 className="text-black font-normal text-[16px] mb-1.5 leading-snug">{benefit.title}</h4>
                      <p className="text-gray-400 text-[15px] leading-relaxed font-normal">{benefit.subtitle}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* BOTÓN INVERTIR (BLOQUEADO) */}
            <div className="w-full pt-4 border-t border-gray-100">
              <button 
                disabled 
                className="w-full flex items-center justify-center gap-3 bg-gray-100 text-gray-400 font-medium text-[16px] py-4 rounded-full cursor-not-allowed border border-gray-200"
              >
                <Lock className="w-5 h-5" />
                Invertir en este proyecto
              </button>
              <p className="text-center text-[13px] text-gray-400 mt-3 font-medium">Próximamente disponible</p>
            </div>

          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
