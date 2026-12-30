import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router';
import { Instagram, Building2, Package, CreditCard, Gamepad2, Blocks, LineChart, Car, Cloud, ShieldCheck, BookOpen, Tv, Coffee, Music, Store, Wallet, Truck, UserCircle, LifeBuoy, Globe, Clock, PenTool, Plane, Check, ChevronLeft, ChevronRight, Menu, X } from 'lucide-react';

// CDN Links for optimized loading and reduced bundle size
const founderPhoto = 'https://i.postimg.cc/QsPmFmjH/IMG-1352.jpg';
const pressPhoto = 'https://i.postimg.cc/59WfHQgC/3ad0f2ba-5835-4eb9-889a-0ad752f5b0f2.jpg';
const marketplace1 = 'https://i.postimg.cc/r8v3CTkD/B431E8B3-9EA5-44EC-8CB0-428585C19B9A.png';
const marketplace2 = 'https://i.postimg.cc/z5tJ1ZD5/4afec11d-363e-40ea-a470-d317a3ce05e9.jpg';
const marketplace3 = 'https://i.postimg.cc/FmW9Q5F4/a872a63a-69fb-40aa-beda-07e2856565c9.jpg';
const marketplace4 = 'https://i.postimg.cc/NYJgwqGs/bb95decd-30fa-463b-bd9b-98cb73979e76.jpg';
const marketplace5 = 'https://i.postimg.cc/517xMd99/B032569B-F842-4E26-8AF4-37E8E22A347A.png';
const marketplace6 = 'https://i.postimg.cc/pRmPWGyt/777F75CA-33FC-446F-9778-946159BD937F.png';
import { VerifiedBadge } from '@/app/components/VerifiedBadge';
import { FloatingContact } from '@/app/components/FloatingContact';
import heroEcommercePhoto from '@/assets/images/woz_ecommerce_hero_photo_1796305694403.jpg';
import carousel1 from '@/assets/carousel_1_hd.png';
import carousel2 from '@/assets/carousel_2_hd.png';
import todoVender from '@/assets/todo_vender.jpg';
import mejorExperiencia from '@/assets/mejor_experiencia.jpg';
import buyerPanel from '@/assets/buyer_panel.png';
import { FAQSection } from '@/app/components/FAQSection';
import { ImpactMetricsSection } from '@/app/components/ImpactMetricsSection';

// Dashboard Carousel Component

// Region detection hook
function useRegion() {
  const [region, setRegion] = useState({
    language: 'es',
    currency: 'USD',
    symbol: '$'
  });

  useEffect(() => {
    const locale = navigator.language || 'en-US';

    if (locale.startsWith('pt')) {
      setRegion({ language: 'pt', currency: 'BRL', symbol: 'R$' });
    } else if (locale.startsWith('es')) {
      setRegion({ language: 'es', currency: 'USD', symbol: '$' });
    } else {
      setRegion({ language: 'en', currency: 'USD', symbol: '$' });
    }
  }, []);

  return region;
}

// Content translations
const content = {
  en: {
    hero: {
      title: 'Own your own ecommerce',
      subtitle: 'Edit, customize your brand and have your online store for life',
      cta: 'Get it for 499 USD one-time payment'
    },
    story1: {
      title: 'What is Woz Marketplace?',
      text: 'You will have a complete marketplace with flash offers, product search, free shipping, secure guarantee, and 24/7 support. All ready for you to start selling from day one.'
    },
    story2: {
      title: 'Flexible shipping',
      text: 'You will be able to offer multiple integrated delivery options: Jahapy Xpress, Uber, Bolt, MUV. Your customers will choose how they want to receive their orders.'
    },
    story3: {
      title: 'Multiple payment methods',
      text: 'You will be able to accept payments with Woz Payments (credit/debit), Binance (crypto), cash on delivery, Giros Tigo, and Personal Pay digital wallet.'
    },
    story4: {
      title: 'Secure purchase & tracking',
      text: 'Your clients will be able to buy securely, track their order status instantly from preparation to final delivery, and much more.'
    },
    story5: {
      title: 'Buyer control panel',
      text: 'Your clients will be able to manage their accounts, verify their profiles, and access their complete purchase history, current orders, and tracking in one place.'
    },
    story6: {
      title: 'Investment ecosystem & opportunities',
      text: 'Provide your users with access to investment rounds, participation in seed projects, and the ability to integrate as associated merchants, all backed by a top-tier support system.'
    },
    adminPanel: {
      title: 'Total control from your dashboard',
      text: 'You will be able to manage all your products, orders, customers, and finances from a single place with advanced tools and real-time statistics.'
    },
    founder: {
      title: 'Before you buy, get to know me',
      name: 'Héctor González',
      description: 'Since 2015, Héctor González has been driving an ahead-of-its-time e-commerce model, developing a comprehensive ecosystem that connects Woz Marketplace, Woz Dropshipping, and Woz Payments, along with areas like Woz Designs and Woz Games. His approach has been to simplify online business creation through accessible, automated, and scalable tools, enabling entrepreneurs to operate and grow within a complete digital structure.',
      mediaTitle: 'Media appearances'
    },
    socialProof: {
      title: 'Driving from social media',
      cta: 'View Instagram'
    },
    mission: {
      text: 'My goal is to help other merchants have their own complete store, with a scalable business model ready to generate revenue.'
    },
    pricing: {
      title: 'Get started today',
      subtitle: 'What you get:',
      features: [
        'Complete marketplace',
        'Dropshipping system',
        'Integrated payment gateway',
        'Configurable logistics',
        'Editable bulk upload',
        '100% editable code'
      ],
      cta: 'Buy now'
    },
    footer: {
      instagram: 'Instagram'
    }
  },
  es: {
    hero: {
      title: 'Sé dueño de tu propio ecommerce',
      subtitle: 'Edita, personaliza tu marca y ten tu tienda online de por vida',
      cta: 'Adquiere por 499 USD pago único'
    },
    story1: {
      title: '¿Qué es Woz Marketplace?',
      text: 'Un ecosistema ecommerce multi-sistema de marca blanca que puedes usar y adaptar a tu negocio para escalar y generar más ventas de forma profesional.'
    },
    story2: {
      title: 'Envíos flexibles',
      text: 'Podrás ofrecer múltiples opciones de entrega integradas: Jahapy Xpress, Uber, Bolt, MUV. Tus clientes elegirán cómo quieren recibir sus pedidos.'
    },
    story3: {
      title: 'Múltiples métodos de pago',
      text: 'El comprador podrá pagar con los medios que prefieras. Podrás habilitar múltiples opciones de pago según tu gusto y los medios que tengas disponibles para cobrar.'
    },
    story4: {
      title: 'Compra segura y seguimiento',
      text: 'Tus clientes podrán comprar seguro, hacer seguimiento del estado de su pedido al instante desde la preparación hasta la entrega final, y mucho más.'
    },
    story5: {
      title: 'Panel de control para compradores',
      text: 'Tus clientes podrán gestionar sus cuentas, verificar sus perfiles y acceder al historial completo de sus compras, pedidos en curso y rastreos en un solo lugar.'
    },
    story6: {
      title: 'Ecosistema de inversión y oportunidades',
      text: 'Facilita a tus usuarios el acceso a rondas de inversión, participación en proyectos semilla y la posibilidad de integrarse como comercios asociados, todo respaldado por un sistema de soporte de primer nivel.'
    },
    adminPanel: {
      title: 'Control total desde tu panel',
      text: 'Podrás gestionar todos tus productos, pedidos, clientes y finanzas desde un solo lugar con herramientas avanzadas y estadísticas en tiempo real.'
    },
    founder: {
      title: 'Antes de comprar, conóceme',
      name: 'Héctor González',
      description: 'Desde 2015, Héctor González impulsa un modelo de comercio electrónico anticipado a su tiempo, desarrollando un ecosistema integral que conecta Woz Marketplace, Woz Dropshipping y Woz Payments, junto a áreas como Woz Designs y Woz Games. Su enfoque ha sido simplificar la creación de negocios online mediante herramientas accesibles, automatizadas y escalables, permitiendo a emprendedores operar y crecer dentro de una estructura digital completa.',
      mediaTitle: 'Aparición en medios'
    },
    socialProof: {
      title: 'Impulsando desde redes sociales',
      cta: 'Ver Instagram'
    },
    mission: {
      text: 'Mi objetivo es ayudar a otros comerciantes a tener su propia tienda completa, con un modelo de negocio escalable y listo para generar ingresos.'
    },
    pricing: {
      title: 'Comienza hoy',
      subtitle: 'Lo que obtienes:',
      features: [
        'Marketplace completo',
        'Sistema de dropshipping',
        'Pasarela de pagos integrada',
        'Logística configurable',
        'Carga masiva editable',
        'Código 100% editable'
      ],
      cta: 'Comprar ahora'
    },
    footer: {
      instagram: 'Instagram'
    }
  },
  pt: {
    hero: {
      title: 'Seja dono do seu próprio ecommerce',
      subtitle: 'Edite, personalize sua marca e tenha sua loja online para sempre',
      cta: 'Adquira por 499 USD pagamento único'
    },
    story1: {
      title: 'O que é Woz Marketplace?',
      text: 'Você terá um marketplace completo com ofertas relâmpago, busca de produtos, frete grátis, garantia segura e suporte 24/7. Tudo pronto para começar a vender desde o primeiro dia.'
    },
    story2: {
      title: 'Envios flexíveis',
      text: 'Você poderá oferecer múltiplas opções de entrega integradas: Jahapy Xpress, Uber, Bolt, MUV. Seus clientes escolherão como querem receber seus pedidos.'
    },
    story3: {
      title: 'Múltiplos métodos de pagamento',
      text: 'Você poderá aceitar pagamentos com Woz Payments (crédito/débito), Binance (crypto), dinheiro na entrega, Giros Tigo e carteira digital Personal Pay.'
    },
    story4: {
      title: 'Compra segura e rastreamento',
      text: 'Seus clientes poderão comprar com segurança, acompanhar o status do pedido instantaneamente, da preparação à entrega final, e muito mais.'
    },
    story5: {
      title: 'Painel de controle para compradores',
      text: 'Seus clientes poderão gerenciar suas contas, verificar seus perfis e acessar seu histórico completo de compras, pedidos em andamento e rastreamento em um só lugar.'
    },
    story6: {
      title: 'Ecossistema de investimento e oportunidades',
      text: 'Facilite aos seus usuários o acesso a rodadas de investimento, participação em projetos semente e a possibilidade de se integrarem como comércios associados, tudo respaldado por um sistema de suporte de excelência.'
    },
    adminPanel: {
      title: 'Controle total do seu painel',
      text: 'Você poderá gerenciar todos os seus produtos, pedidos, clientes e finanças de um só lugar com ferramentas avançadas e estatísticas em tempo real.'
    },
    founder: {
      title: 'Antes de comprar, me conheça',
      name: 'Héctor González',
      description: 'Desde 2015, Héctor González impulsiona um modelo de comércio eletrônico à frente de seu tempo, desenvolvendo um ecossistema integral que conecta Woz Marketplace, Woz Dropshipping e Woz Payments, junto com áreas como Woz Designs e Woz Games. Sua abordagem tem sido simplificar a criação de negócios online através de ferramentas acessíveis, automatizadas e escaláveis, permitindo que empreendedores operem e cresçam dentro de uma estrutura digital completa.',
      mediaTitle: 'Aparições na mídia'
    },
    socialProof: {
      title: 'Impulsionando das redes sociais',
      cta: 'Ver Instagram'
    },
    mission: {
      text: 'Meu objetivo é ajudar outros comerciantes a ter sua própria loja completa, com um modelo de negócios escalável e pronto para gerar receita.'
    },
    pricing: {
      title: 'Comece hoje',
      subtitle: 'O que você recebe:',
      features: [
        'Marketplace completo',
        'Sistema de dropshipping',
        'Gateway de pagamento integrado',
        'Logística configurável',
        'Upload em massa editável',
        'Código 100% editável'
      ],
      cta: 'Comprar agora'
    },
    footer: {
      instagram: 'Instagram'
    }
  }
};


const TIMELINE_PROJECTS = [
  { name: 'Woz Cars', desc: 'Transporte privado.', icon: Car, progress: 12, meta: '70.000.000', recaudo: '8.400.000', inicio: '15/12/2025', tipo: 'Desarrollo de app', link: 'https://jahapy.figma.site' },
  { name: 'Woz Cloud Service', desc: 'Servidores de alta disponibilidad.', icon: Cloud, progress: 5, meta: '500.000.000', recaudo: '25.000.000', inicio: '20/12/2025', tipo: 'Infraestructura cloud' },
  { name: 'Woz Security', desc: 'Protección de datos y ciberseguridad.', icon: ShieldCheck, progress: 0, meta: '100.000.000', recaudo: '0', inicio: '28/12/2025', tipo: 'Ciberseguridad' },
  { name: 'Woz Ebooks', desc: 'Libros digitales y cursos online.', icon: BookOpen, progress: 34, meta: '60.000.000', recaudo: '20.400.000', inicio: '05/01/2026', tipo: 'Desarrollo de app' },
  { name: 'Woz TV', desc: 'Plataforma de transmisión de contenido.', icon: Tv, progress: 7, meta: '123.500.000', recaudo: '8.645.000', inicio: '10/01/2026', tipo: 'Desarrollo de app' },
  { name: 'Woz Coffee Center', desc: 'Un espacio para conectar y crear.', icon: Coffee, progress: 0, meta: '1.200.000.000', recaudo: '0', inicio: '15/01/2026', tipo: 'Infraestructura' },
  { name: 'Woz Guitars', desc: 'Diseño de instrumentos musicales.', icon: Music, progress: 10, meta: '150.000.000', recaudo: '15.000.000', inicio: '20/01/2026', tipo: 'Instrumentos musicales' }
];


const googleReviews = [
  {
    name: "Emily Solís",
    opiniones: "2 opiniones",
    fotos: "0 fotos",
    date: "19 oct 2022",
    rating: 5,
    text: "Graciass por los envíos hasta Capiatá ❤️\nEn tiempo y forma",
    initial: "E",
    bgColor: "bg-purple-700"
  },
  {
    name: "Clara González Sanabria",
    opiniones: "7 opiniones",
    fotos: "0 fotos",
    date: "2 ago 2022",
    rating: 4,
    text: "Muy sencillo de usar y buen nivel de seguridad",
    initial: "C",
    bgColor: "bg-teal-700"
  },
  {
    name: "Ariel Bogado",
    opiniones: "1 opinión",
    fotos: "0 fotos",
    date: "2 ago 2022",
    rating: 5,
    text: "Excelente 👌",
    initial: "A",
    bgColor: "bg-pink-500"
  },
  {
    name: "Marcos Vera",
    opiniones: "3 opiniones",
    fotos: "0 fotos",
    date: "15 ene 2023",
    rating: 5,
    text: "Excelente plataforma, pude crear mi tienda rápido.",
    initial: "M",
    bgColor: "bg-blue-600"
  },
  {
    name: "Laura Giménez",
    opiniones: "5 opiniones",
    fotos: "1 foto",
    date: "10 feb 2023",
    rating: 5,
    text: "Muy buena atención, me ayudaron con todo el proceso de integración.",
    initial: "L",
    bgColor: "bg-green-600"
  },
  {
    name: "Jorge Duarte",
    opiniones: "12 opiniones",
    fotos: "2 fotos",
    date: "5 mar 2023",
    rating: 5,
    text: "Fácil y seguro, me encanta cómo se manejan los envíos automáticamente.",
    initial: "J",
    bgColor: "bg-orange-500"
  },
  {
    name: "Patricia Sosa",
    opiniones: "1 opinión",
    fotos: "0 fotos",
    date: "20 abr 2023",
    rating: 5,
    text: "La mejor decisión para mi negocio. Muy recomendado.",
    initial: "P",
    bgColor: "bg-purple-500"
  },
  {
    name: "Diego Franco",
    opiniones: "4 opiniones",
    fotos: "0 fotos",
    date: "12 may 2023",
    rating: 5,
    text: "Rápido y efectivo. Woz Marketplace lo tiene todo integrado.",
    initial: "D",
    bgColor: "bg-blue-500"
  },
  {
    name: "Camila Ríos",
    opiniones: "8 opiniones",
    fotos: "3 fotos",
    date: "2 jun 2023",
    rating: 5,
    text: "Súper recomendado, excelentes funciones para vender sin límites.",
    initial: "C",
    bgColor: "bg-teal-600"
  },
  {
    name: "Fernando Cáceres",
    opiniones: "2 opiniones",
    fotos: "0 fotos",
    date: "18 jul 2023",
    rating: 5,
    text: "Todo muy intuitivo, 10/10. Mi ecommerce ahora es profesional.",
    initial: "F",
    bgColor: "bg-gray-700"
  },
  {
    name: "Andrea Silva",
    opiniones: "6 opiniones",
    fotos: "1 foto",
    date: "5 ago 2023",
    rating: 5,
    text: "Mis ventas aumentaron muchísimo gracias a la plataforma.",
    initial: "A",
    bgColor: "bg-pink-600"
  },
  {
    name: "Rodrigo Benítez",
    opiniones: "3 opiniones",
    fotos: "0 fotos",
    date: "22 sep 2023",
    rating: 5,
    text: "Me gusta mucho la integración con los diferentes métodos de pagos.",
    initial: "R",
    bgColor: "bg-indigo-600"
  },
  {
    name: "Gabriela Ortiz",
    opiniones: "9 opiniones",
    fotos: "4 fotos",
    date: "10 oct 2023",
    rating: 5,
    text: "Excelente soporte técnico, siempre atentos a cualquier consulta.",
    initial: "G",
    bgColor: "bg-red-500"
  }
];

const GoogleReviewCard = ({ review }: { review: any }) => (
  <div className="w-[300px] md:w-[350px] flex-shrink-0 bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-3 shadow-none mx-2">
    <div className="flex items-start gap-3">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-lg font-medium ${review.bgColor}`}>
        {review.initial}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-1">
          <a href="#" className="font-semibold text-[15px] text-[#1a73e8] hover:underline leading-tight">{review.name}</a>
          <svg className="w-3.5 h-4 text-[#1a73e8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </div>
        <p className="text-[13px] text-gray-500 mt-0.5">{review.opiniones} • {review.fotos}</p>
      </div>
    </div>
    <div className="flex items-center gap-2">
      <div className="flex items-center">
        {[...Array(5)].map((_, i) => (
          <svg key={i} className={`w-4 h-4 ${i < review.rating ? 'text-[#fbbc04]' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
      <span className="text-[13px] text-gray-500">{review.date}</span>
    </div>
    <p className="text-[14px] text-gray-800 leading-snug whitespace-pre-line">{review.text}</p>
  </div>
);

function TestimonialsCarousel() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [totalDots, setTotalDots] = useState(0);

  useEffect(() => {
    const calculateDots = () => {
      if (scrollRef.current) {
        const containerWidth = scrollRef.current.clientWidth;
        const cardWidth = scrollRef.current.children[0]?.clientWidth || 0;
        if (cardWidth > 0) {
          const visibleCards = Math.floor(containerWidth / cardWidth) || 1;
          const dots = Math.max(1, googleReviews.length - visibleCards + 1);
          setTotalDots(dots);
        }
      }
    };
    calculateDots();
    window.addEventListener('resize', calculateDots);
    return () => window.removeEventListener('resize', calculateDots);
  }, []);

  const scrollToIndex = (index: number) => {
    if (scrollRef.current) {
      const cardWidth = scrollRef.current.children[0]?.clientWidth || 1;
      scrollRef.current.scrollTo({
        left: index * cardWidth,
        behavior: 'smooth'
      });
      setActiveIndex(index);
    }
  };

  useEffect(() => {
    if (totalDots <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        const next = prev + 1 >= totalDots ? 0 : prev + 1;
        scrollToIndex(next);
        return next;
      });
    }, 3000);
    return () => clearInterval(timer);
  }, [totalDots]);

  const handleScroll = () => {
    if (scrollRef.current) {
      const scrollLeft = scrollRef.current.scrollLeft;
      const cardWidth = scrollRef.current.children[0]?.clientWidth || 1;
      const index = Math.round(scrollLeft / cardWidth);
      setActiveIndex(Math.min(index, totalDots - 1));
    }
  };

  return (
    <div className="w-full flex flex-col items-center pt-4 md:pt-8 relative">
      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
      `}</style>
      
      {/* Header Google y Puntuación */}
      <div className="flex flex-col items-center mb-10 w-full max-w-4xl mx-auto px-4 sm:px-6">
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 text-center mb-3 md:mb-4 [text-wrap:balance]">
           Qué opinan nuestros clientes en
        </h2>
        <img 
          src="https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg" 
          alt="Google" 
          className="h-9 md:h-11 object-contain mb-3 md:mb-4"
        />
        <p className="text-gray-600 text-[16px] md:text-[17px] text-center font-medium mb-8 md:mb-10 max-w-xl">
          Testimonios reales de emprendedores que ya están vendiendo
        </p>

        <div className="w-full max-w-md md:max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-center md:bg-gray-50/80 md:border md:border-gray-200/80 md:rounded-2xl md:p-8">
          <div className="md:col-span-5 flex flex-col items-center justify-center md:border-r md:border-gray-200 md:pr-6">
            <div className="flex items-center justify-center gap-4 mb-2">
              <span className="font-bold text-[#1a1a24] text-[56px] md:text-[64px] leading-none tracking-tighter">4.9</span>
              <div className="flex flex-col gap-1 mt-1">
                <div className="flex text-[#fbbc04]">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="w-6 h-6 md:w-7 md:h-7" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
              </div>
            </div>
            <a href="#testimonios" className="text-[#1a73e8] font-normal text-[15px] hover:underline mb-4 md:mb-0">
              comentarios en Google
            </a>
          </div>

          {/* Review Bars */}
          <div className="md:col-span-7 flex flex-col gap-2.5 w-full">
            {[
              { stars: 5, pct: '95%' },
              { stars: 4, pct: '5%' },
              { stars: 3, pct: '0%' },
              { stars: 2, pct: '0%' },
              { stars: 1, pct: '0%' }
            ].map((bar) => (
              <div key={bar.stars} className="flex items-center gap-3 text-[14px] font-semibold text-gray-700">
                <span className="w-3 text-right">{bar.stars}</span>
                <div className="flex-1 h-4 bg-gray-100 md:bg-gray-200/70 rounded-full overflow-hidden">
                  <div className="h-full bg-[#fbbc04] rounded-full" style={{ width: bar.pct }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Carrusel Horizontal Fluido */}
      <div className="w-full max-w-6xl mx-auto relative px-0 md:px-4">
        <button
          type="button"
          onClick={() => scrollToIndex(Math.max(0, activeIndex - 1))}
          aria-label="Testimonio anterior"
          className="hidden md:flex absolute left-1 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-gray-200 shadow-md items-center justify-center text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div 
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex w-full overflow-x-auto gap-4 pb-4 pt-4 px-4 md:px-10 snap-x snap-mandatory hide-scrollbar scroll-smooth" 
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {googleReviews.map((review, idx) => (
            <div key={`r-${idx}`} className="snap-center shrink-0">
              <GoogleReviewCard review={review} />
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => scrollToIndex(Math.min(Math.max(0, totalDots - 1), activeIndex + 1))}
          aria-label="Siguiente testimonio"
          className="hidden md:flex absolute right-1 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white border border-gray-200 shadow-md items-center justify-center text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
      
      {/* Puntos Sincronizados */}
      <div className="flex justify-center items-center gap-2.5 mt-5 mb-6 w-full">
        {totalDots > 0 && [...Array(totalDots)].map((_, idx) => (
          <button
            key={idx}
            onClick={() => scrollToIndex(idx)}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              activeIndex === idx ? 'bg-[#00D100] w-8' : 'bg-gray-300 w-2.5'
            }`}
            aria-label={`Ir a la diapositiva ${idx + 1}`}
          />
        ))}
      </div>
      
      {/* Divisoria */}
      <div className="w-full h-px bg-gray-200 my-12 md:my-14 max-w-5xl mx-auto"></div>

      {/* Título de la Comunidad */}
      <div className="flex flex-col items-center mb-8 px-4 w-full">
         <div className="flex items-center gap-3 mb-2">
           <Store className="w-7 h-7 md:w-8 md:h-8 text-[#00D100]" />
           <h2 className="text-3xl md:text-4xl font-bold text-gray-900 text-center tracking-tight">
             Nuestra comunidad
           </h2>
         </div>
         <p className="text-gray-600 text-center text-base md:text-lg">Únete a cientos de emprendedores exitosos</p>
      </div>

      {/* Stores Created Counter Propio Sector */}
      <div className="flex flex-col items-center w-full px-4 mb-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row items-center justify-between gap-6 bg-white border border-gray-200 rounded-3xl px-8 md:px-10 py-8 max-w-sm md:max-w-4xl w-full mb-6 md:mb-0"
        >
          <div className="flex flex-col md:flex-row items-center gap-4 md:gap-6">
            <div className="flex -space-x-3 shrink-0">
               <img src="https://i.pravatar.cc/100?img=32" alt="User" loading="lazy" className="w-12 h-12 rounded-full border-2 border-white object-cover shadow-sm" />
               <img src="https://i.pravatar.cc/100?img=12" alt="User" loading="lazy" className="w-12 h-12 rounded-full border-2 border-white object-cover shadow-sm" />
               <img src="https://i.pravatar.cc/100?img=5" alt="User" loading="lazy" className="w-12 h-12 rounded-full border-2 border-white object-cover shadow-sm" />
               <img src="https://i.pravatar.cc/100?img=44" alt="User" loading="lazy" className="w-12 h-12 rounded-full border-2 border-white object-cover shadow-sm" />
               <div className="w-12 h-12 rounded-full border-2 border-white bg-gray-50 flex items-center justify-center text-[13px] font-bold text-gray-700 shadow-sm">+250</div>
            </div>

            <div className="flex flex-col items-center md:items-start">
              <div className="flex items-center gap-1 text-[#fbbc04] mb-1.5">
                 {[...Array(5)].map((_, i) => (
                   <svg key={i} className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                     <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                   </svg>
                 ))}
              </div>
              <p className="text-[#1a1a24] font-medium text-[17px] text-center md:text-left leading-snug">
                Únete a <span className="font-bold text-black">+271 emprendedores</span><br className="md:hidden" /> que ya crearon su tienda
              </p>
            </div>
          </div>

          <Link
            to="/login"
            className="hidden md:inline-flex items-center justify-center bg-[#00D100] text-white px-8 py-3.5 rounded-full font-medium hover:bg-[#00b300] transition-colors shrink-0 whitespace-nowrap"
          >
            Probar demo
          </Link>
        </motion.div>

        <Link
          to="/login"
          className="md:hidden bg-[#00D100] text-white px-10 py-3.5 rounded-full font-normal hover:bg-[#00b300] transition-colors max-w-sm w-full text-center"
        >
          Probar demo
        </Link>
      </div>

      {/* Divisoria Importante antes de FAQ */}
      <div className="w-full h-px bg-gray-200 mt-8 mb-4 max-w-5xl mx-auto"></div>
    </div>
  );
}

const IconInstagram = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-[22px] h-[22px] md:w-[24px] md:h-[24px]">
    <circle cx="12" cy="12" r="12" fill="url(#ig-grad)"/>
    <path d="M12 9a3 3 0 100 6 3 3 0 000-6zm0 4.93a1.93 1.93 0 110-3.86 1.93 1.93 0 010 3.86zm3.36-4.7a.71.71 0 100-1.42.71.71 0 000 1.42z" fill="white"/>
    <path fillRule="evenodd" clipRule="evenodd" d="M12 6c-1.63 0-1.83.01-2.47.04-.63.03-1.06.13-1.43.28-.39.15-.72.36-1.04.68-.32.32-.53.65-.68 1.04-.15.37-.25.8-.28 1.43-.03.64-.04.84-.04 2.47s.01 1.83.04 2.47c.03.63.13 1.06.28 1.43.15.39.36.72.68 1.04.32.32.65.53 1.04.68.37.15.8.25 1.43.28.64.03.84.04 2.47.04s1.83-.01 2.47-.04c.63-.03 1.06-.13 1.43-.28.39-.15.72-.36 1.04-.68.32-.32.53-.65.68-1.04.15-.37.25-.8.28-1.43.03-.64.04-.84.04-2.47s-.01-1.83-.04-2.47c-.03-.63-.13-1.06-.28-1.43-.15-.39-.36-.72-.68-1.04-.32-.32-.65-.53-1.04-.68-.37-.15-.8-.25-1.43-.28C13.83 6.01 13.63 6 12 6zm-2.52 1.08c.62-.03.81-.03 2.52-.03s1.9.0 2.52.03c.57.03.88.12 1.09.2.27.1.47.23.68.44.21.21.34.41.44.68.08.21.17.52.2 1.09.03.62.03.81.03 2.52s.0 1.9-.03 2.52c-.03.57-.12.88-.2 1.09-.1.27-.23.47-.44.68-.21.21-.41.34-.68.44-.21.08-.52.17-1.09.2-.62.03-.81.03-2.52.03s-1.9-.0-2.52-.03c-.57-.03-.88-.12-1.09-.2-.27-.1-.47-.23-.68-.44-.21-.21-.34-.41-.44-.68-.08-.21-.17-.52-.2-1.09-.03-.62-.03-.81-.03-2.52s.0-1.9.03-2.52c.03-.57.12-.88.2-1.09.1-.27.23-.47.44-.68.21-.21.41-.34.68-.44.21-.08.52-.17 1.09-.2z" fill="white"/>
    <defs>
      <linearGradient id="ig-grad" x1="3.3" y1="20.7" x2="20.7" y2="3.3" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FEE411"/>
        <stop offset="0.05" stopColor="#FEDB16"/>
        <stop offset="0.23" stopColor="#FEC125"/>
        <stop offset="0.48" stopColor="#FE983D"/>
        <stop offset="0.72" stopColor="#FE5F5E"/>
        <stop offset="0.87" stopColor="#E636D6"/>
        <stop offset="1" stopColor="#833AB4"/>
      </linearGradient>
    </defs>
  </svg>
);


const IconFacebookWhite = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-[22px] h-[22px] md:w-[24px] md:h-[24px]">
    <path fill="white" d="M14.82 24V15.4246H17.7011L18.1326 12.0805H14.82V9.94729C14.82 8.97914 15.0892 8.31977 16.4746 8.31977L18.2432 8.31899V5.32832C17.9372 5.28751 16.8885 5.1973 15.666 5.1973C13.1158 5.1973 11.3686 6.75338 11.3686 9.61066V12.0805H8.49023V15.4246H11.3686V24H14.82Z"/>
  </svg>
);

const IconFacebook = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-[22px] h-[22px] md:w-[24px] md:h-[24px]">
    <circle cx="12" cy="12" r="12" fill="#1877F2"/>
    <path fill="white" d="M14.82 24V15.4246H17.7011L18.1326 12.0805H14.82V9.94729C14.82 8.97914 15.0892 8.31977 16.4746 8.31977L18.2432 8.31899V5.32832C17.9372 5.28751 16.8885 5.1973 15.666 5.1973C13.1158 5.1973 11.3686 6.75338 11.3686 9.61066V12.0805H8.49023V15.4246H11.3686V24H14.82Z"/>
  </svg>
);

function InstagramCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const images = [carousel1, carousel2];
  const platforms = [
    { 
      name: 'Instagram', 
      icon: <IconInstagram />, 
      url: 'https://www.instagram.com/wozparaguay',
      bgClass: 'bg-white',
      textClass: 'text-black',
      label: 'Visítanos en Instagram'
    },
    { 
      name: 'Facebook', 
      icon: <IconFacebookWhite />, 
      url: 'https://www.facebook.com/wozparaguay',
      bgClass: 'bg-[#1877F2]',
      textClass: 'text-white',
      label: 'Visítanos en Facebook'
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 4500); // slightly slower to enjoy the slide effect
    return () => clearInterval(timer);
  }, [images.length]);

  return (
    <div className="relative w-full flex flex-col items-center drop-shadow-2xl overflow-visible">
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 24 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true, amount: 0.22 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-[320px] sm:max-w-[360px] md:max-w-[360px] lg:max-w-[420px] xl:max-w-[460px] mx-auto overflow-hidden"
      >
        <img src={images[0]} className="w-full h-auto object-contain invisible" alt="spacer" />
        <AnimatePresence mode="popLayout">
          <motion.img
            key={images[currentIndex]}
            src={images[currentIndex]}
            alt={`Woz Paraguay ${currentIndex + 1}`}
            loading="lazy"
            decoding="async"
            initial={{ opacity: 0, x: 50, filter: 'blur(4px)' }}
            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, x: -50, filter: 'blur(4px)' }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="absolute inset-0 w-full h-full object-contain pointer-events-none"
            style={{ transform: 'translateZ(0)' }}
          />
        </AnimatePresence>
      </motion.div>
      
      {/* Visítanos Button (mobile full-width bar; on desktop shown as clean buttons alongside copy) */}
      <motion.a
        href={platforms[currentIndex].url}
        target="_blank"
        rel="noopener noreferrer"
        initial={false}
        animate={{ 
          backgroundColor: platforms[currentIndex].name === 'Facebook' ? '#1877F2' : '#FFFFFF',
          color: platforms[currentIndex].name === 'Facebook' ? '#FFFFFF' : '#000000'
        }}
        transition={{ duration: 0.4 }}
        className="md:hidden w-full relative z-30 grid shadow-[0_-4px_20px_rgba(0,0,0,0.15)] m-0 overflow-hidden cursor-pointer"
        style={{ textDecoration: 'none' }}
      >
        <AnimatePresence>
          <motion.div
            key={platforms[currentIndex].name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
            className="col-start-1 row-start-1 w-full flex items-center justify-between px-6 py-4"
          >
            <span className="font-light text-[15px] tracking-tight ml-0">{platforms[currentIndex].label}</span>
            {platforms[currentIndex].icon}
          </motion.div>
        </AnimatePresence>
      </motion.a>
    </div>
  );
}

export default function Feed() {
  
  const region = useRegion();
  const t = content[region.language as keyof typeof content];
  const [showModal, setShowModal] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeTimelineIndex, setActiveTimelineIndex] = useState(0);
  const timelineRef = useRef<HTMLDivElement>(null);

  const handleTimelineScroll = () => {
    if (!timelineRef.current) return;
    const container = timelineRef.current;
    const scrollLeft = container.scrollLeft;
    const containerCenter = scrollLeft + container.clientWidth / 2;

    let closestIndex = 0;
    let closestDist = Infinity;

    Array.from(container.children).forEach((child) => {
       if (!child.classList.contains('timeline-item')) return;
       const childElement = child as HTMLElement;
       const childCenter = childElement.offsetLeft + childElement.clientWidth / 2;
       const dist = Math.abs(childCenter - containerCenter);
       if (dist < closestDist) {
          closestDist = dist;
          closestIndex = parseInt(childElement.getAttribute('data-index') || '0', 10);
       }
    });
    setActiveTimelineIndex(closestIndex);
  };


  return (
    <div id="top" className="min-h-screen bg-white overflow-x-clip m-0 p-0">
      {/* Top Navigation Bar — Collision-Free across Mobile, Tablet & Desktop */}
      <header className="sticky top-0 z-40 w-full bg-white border-b border-gray-100">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 h-16 lg:h-[72px] flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-1.5 shrink-0 whitespace-nowrap">
            <span className="text-[19px] sm:text-[21px] lg:text-[23px] font-semibold tracking-tight leading-none text-[#00C923]">
              Woz marketplace
            </span>
            <VerifiedBadge colorClass="text-[#2563EB]" className="w-[17px] h-[17px] lg:w-[19px] lg:h-[19px] shrink-0" />
          </a>

          <nav className="hidden lg:flex items-center gap-6 xl:gap-9 text-[14px] xl:text-[15px] font-medium text-[#1F2937]">
            <a href="#founder" className="hover:text-[#080B14] transition-colors whitespace-nowrap shrink-0">Ecosistema</a>
            <a href="#features" className="hover:text-[#080B14] transition-colors whitespace-nowrap shrink-0">Funcionalidades</a>
            <a href="#testimonios" className="hover:text-[#080B14] transition-colors whitespace-nowrap shrink-0">Testimonios</a>
            <a href="#faq" className="hover:text-[#080B14] transition-colors whitespace-nowrap shrink-0">Preguntas</a>
            <a href="#pricing" className="hover:text-[#080B14] transition-colors whitespace-nowrap shrink-0">Precios</a>
            <Link to="/store" className="hover:text-[#080B14] transition-colors whitespace-nowrap shrink-0">Tienda</Link>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/login"
              className="inline-flex items-center justify-center bg-[#00C923] hover:bg-[#00b01e] text-white text-[13.5px] lg:text-[14.5px] font-semibold px-4 sm:px-5 lg:px-6 py-2 lg:py-2.5 rounded-full transition-colors shrink-0 whitespace-nowrap"
            >
              Probar demo
            </Link>
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={mobileNavOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileNavOpen}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-gray-200 text-[#080B14] hover:border-gray-300 transition-colors cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Clean Dropdown Nav for Mobile & Tablet (< 1024px) */}
        {mobileNavOpen && (
          <div className="lg:hidden bg-white border-t border-gray-100 px-4 sm:px-6 py-3">
            <nav className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[14px] font-medium text-[#1F2937]">
              {[
                { href: '#founder', label: 'Ecosistema' },
                { href: '#features', label: 'Funcionalidades' },
                { href: '#testimonios', label: 'Testimonios' },
                { href: '#faq', label: 'Preguntas' },
                { href: '#pricing', label: 'Precios' },
                { href: '/store', label: 'Tienda' },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileNavOpen(false)}
                  className="px-3 py-2 rounded-lg hover:bg-gray-50 hover:text-[#080B14] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
        )}
      </header>

      {/* Hero Section — Two-Column Split with Seamless Fades across Mobile, Tablet & Desktop */}
      <section className="relative w-full bg-white m-0 p-0 overflow-hidden">
        {/* Desktop & Wide Tablet Right-Column Commercial Photography with Seamless Multi-Edge White Fades */}
        <div className="hidden lg:block absolute inset-y-0 right-0 w-[55%] xl:w-[54%] bg-white pointer-events-none select-none overflow-hidden">
          <img
            src={heroEcommercePhoto}
            alt="Emprendedora preparando envíos de ecommerce con cajas de cartón, estanterías de inventario y repartidor"
            decoding="async"
            className="w-full h-full object-cover object-[66%_25%] xl:object-[72%_center] block"
          />
          {/* Smooth left white fade */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-56 xl:w-64"
            style={{
              background: 'linear-gradient(to right, #FFFFFF 0%, rgba(255,255,255,0.95) 36%, rgba(255,255,255,0.52) 68%, rgba(255,255,255,0) 100%)',
            }}
          />
          {/* Gentle top edge feather */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-16 xl:h-20"
            style={{
              background: 'linear-gradient(to bottom, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0) 100%)',
            }}
          />
          {/* Soft bottom feather */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-40 xl:h-44"
            style={{
              background: 'linear-gradient(to top, #FFFFFF 0%, rgba(255,255,255,0.72) 42%, rgba(255,255,255,0) 100%)',
            }}
          />
        </div>

        {/* Main Content Container */}
        <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 pb-10 md:pt-11 md:pb-11 lg:pt-18 lg:pb-14 lg:min-h-[600px] flex flex-col justify-between">
          {/* Left Column (52% width on desktop, full width on mobile/tablet so image never clips) */}
          <div className="w-full lg:w-[52%] text-left">
            <p className="text-[13.5px] sm:text-[14.5px] font-semibold text-[#2563EB] tracking-[-0.01em] mb-4">
              Woz Paraguay Holding · Plataforma white-label
            </p>

            <h1 className="text-[36px] sm:text-[46px] md:text-[48px] lg:text-[62px] font-extrabold text-[#080B14] leading-[1.03] tracking-[-0.03em] [text-wrap:balance] max-w-[600px]">
              Sé dueño de tu propio ecommerce
            </h1>

            <p className="mt-5 text-[15.5px] sm:text-[17px] lg:text-[18px] text-[#374151] leading-[1.55] max-w-[535px]">
              Edita, personaliza tu marca y ten tu tienda online de por vida. Personaliza tu marca, gestiona productos masivos, delivery y métodos de pago desde un solo lugar.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                to="/login"
                className="inline-flex items-center justify-center bg-[#00C923] hover:bg-[#00b01e] text-white font-semibold py-3.5 px-7 rounded-full text-[15px] transition-colors whitespace-nowrap shrink-0"
              >
                Probar demo
              </Link>
              <a
                href="#pricing"
                className="inline-flex items-center justify-center bg-white border border-gray-300 hover:border-gray-400 text-[#080B14] font-semibold py-3.5 px-7 rounded-full text-[15px] transition-colors whitespace-nowrap shrink-0"
              >
                Ver precio
              </a>
            </div>
          </div>

          {/* Mobile & Tablet Portrait Full-Bleed Commercial Photograph with Seamless All-Edge White Fades (No Cropping!) */}
          <div className="lg:hidden relative mt-4 -mx-4 sm:-mx-6 w-[calc(100%+2rem)] sm:w-[calc(100%+3rem)] h-[280px] sm:h-[360px] md:h-[400px] overflow-hidden select-none pointer-events-none">
            <img
              src={heroEcommercePhoto}
              alt="Emprendedora preparando envíos de ecommerce con cajas de cartón, estanterías de inventario y repartidor"
              decoding="async"
              className="w-full h-full object-cover object-[68%_22%] sm:object-[64%_22%] md:object-[60%_20%] block"
            />
            {/* Top seamless white fade */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-20 sm:h-24"
              style={{
                background: 'linear-gradient(to bottom, #FFFFFF 0%, rgba(255,255,255,0.78) 38%, rgba(255,255,255,0) 100%)',
              }}
            />
            {/* Bottom seamless white fade */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-24 sm:h-28"
              style={{
                background: 'linear-gradient(to top, #FFFFFF 0%, rgba(255,255,255,0.85) 38%, rgba(255,255,255,0) 100%)',
              }}
            />
            {/* Side subtle white fades on tablet */}
            <div
              aria-hidden="true"
              className="hidden sm:block absolute inset-y-0 left-0 w-24 md:w-32"
              style={{
                background: 'linear-gradient(to right, #FFFFFF 0%, rgba(255,255,255,0) 100%)',
              }}
            />
            <div
              aria-hidden="true"
              className="hidden md:block absolute inset-y-0 right-0 w-20"
              style={{
                background: 'linear-gradient(to left, #FFFFFF 0%, rgba(255,255,255,0) 100%)',
              }}
            />
          </div>

          {/* Bottom 3 Features Strip */}
          <div className="w-full lg:w-[60%] mt-2 lg:mt-14 pt-6 border-t border-gray-200/80 grid grid-cols-1 sm:grid-cols-3 gap-5 md:gap-6 text-left">
            <div className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-[#00C923] stroke-[2.5] mt-0.5 shrink-0" />
              <div>
                <p className="text-[14px] lg:text-[14.5px] font-bold text-[#080B14] leading-snug">
                  Código 100% editable
                </p>
                <p className="text-[12.5px] lg:text-[13px] text-[#4B5563] mt-1 leading-snug">
                  Adapta marca, dominio, colores y catálogo a tu negocio.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-[#00C923] stroke-[2.5] mt-0.5 shrink-0" />
              <div>
                <p className="text-[14px] lg:text-[14.5px] font-bold text-[#080B14] leading-snug">
                  Pagos y envíos integrados
                </p>
                <p className="text-[12.5px] lg:text-[13px] text-[#4B5563] mt-1 leading-snug">
                  Woz Payments, transferencias, Bolt, Uber, MUV y más.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Check className="w-4 h-4 text-[#00C923] stroke-[2.5] mt-0.5 shrink-0" />
              <div>
                <p className="text-[14px] lg:text-[14.5px] font-bold text-[#080B14] leading-snug tabular-nums">
                  499 USD pago único
                </p>
                <p className="text-[12.5px] lg:text-[13px] text-[#4B5563] mt-1 leading-snug">
                  Tienda personalizada completa con todo incluido de por vida.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Metrics & Data Graphics Section */}
      <ImpactMetricsSection />

      {/* About the Founder */}
      <section id="founder" className="bg-white pt-6 md:pt-14 pb-16 relative overflow-hidden border-t border-gray-100 md:border-t" style={{ fontFamily: "'Roboto', sans-serif" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700;800;900&display=swap');
        `}</style>

        {/* Subtle geometric grid background */}
        <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.15] bg-[radial-gradient(#9ca3af_2px,transparent_2px)] [background-size:24px_24px]" style={{}}></div>

        {/* Header Structure */}
        <div className="max-w-5xl lg:max-w-6xl mx-auto px-6 lg:px-10 mb-8 relative z-10">
          <div className="max-w-3xl mx-auto flex flex-col items-start md:items-center text-left md:text-center">
            {/* Título principal */}
            <h2 className="text-[38px] md:text-[46px] lg:text-[52px] font-extrabold text-[#050B14] leading-[1.08] tracking-tight mt-2">
              Woz Paraguay{' '}
              <span className="inline-flex items-center whitespace-nowrap align-baseline">
                holding
                <VerifiedBadge
                  colorClass="text-blue-600"
                  className="w-[30px] h-[30px] md:w-[36px] md:h-[36px] ml-1.5 shrink-0 translate-y-[2px]"
                />
              </span>
            </h2>

            {/* Subtítulo debajo del título */}
            <h3 className="text-[21px] md:text-[26px] font-bold text-[#050B14] tracking-tight mt-5 mb-3">
              Nuestro camino, nuestro impacto.
            </h3>
            <p className="text-gray-500 text-[14.5px] md:text-[16px] leading-relaxed max-w-2xl">
              Desde nuestros primeros pasos, hemos construido un ecosistema digital enfocado en ofrecer soluciones tecnológicas integrales. Cada hito representa nuestra evolución para conectar mercados, automatizar procesos y escalar negocios hacia el futuro.
            </p>

            {/* Creado por Héctor González */}
            <div className="w-full mt-7 flex justify-start md:justify-center items-center gap-1.5 text-[#050B14] font-medium text-[15px]">
              Creado por Héctor González
              <svg className="w-[16px] h-[16px] text-blue-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                <path d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"/>
              </svg>
            </div>
          </div>
          
          {/* Diseño Separador */}
          <div className="w-full flex justify-center items-center mt-10 md:mt-12 mb-8 md:mb-10">
             <div className="w-[100px] md:w-[200px] h-[1px] bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
             <div className="w-[6px] h-[6px] rotate-45 border border-gray-300 mx-2"></div>
             <div className="w-[100px] md:w-[200px] h-[1px] bg-gradient-to-r from-transparent via-gray-300 to-transparent"></div>
          </div>
          
          {/* Título de inicio para el timeline */}
          <div className="w-full mb-6 flex flex-col items-center text-center">
             <h3 className="text-[22px] md:text-[28px] font-bold text-[#050B14] tracking-tight">Evolución de nuestro ecosistema</h3>
             <div className="w-12 h-[3px] bg-blue-500 mt-3 rounded-full"></div>
          </div>
        </div>

        {/* Dynamic Timeline Structure */}
        <div className="max-w-4xl mx-auto px-1 sm:px-6 relative z-10">
          
          {/* Centered Top Item: Woz Paraguay Holding */}
          <div className="flex flex-col items-center w-full justify-center text-center pb-0 pt-4 bg-transparent z-10 relative">
             <div className="w-8 h-8 md:w-10 md:h-10 rounded-full border-[2px] border-blue-500 flex items-center justify-center shrink-0 bg-white z-10 shadow-sm relative mb-3">
                <Building2 className="w-[14px] h-[14px] md:w-[18px] md:h-[18px] text-blue-600" strokeWidth={1.5} />
             </div>
             
             <div className="flex items-center gap-1.5 justify-center mb-2 z-10 bg-white/80 backdrop-blur-sm px-2 sm:px-3 py-1 rounded-lg">
                <h3 className="flex items-center gap-1.5 text-[14px] sm:text-[16px] md:text-[20px] font-bold text-[#050B14] tracking-tight whitespace-nowrap">
                  Woz Paraguay Holding
                  <svg className="w-[14px] h-[14px] md:w-[18px] md:h-[18px] text-blue-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"/>
                  </svg>
                </h3>
             </div>
             
             <p className="text-[#6B7280] text-[12px] sm:text-[13px] md:text-[14.5px] leading-relaxed max-w-[280px] font-normal text-center mb-4 z-10">
               Nuestra primera empresa y pilar fundamental del ecosistema.
             </p>
             
             <div className="flex flex-col items-center justify-center gap-2 z-10">
               <a href="https://www.instagram.com/wozparaguay" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">
                  <Instagram className="w-[16px] h-[16px] md:w-[20px] md:h-[20px]" />
               </a>
               <span className="text-blue-600 font-medium text-[13px] md:text-[14px]">Inicio</span>
             </div>
             
             <div className="w-[2px] h-[30px] bg-blue-400 mt-4 z-0" />
          </div>

          <div className="relative py-0">
            {/* Main vertical line */}
            <div className="absolute left-1/2 top-0 bottom-0 w-[2px] bg-blue-400 -translate-x-1/2 z-0" />
            
            <div className="space-y-12 sm:space-y-16 relative z-10 pb-12 pt-6">
              
              {/* Right Item: Woz Marketplace */}
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: 0.05 }}
                className="relative flex w-full items-start"
              >
                <div className="absolute left-1/2 top-[36px] sm:top-[40px] md:top-[46px] w-[10px] h-[10px] md:w-[12px] md:h-[12px] rounded-full bg-blue-500 z-10 -translate-x-1/2 shadow-[0_0_0_4px_rgba(59,130,246,0.2)]"></div>
                
                <div className="w-1/2"></div>
                <div className="w-1/2 flex justify-start pl-[16px] sm:pl-[24px] md:pl-[40px] relative">
                   <div className="flex flex-col w-full">
                      <div className="relative flex items-center gap-1.5 md:gap-3 pb-2 md:pb-3 border-b-[2px] border-blue-400 w-full z-10">
                         <div className="absolute bottom-[-2px] right-full w-[16px] sm:w-[24px] md:w-[40px] h-[2px] bg-blue-400 z-0" />
                         <div className="w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full border-[2px] border-blue-500 flex items-center justify-center shrink-0 bg-white">
                            <Store className="w-[12px] h-[12px] sm:w-[14px] sm:h-[14px] md:w-[18px] md:h-[18px] text-blue-600" strokeWidth={1.5} />
                         </div>
                         <h3 className="flex items-center gap-1 md:gap-1.5 text-[11.5px] min-[375px]:text-[12px] sm:text-[14px] md:text-[18px] font-bold text-[#050B14] tracking-tight whitespace-nowrap leading-tight">
                            Woz Marketplace
                            <svg className="w-[12px] h-[12px] md:w-[16px] md:h-[16px] text-blue-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                               <path d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"/>
                            </svg>
                         </h3>
                      </div>
                      <div className="pt-3 flex flex-col items-start text-left z-10 gap-1.5 pr-1 sm:pr-2">
                         <a href="https://www.instagram.com/wozmarketplace" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">
                            <Instagram className="w-[16px] h-[16px] md:w-[20px] md:h-[20px]" />
                         </a>
                         <span className="text-blue-600 font-semibold text-[12px] md:text-[15px]">2015</span>
                         <p className="text-[#6B7280] text-[11px] sm:text-[13px] md:text-[14.5px] leading-relaxed font-normal mt-0.5 w-full">
                           Plataforma de comercio electrónico pionera para conectar negocios y clientes.
                         </p>
                      </div>
                   </div>
                </div>
              </motion.div>

              {/* Left Item: Woz Dropshipping */}
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: 0.05 }}
                className="relative flex w-full items-start"
              >
                <div className="absolute left-1/2 top-[36px] sm:top-[40px] md:top-[46px] w-[10px] h-[10px] md:w-[12px] md:h-[12px] rounded-full bg-blue-500 z-10 -translate-x-1/2 shadow-[0_0_0_4px_rgba(59,130,246,0.2)]"></div>
                
                <div className="w-1/2 flex justify-end pr-[16px] sm:pr-[24px] md:pr-[40px] relative">
                   <div className="flex flex-col w-full items-end">
                      <div className="relative flex items-center justify-start gap-1.5 md:gap-3 pb-2 md:pb-3 border-b-[2px] border-blue-400 w-full z-10 flex-row">
                         <div className="absolute bottom-[-2px] left-full w-[16px] sm:w-[24px] md:w-[40px] h-[2px] bg-blue-400 z-0" />
                         <div className="w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full border-[2px] border-blue-500 flex items-center justify-center shrink-0 bg-white">
                            <Package className="w-[12px] h-[12px] sm:w-[14px] sm:h-[14px] md:w-[18px] md:h-[18px] text-blue-600" strokeWidth={1.5} />
                         </div>
                         <h3 className="flex items-center gap-1 md:gap-1.5 text-[11.5px] min-[375px]:text-[12px] sm:text-[14px] md:text-[18px] font-bold text-[#050B14] tracking-tight whitespace-nowrap leading-tight">
                            Woz Dropshipping
                            <svg className="w-[12px] h-[12px] md:w-[16px] md:h-[16px] text-blue-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                               <path d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"/>
                            </svg>
                         </h3>
                      </div>
                      <div className="pt-3 flex flex-col items-start text-left z-10 gap-1.5 w-full pl-1 sm:pl-2">
                         <a href="https://www.instagram.com/wozdropshipping" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">
                            <Instagram className="w-[16px] h-[16px] md:w-[20px] md:h-[20px]" />
                         </a>
                         <span className="text-blue-600 font-semibold text-[12px] md:text-[15px]">2017</span>
                         <p className="text-[#6B7280] text-[11px] sm:text-[13px] md:text-[14.5px] leading-relaxed font-normal mt-0.5 w-full">
                           Sistema innovador de ventas automatizadas sin necesidad de inventario propio.
                         </p>
                      </div>
                   </div>
                </div>
                <div className="w-1/2"></div>
              </motion.div>

              {/* Right Item: Woz Payments */}
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: 0.05 }}
                className="relative flex w-full items-start"
              >
                <div className="absolute left-1/2 top-[36px] sm:top-[40px] md:top-[46px] w-[10px] h-[10px] md:w-[12px] md:h-[12px] rounded-full bg-blue-500 z-10 -translate-x-1/2 shadow-[0_0_0_4px_rgba(59,130,246,0.2)]"></div>
                <div className="w-1/2"></div>
                <div className="w-1/2 flex justify-start pl-[16px] sm:pl-[24px] md:pl-[40px] relative">
                   <div className="flex flex-col w-full">
                      <div className="relative flex items-center gap-1.5 md:gap-3 pb-2 md:pb-3 border-b-[2px] border-blue-400 w-full z-10">
                         <div className="absolute bottom-[-2px] right-full w-[16px] sm:w-[24px] md:w-[40px] h-[2px] bg-blue-400 z-0" />
                         <div className="w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full border-[2px] border-blue-500 flex items-center justify-center shrink-0 bg-white">
                            <CreditCard className="w-[12px] h-[12px] sm:w-[14px] sm:h-[14px] md:w-[18px] md:h-[18px] text-blue-600" strokeWidth={1.5} />
                         </div>
                         <h3 className="flex items-center gap-1 md:gap-1.5 text-[11.5px] min-[375px]:text-[12px] sm:text-[14px] md:text-[18px] font-bold text-[#050B14] tracking-tight whitespace-nowrap leading-tight">
                            Woz Payments
                            <svg className="w-[12px] h-[12px] md:w-[16px] md:h-[16px] text-blue-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                               <path d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"/>
                            </svg>
                         </h3>
                      </div>
                      <div className="pt-3 flex flex-col items-start text-left z-10 gap-1.5 pr-1 sm:pr-2">
                         <a href="https://wozpyament.ai.studio" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">
                            <Globe className="w-[16px] h-[16px] md:w-[20px] md:h-[20px]" />
                         </a>
                         <span className="text-blue-600 font-semibold text-[12px] md:text-[15px]">2022</span>
                         <p className="text-[#6B7280] text-[11px] sm:text-[13px] md:text-[14.5px] leading-relaxed font-normal mt-0.5 w-full">
                           Nuestra propia pasarela de pagos segura y eficiente para todas las transacciones.
                         </p>
                      </div>
                   </div>
                </div>
              </motion.div>
              
              {/* Left Item: Woz Designs */}
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: 0.05 }}
                className="relative flex w-full items-start"
              >
                <div className="absolute left-1/2 top-[36px] sm:top-[40px] md:top-[46px] w-[10px] h-[10px] md:w-[12px] md:h-[12px] rounded-full bg-blue-500 z-10 -translate-x-1/2 shadow-[0_0_0_4px_rgba(59,130,246,0.2)]"></div>
                
                <div className="w-1/2 flex justify-end pr-[16px] sm:pr-[24px] md:pr-[40px] relative">
                   <div className="flex flex-col w-full items-end">
                      <div className="relative flex items-center justify-start gap-1.5 md:gap-3 pb-2 md:pb-3 border-b-[2px] border-blue-400 w-full z-10 flex-row">
                         <div className="absolute bottom-[-2px] left-full w-[16px] sm:w-[24px] md:w-[40px] h-[2px] bg-blue-400 z-0" />
                         <div className="w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full border-[2px] border-blue-500 flex items-center justify-center shrink-0 bg-white">
                            <PenTool className="w-[12px] h-[12px] sm:w-[14px] sm:h-[14px] md:w-[18px] md:h-[18px] text-blue-600" strokeWidth={1.5} />
                         </div>
                         <h3 className="flex items-center gap-1 md:gap-1.5 text-[11.5px] min-[375px]:text-[12px] sm:text-[14px] md:text-[18px] font-bold text-[#050B14] tracking-tight whitespace-nowrap leading-tight">
                            Woz Designs
                            <svg className="w-[12px] h-[12px] md:w-[16px] md:h-[16px] text-blue-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                               <path d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"/>
                            </svg>
                         </h3>
                      </div>
                      <div className="pt-3 flex flex-col items-start text-left z-10 gap-1.5 w-full pl-1 sm:pl-2">
                         <a href="https://www.instagram.com/wozdesignspy" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">
                            <Instagram className="w-[16px] h-[16px] md:w-[20px] md:h-[20px]" />
                         </a>
                         <span className="text-blue-600 font-semibold text-[12px] md:text-[15px]">2023</span>
                         <p className="text-[#6B7280] text-[11px] sm:text-[13px] md:text-[14.5px] leading-relaxed font-normal mt-0.5 w-full">
                           Agencia creativa dedicada al branding e identidades visuales memorables.
                         </p>
                      </div>
                   </div>
                </div>
                <div className="w-1/2"></div>
              </motion.div>

              {/* Right Item: Woz Games */}
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: 0.05 }}
                className="relative flex w-full items-start"
              >
                <div className="absolute left-1/2 top-[36px] sm:top-[40px] md:top-[46px] w-[10px] h-[10px] md:w-[12px] md:h-[12px] rounded-full bg-blue-500 z-10 -translate-x-1/2 shadow-[0_0_0_4px_rgba(59,130,246,0.2)]"></div>
                <div className="w-1/2"></div>
                <div className="w-1/2 flex justify-start pl-[16px] sm:pl-[24px] md:pl-[40px] relative">
                   <div className="flex flex-col w-full">
                      <div className="relative flex items-center gap-1.5 md:gap-3 pb-2 md:pb-3 border-b-[2px] border-blue-400 w-full z-10">
                         <div className="absolute bottom-[-2px] right-full w-[16px] sm:w-[24px] md:w-[40px] h-[2px] bg-blue-400 z-0" />
                         <div className="w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full border-[2px] border-blue-500 flex items-center justify-center shrink-0 bg-white">
                            <Gamepad2 className="w-[12px] h-[12px] sm:w-[14px] sm:h-[14px] md:w-[18px] md:h-[18px] text-blue-600" strokeWidth={1.5} />
                         </div>
                         <h3 className="flex items-center gap-1 md:gap-1.5 text-[11.5px] min-[375px]:text-[12px] sm:text-[14px] md:text-[18px] font-bold text-[#050B14] tracking-tight whitespace-nowrap leading-tight">
                            Woz Games
                            <svg className="w-[12px] h-[12px] md:w-[16px] md:h-[16px] text-blue-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                               <path d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"/>
                            </svg>
                         </h3>
                      </div>
                      <div className="pt-3 flex flex-col items-start text-left z-10 gap-1.5 pr-1 sm:pr-2">
                         <a href="https://wozgames.figma.site" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors">
                            <Globe className="w-[16px] h-[16px] md:w-[20px] md:h-[20px]" />
                         </a>
                         <span className="text-blue-600 font-semibold text-[12px] md:text-[15px]">2025</span>
                         <p className="text-[#6B7280] text-[11px] sm:text-[13px] md:text-[14.5px] leading-relaxed font-normal mt-0.5 w-full">
                           Incursión estratégica en el mundo del entretenimiento y los videojuegos.
                         </p>
                      </div>
                   </div>
                </div>
              </motion.div>

              {/* Left Item: Woz en uno solo */}
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: 0.05 }}
                className="relative flex w-full items-start"
              >
                <div className="absolute left-1/2 top-[36px] sm:top-[40px] md:top-[46px] w-[10px] h-[10px] md:w-[12px] md:h-[12px] rounded-full bg-blue-500 z-10 -translate-x-1/2 shadow-[0_0_0_4px_rgba(59,130,246,0.2)]"></div>
                
                <div className="w-1/2 flex justify-end pr-[16px] sm:pr-[24px] md:pr-[40px] relative">
                   <div className="flex flex-col w-full items-end">
                      <div className="relative flex items-center justify-start gap-1.5 md:gap-3 pb-2 md:pb-3 border-b-[2px] border-blue-400 w-full z-10 flex-row">
                         <div className="absolute bottom-[-2px] left-full w-[16px] sm:w-[24px] md:w-[40px] h-[2px] bg-blue-400 z-0" />
                         <div className="w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full border-[2px] border-blue-500 flex items-center justify-center shrink-0 bg-white">
                            <Blocks className="w-[12px] h-[12px] sm:w-[14px] sm:h-[14px] md:w-[18px] md:h-[18px] text-blue-600" strokeWidth={1.5} />
                         </div>
                         <h3 className="flex items-center gap-1 md:gap-1.5 text-[11.5px] min-[375px]:text-[12px] sm:text-[14px] md:text-[18px] font-bold text-[#050B14] tracking-tight whitespace-nowrap leading-tight">
                            Woz en uno solo
                            <svg className="w-[12px] h-[12px] md:w-[16px] md:h-[16px] text-blue-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                               <path d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"/>
                            </svg>
                         </h3>
                      </div>
                      <div className="pt-3 flex flex-col items-start text-left z-10 gap-1.5 w-full pl-1 sm:pl-2">
                         <span className="text-blue-600 font-semibold text-[12px] md:text-[15px]">2026</span>
                         <p className="text-[#6B7280] text-[11px] sm:text-[13px] md:text-[14.5px] leading-relaxed font-normal mt-0.5 w-full">
                           El núcleo Woz Payments unificado con el comercio electrónico de Woz Marketplace, Woz Dropshipping, Woz Games y todas las demás plataformas.
                         </p>
                      </div>
                   </div>
                </div>
                <div className="w-1/2"></div>
              </motion.div>

              {/* Right Item: Woz Acciones */}
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: 0.05 }}
                className="relative flex w-full items-start"
              >
                <div className="absolute left-1/2 top-[36px] sm:top-[40px] md:top-[46px] w-[10px] h-[10px] md:w-[12px] md:h-[12px] rounded-full bg-blue-500 z-10 -translate-x-1/2 shadow-[0_0_0_4px_rgba(59,130,246,0.2)]"></div>
                <div className="w-1/2"></div>
                <div className="w-1/2 flex justify-start pl-[16px] sm:pl-[24px] md:pl-[40px] relative">
                   <div className="flex flex-col w-full">
                      <div className="relative flex items-center gap-1.5 md:gap-3 pb-2 md:pb-3 border-b-[2px] border-blue-400 w-full z-10">
                         <div className="absolute bottom-[-2px] right-full w-[16px] sm:w-[24px] md:w-[40px] h-[2px] bg-blue-400 z-0" />
                         <div className="w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full border-[2px] border-blue-500 flex items-center justify-center shrink-0 bg-white">
                            <LineChart className="w-[12px] h-[12px] sm:w-[14px] sm:h-[14px] md:w-[18px] md:h-[18px] text-blue-600" strokeWidth={1.5} />
                         </div>
                         <h3 className="flex items-center gap-1 md:gap-1.5 text-[11.5px] min-[375px]:text-[12px] sm:text-[14px] md:text-[18px] font-bold text-[#050B14] tracking-tight whitespace-nowrap leading-tight">
                            Woz Acciones
                            <svg className="w-[12px] h-[12px] md:w-[16px] md:h-[16px] text-blue-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                               <path d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"/>
                            </svg>
                         </h3>
                      </div>
                      <div className="pt-3 flex flex-col items-start text-left z-10 gap-1.5 pr-1 sm:pr-2">
                         <span className="text-blue-600 font-semibold text-[12px] md:text-[15px]">Futuro</span>
                         <p className="text-[#6B7280] text-[11px] sm:text-[13px] md:text-[14.5px] leading-relaxed font-normal mt-0.5 w-full">
                           Plataforma diseñada para la compra, venta y gestión de acciones.
                         </p>
                      </div>
                   </div>
                </div>
              </motion.div>
              
              {/* The Timeline End Marker has been moved outside to stop the line */}

            </div>
          </div>
          
          {/* Timeline End Marker */}
          <div className="flex flex-col items-center justify-center pb-6 w-full relative z-20 -mt-[14px] md:-mt-[16px]">
             <div className="bg-white rounded-full p-2 border-[2px] border-blue-400 mb-3 flex items-center justify-center w-10 h-10 md:w-12 md:h-12 shadow-sm relative z-10">
               <motion.div 
                 animate={{ y: [0, -4, 0] }} 
                 transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                 className="text-blue-500"
               >
                  <Plane className="w-5 h-5 md:w-6 md:h-6 -rotate-45" strokeWidth={2.5} />
               </motion.div>
             </div>
             <p className="text-[12px] md:text-[14px] text-gray-500 font-medium bg-white px-4 py-1.5 rounded-full shadow-sm border border-gray-100 z-10 relative">
               Seguimos creando cosas...
             </p>
          </div>
        </div>
      </section>
      {/* Seccion Futuros proyectos */}
      <section className="bg-white relative overflow-hidden py-10" style={{ fontFamily: "'Roboto', sans-serif" }}>
         {/* Fondo diferente para esta sección */}
         <div className="absolute inset-0 bg-gradient-to-b from-white to-gray-50/50 z-0"></div>
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.03)_0,transparent_100%)] z-0"></div>

        {/* Separador */}
        <div className="w-full flex justify-center items-center mt-8 mb-16 relative z-10">
           <div className="w-[100px] md:w-[250px] h-[1px] bg-gradient-to-r from-transparent via-blue-300 to-transparent"></div>
           <div className="w-[8px] h-[8px] rotate-45 border-2 border-blue-400 mx-3"></div>
           <div className="w-[100px] md:w-[250px] h-[1px] bg-gradient-to-r from-transparent via-blue-300 to-transparent"></div>
        </div>

        {/* Título de Futuros proyectos */}
        <div className="w-full mb-12 flex flex-col items-center text-center relative z-10 px-6">
           <h3 className="text-[22px] md:text-[26px] font-bold text-[#050B14] tracking-tight">Nuestros futuros proyectos</h3>
           <div className="w-12 h-[3px] bg-blue-500 mt-3 rounded-full mb-4"></div>
           <p className="text-gray-500 text-[14px] md:text-[15px] max-w-2xl leading-relaxed mt-2">
             Nuestra visión no se detiene aquí. Nos encontramos desarrollando nuevas plataformas y servicios diseñados para llevar la innovación a cada aspecto de tu vida y negocio, ampliando las fronteras de nuestro ecosistema.
           </p>
        </div>

        {/* Mobile Horizontal Timeline (preserved) */}
        <div className="md:hidden relative w-full overflow-x-auto pb-8 z-10" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          <style>{`
             .horizontal-timeline::-webkit-scrollbar { display: none; }
          `}</style>
          
          <div 
            ref={timelineRef}
            onScroll={handleTimelineScroll}
            className="horizontal-timeline flex w-full overflow-x-auto snap-x snap-mandatory items-stretch relative gap-6 pl-[calc(50%-160px)] pr-[calc(50%-160px)]"
          >
            {/* Continuous horizontal line */}
            <div className="absolute top-[20px] left-0 right-0 h-[2px] bg-blue-400 z-0 w-[3000px]"></div>
            
            {TIMELINE_PROJECTS.map((item, index) => (
              <div 
                key={index} 
                data-index={index}
                className="relative flex flex-col items-center w-[320px] h-full shrink-0 text-center z-10 px-2 group timeline-item snap-center"
              >
                {/* Timeline Node - Punto sobre la línea */}
                <div className={`absolute top-[20px] w-[10px] h-[10px] rounded-full z-10 -translate-y-1/2 transition-colors ${activeTimelineIndex === index ? 'bg-blue-600' : 'bg-gray-400'}`}></div>
                
                {/* Icon Container */}
                <div className={`w-10 h-10 mt-[40px] rounded-full border-[2px] flex items-center justify-center bg-white z-10 relative transition-all ${activeTimelineIndex === index ? 'border-blue-600 scale-110' : 'border-gray-400'}`}>
                  <item.icon className={`w-[18px] h-[18px] transition-colors ${activeTimelineIndex === index ? 'text-blue-600' : 'text-gray-500'}`} strokeWidth={1.5} />
                </div>
                
                {/* Branch line connecting main horizontal line to icon */}
                <div className={`absolute top-[20px] w-[2px] h-[20px] z-0 transition-colors ${activeTimelineIndex === index ? 'bg-blue-600' : 'bg-gray-400'}`}></div>

                {/* Texts Wrapper */}
                <div className="flex flex-col items-center w-full h-full flex-1 mt-5">
                  <div className="flex items-center gap-1.5 justify-center w-full px-1">
                    <h3 className="text-[18px] font-semibold text-[#050B14] tracking-tight whitespace-nowrap">{item.name}</h3>
                    <svg className="w-[16px] h-[16px] text-blue-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                       <path d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"/>
                    </svg>
                  </div>
                  
                  <div className="flex flex-col items-center justify-center min-h-[64px] px-1 mt-1 mb-2">
                    <p className="text-gray-600 text-[14px] leading-relaxed font-normal mb-1">
                      {item.desc}
                    </p>
                    {item.link ? (
                      <a 
                        href={item.link} 
                        className="inline-flex flex-col items-center justify-center text-blue-600 hover:text-blue-700 transition-colors py-1"
                        aria-label={`Visitar web de ${item.name}`}
                      >
                        <Globe className="w-5 h-5 mb-1" />
                        <span className="text-[13px] font-medium mt-0.5">Visitar</span>
                      </a>
                    ) : (
                      <div className="inline-flex flex-col items-center justify-center text-gray-400 py-1" aria-label="Próximamente">
                        <Clock className="w-5 h-5 mb-1" />
                        <span className="text-[13px] font-medium mt-0.5">Próximamente</span>
                      </div>
                    )}
                  </div>
                  {/* Divisoria ligera */}
                  <div className="w-8 h-[2px] bg-gray-200 rounded-full mb-4"></div>

                  {/* Cuadro blanco de borde gris, NO sombras */}
                  <h4 className="text-[14px] font-bold text-[#050B14] w-full text-left mb-2 px-1 tracking-tight">Detalles de inversión</h4>
                  <div className="w-full bg-white border border-gray-200 rounded-xl p-0 flex flex-col text-left mb-6 relative z-10">
                    <div className="flex justify-between items-center py-2.5 px-5 border-b border-gray-100">
                      <span className="text-[13px] font-medium text-gray-500 whitespace-nowrap">Tipo:</span>
                      <span className="text-[13px] font-medium text-gray-900 truncate pl-2">{item.tipo}</span>
                    </div>
                    <div className="flex justify-between items-center py-2.5 px-5 border-b border-gray-100">
                      <span className="text-[13px] font-medium text-gray-500 whitespace-nowrap">Meta:</span>
                      <span className="text-[13px] font-medium text-gray-900 truncate pl-2">{item.meta} Gs</span>
                    </div>
                    <div className="flex justify-between items-center py-2.5 px-5 border-b border-gray-100">
                      <span className="text-[13px] font-medium text-gray-500 whitespace-nowrap">Recaudación:</span>
                      <span className="text-[13px] font-medium text-gray-900 truncate pl-2">{item.recaudo} Gs</span>
                    </div>
                    <div className="flex justify-between items-center py-2.5 px-5 border-b border-gray-100">
                      <span className="text-[13px] font-medium text-gray-500 whitespace-nowrap">Inicio:</span>
                      <span className="text-[13px] font-medium text-gray-900 truncate pl-2">{item.inicio}</span>
                    </div>
                    
                    {/* Barra de progreso */}
                    <div className="py-4 px-5">
                      <div className="w-full h-6 bg-gray-100 rounded-full overflow-hidden relative">
                        <div 
                          className="h-full bg-green-500 rounded-full transition-all duration-1000 ease-out flex items-center justify-center min-w-[36px]" 
                          style={{ width: `${item.progress}%` }}
                        >
                          <span className="text-[11px] font-bold text-white tracking-wide">{item.progress}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Timeline Dots */}
          <div className="flex items-center justify-center gap-2 mt-4 z-20 relative">
            {TIMELINE_PROJECTS.map((_, i) => (
              <button 
                key={i} 
                onClick={() => {
                  if(timelineRef.current) {
                     const itemWidth = 320;
                     const gap = 24;
                     const targetScroll = i * (itemWidth + gap);
                     timelineRef.current.scrollTo({ left: targetScroll, behavior: 'smooth' });
                  }
                }}
                className={`h-2 rounded-full transition-all duration-300 ${activeTimelineIndex === i ? 'w-6 bg-blue-600' : 'w-2 bg-gray-300'}`}
                aria-label={`Go to project ${i + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Desktop / Notebook Structured Project Grid */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-6xl mx-auto px-6 lg:px-10 pb-8 relative z-10">
          {TIMELINE_PROJECTS.map((item, index) => {
            const isSelected = activeTimelineIndex === index;
            return (
              <div
                key={index}
                onClick={() => setActiveTimelineIndex(index)}
                className={`cursor-pointer bg-white rounded-2xl p-5 border transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'border-blue-600 ring-2 ring-blue-100 shadow-sm'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center shrink-0 ${isSelected ? 'border-blue-600 bg-blue-50/50' : 'border-gray-200 bg-gray-50'}`}>
                        <item.icon className={`w-5 h-5 ${isSelected ? 'text-blue-600' : 'text-gray-600'}`} strokeWidth={1.5} />
                      </div>
                      <div className="flex items-center gap-1.5 min-w-0">
                        <h3 className="text-[16px] font-bold text-[#050B14] truncate">{item.name}</h3>
                        <svg className="w-[15px] h-[15px] text-blue-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"/>
                        </svg>
                      </div>
                    </div>

                    {item.link ? (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-[12px] font-semibold text-blue-600 hover:underline shrink-0"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>Visitar</span>
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[12px] font-medium text-gray-400 shrink-0">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Próximamente</span>
                      </span>
                    )}
                  </div>

                  <p className="text-gray-600 text-[13.5px] leading-relaxed mb-4">
                    {item.desc}
                  </p>
                </div>

                <div className="bg-gray-50/70 border border-gray-100 rounded-xl overflow-hidden text-[12.5px]">
                  <div className="flex justify-between items-center py-2 px-3.5 border-b border-gray-100">
                    <span className="text-gray-500">Tipo:</span>
                    <span className="font-medium text-gray-900 truncate pl-2">{item.tipo}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 px-3.5 border-b border-gray-100">
                    <span className="text-gray-500">Meta:</span>
                    <span className="font-medium text-gray-900">{item.meta} Gs</span>
                  </div>
                  <div className="flex justify-between items-center py-2 px-3.5 border-b border-gray-100">
                    <span className="text-gray-500">Recaudación:</span>
                    <span className="font-medium text-gray-900">{item.recaudo} Gs</span>
                  </div>
                  <div className="flex justify-between items-center py-2 px-3.5 border-b border-gray-100">
                    <span className="text-gray-500">Inicio:</span>
                    <span className="font-medium text-gray-900">{item.inicio}</span>
                  </div>
                  <div className="py-2.5 px-3.5">
                    <div className="w-full h-5 bg-gray-200/70 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500 rounded-full flex items-center justify-center min-w-[34px]"
                        style={{ width: `${item.progress}%` }}
                      >
                        <span className="text-[11px] font-bold text-white">{item.progress}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA Button */}
        <div className="w-full flex flex-col items-center justify-center pb-8 pt-4 z-10 relative px-6 text-center">
          <button 
            onClick={() => setShowModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 w-full max-w-[340px] md:max-w-[380px] rounded-full shadow-md transition-transform hover:scale-105 text-[17px] md:text-[18px]"
          >
            {TIMELINE_PROJECTS[activeTimelineIndex] ? `Invertí en ${TIMELINE_PROJECTS[activeTimelineIndex].name}` : 'Invertí en Woz Paraguay'}
          </button>
          
          <div className="mt-2 text-center">
            <span className="text-gray-500 text-[14.5px] font-normal inline-block leading-relaxed">
              Conviértete en colaborador de los nuevos proyectos de Woz Paraguay Holding
              <svg className="w-[16px] h-[16px] text-blue-600 inline-block align-text-bottom ml-1.5 mb-[3px]" viewBox="0 0 24 24" fill="currentColor">
                 <path d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"/>
              </svg>
            </span>
          </div>
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" style={{ margin: 0 }}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full relative z-[60]"
            >
              <button 
                onClick={() => setShowModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-5">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-[#050B14] mb-3">¡Próximamente!</h3>
                <p className="text-gray-600 leading-relaxed text-[15px]">
                  Próximamente te avisaremos cómo puedes aportar en estos proyectos.
                </p>
                <button 
                  onClick={() => setShowModal(false)}
                  className="mt-8 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-6 rounded-full transition-colors w-full"
                >
                  Entendido
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </section>

      {/* Founder Vision & Mission — Clean Executive Editorial Presentation */}
      <section id="mission" className="relative w-full bg-white border-t border-gray-100 py-14 sm:py-16 lg:py-20 overflow-hidden">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 lg:gap-16 items-center">
            {/* Crisp, Unblurred Executive Portrait — Properly Proportioned & Cleanly Presented */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="md:col-span-5 flex flex-col items-center md:items-start"
            >
              <div className="w-full max-w-[300px] sm:max-w-[330px] lg:max-w-[360px] aspect-[4/4.6] rounded-2xl overflow-hidden bg-[#0F172A]">
                <img
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  src={founderPhoto}
                  alt="Héctor González — Fundador & CEO de Woz Paraguay Holding"
                  className="w-full h-full object-cover object-[center_14%] brightness-[1.04] contrast-[1.03] block"
                />
              </div>

              <div className="w-full max-w-[300px] sm:max-w-[330px] lg:max-w-[360px] mt-4 pt-3.5 border-t border-gray-100 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5">
                    <p className="text-[15.5px] font-bold text-[#080B14] leading-tight">
                      Héctor González
                    </p>
                    <VerifiedBadge colorClass="text-[#2563EB]" className="w-4 h-4 shrink-0" />
                  </div>
                  <p className="text-[12.5px] text-gray-500 mt-0.5">
                    Fundador &amp; CEO · Woz Paraguay Holding
                  </p>
                </div>
                <span className="text-[11.5px] font-semibold text-[#00A81D] tabular-nums shrink-0">
                  Desde 2015
                </span>
              </div>
            </motion.div>

            {/* Executive Editorial Copy & Trajectory */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="md:col-span-7 text-left"
            >
              <p className="text-[13px] font-semibold text-[#2563EB] tracking-[-0.01em]">
                Visión del fundador · Woz Paraguay Holding
              </p>

              <blockquote className="mt-4 text-[24px] sm:text-[28px] lg:text-[34px] font-extrabold text-[#080B14] leading-[1.18] tracking-[-0.025em] [text-wrap:balance]">
                “{t.mission.text}”
              </blockquote>

              <p className="mt-5 text-[15px] lg:text-[16px] text-[#4B5563] leading-[1.75] max-w-[600px]">
                {t.founder.description}
              </p>

              {/* Clean Architectural Founder Credentials Strip */}
              <div className="mt-8 pt-6 border-t border-gray-200/80 grid grid-cols-3 gap-4 sm:gap-6 max-w-[540px]">
                <div>
                  <p className="text-[22px] sm:text-[26px] font-extrabold text-[#080B14] leading-none tabular-nums">
                    +10 años
                  </p>
                  <p className="text-[12px] sm:text-[12.5px] text-gray-500 mt-1.5 leading-snug">
                    Construyendo comercio digital
                  </p>
                </div>
                <div>
                  <p className="text-[22px] sm:text-[26px] font-extrabold text-[#00C923] leading-none tabular-nums">
                    5+
                  </p>
                  <p className="text-[12px] sm:text-[12.5px] text-gray-500 mt-1.5 leading-snug">
                    Unidades del ecosistema Woz
                  </p>
                </div>
                <div>
                  <p className="text-[22px] sm:text-[26px] font-extrabold text-[#2563EB] leading-none tabular-nums">
                    +30
                  </p>
                  <p className="text-[12px] sm:text-[12.5px] text-gray-500 mt-1.5 leading-snug">
                    Países con operaciones
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Social Proof / Personal Brand */}
      <section className="relative pt-12 md:py-16 lg:py-20 pb-0 bg-gradient-to-b from-[#030213] to-[#0A1128]">
        <div className="max-w-6xl mx-auto px-6 lg:px-10 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.8 }}
              className="md:col-span-7 text-center md:text-left"
            >
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white mb-5 leading-tight [text-wrap:balance]"
              >
                Descubre <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#f58e00] to-yellow-400">Woz Paraguay Holding</span>
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-base md:text-lg text-gray-300 mb-8 md:mb-8 max-w-2xl mx-auto md:mx-0 leading-relaxed font-normal"
              >
                Somos un holding tecnológico enfocado en revolucionar el comercio electrónico. Explora nuestro ecosistema integral de servicios, medios digitales, plataformas de pago y soluciones logísticas diseñadas para llevar tu negocio al siguiente nivel.
              </motion.p>

              {/* Desktop Social Action Buttons */}
              <div className="hidden md:flex flex-wrap items-center gap-4">
                <a
                  href="https://www.instagram.com/wozparaguay"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 bg-white hover:bg-gray-100 text-gray-900 font-semibold text-sm px-5 py-3 rounded-full transition-colors shadow-sm"
                >
                  <IconInstagram />
                  <span>Visítanos en Instagram</span>
                </a>
                <a
                  href="https://www.facebook.com/wozparaguay"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 bg-[#1877F2] hover:bg-[#1565d8] text-white font-semibold text-sm px-5 py-3 rounded-full transition-colors shadow-sm"
                >
                  <IconFacebookWhite />
                  <span>Visítanos en Facebook</span>
                </a>
              </div>
            </motion.div>

            {/* Desktop Phone Showcase */}
            <div className="hidden md:flex md:col-span-5 justify-center">
              <InstagramCarousel />
            </div>
          </div>
        </div>
        
        {/* Mobile Instagram Preview - FULL WIDTH (preserved) */}
        <div className="md:hidden w-full relative z-20 mt-2">
          <InstagramCarousel />
        </div>
      </section>

      {/* Media Coverage Section */}
      <section className="relative py-14 md:py-16 lg:py-20 bg-[#f58e00] overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center"
          >
            <div className="md:col-span-6">
              <p className="text-white/85 font-bold mb-2 text-sm tracking-wider">La Nación • Emprendedores</p>
              <h3 className="text-3xl lg:text-4xl font-bold text-white mb-4 leading-tight [text-wrap:balance]">
                En 5 años <span className="text-[#0A1128]">consolidó el comercio electrónico</span> en Paraguay
              </h3>
              <p className="text-orange-50 text-base lg:text-lg mb-6 leading-relaxed">
                Renunció a todo para construir Woz Paraguay, un holding tecnológico que revolucionó el ecommerce durante la pandemia
              </p>

              <motion.a
                href="https://www.lanacion.com.py/negocios/2021/01/12/emprendedores-ln-renuncio-a-todo-y-en-5-anos-consolido-woz-paraguay-sitio-de-comercio-digital/"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="hidden md:inline-flex items-center space-x-2 bg-white text-gray-900 px-6 py-3 rounded-full text-base font-semibold shadow-md hover:shadow-lg transition-all"
              >
                <span>Ver nota completa</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </motion.a>
            </div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.15 }}
              className="md:col-span-6 flex flex-col items-start md:items-center"
            >
              <img loading="lazy" decoding="async" referrerPolicy="no-referrer"
                src={pressPhoto}
                alt="La Nación - Héctor González Feature"
                className="w-full md:max-w-[440px] lg:max-w-[480px] md:max-h-[430px] h-auto object-cover mb-6 md:mb-0 rounded-2xl lg:rounded-3xl shadow-2xl"
              />

              <motion.a
                href="https://www.lanacion.com.py/negocios/2021/01/12/emprendedores-ln-renuncio-a-todo-y-en-5-anos-consolido-woz-paraguay-sitio-de-comercio-digital/"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="md:hidden inline-flex items-center space-x-2 bg-white text-gray-900 px-6 py-3 rounded-full text-base font-semibold shadow-md hover:shadow-lg transition-all"
              >
                <span>Ver nota completa</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </motion.a>
            </motion.div>
          </motion.div>
        </div>
      </section>

      
      {/* Category Header: Sellers */}
      <div id="features" className="w-full flex justify-center items-center py-3 bg-white opacity-80">
        <div className="w-16 md:w-32 h-[1px] bg-gradient-to-r from-transparent to-[#25D366]"></div>
        <div className="mx-4 text-[#25D366]">
          <svg className="w-4 h-4 md:w-5 md:h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2L15 9h8l-6 5 2 9-7-5-7 5 2-9-6-5h8z" />
          </svg>
        </div>
        <div className="w-16 md:w-32 h-[1px] bg-gradient-to-l from-transparent to-[#25D366]"></div>
      </div>

      <section className="pt-8 pb-8 md:py-16 lg:py-20 bg-white w-full px-6 lg:px-10 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-5 md:pt-2"
          >
            <h2 className="text-3xl md:text-4xl lg:text-[42px] font-black text-gray-900 tracking-tight leading-[1.1] text-left [text-wrap:balance]">
              Todo lo que necesitas<br/>para vender gratis de por vida.
            </h2>
            <p className="mt-4 text-[15px] md:text-[17px] text-gray-500 max-w-lg text-left font-normal mb-2 md:mb-0 leading-relaxed">
              Control total sobre tus ventas, envíos automatizados y pagos seguros.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 28 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-7 flex justify-center md:justify-end"
          >
            <img
              src={todoVender}
              alt="Todo lo que necesitas para vender"
              className="w-full md:max-w-[560px] lg:max-w-[660px] xl:max-w-[700px] h-auto object-contain rounded-2xl"
              loading="lazy"
              decoding="async"
            />
          </motion.div>
        </div>
      </section>

      {/* Scroll Story Section 1 */}
      <section className="relative py-10 md:py-16 lg:py-20 overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 lg:gap-16 items-start">
            {/* Text Content */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="md:col-span-6 md:pt-3 space-y-4"
            >
              <h2 className="text-xl md:text-2xl lg:text-[30px] font-bold text-gray-900 flex items-center gap-3 leading-snug">
                <Store className="w-6 h-6 text-blue-600 flex-shrink-0" />
                {region.language === 'es' ? (
                  <span className="flex items-center gap-1.5 flex-wrap">
                    ¿Qué es <span className="inline-flex items-center gap-1.5 text-[#00D100] font-medium tracking-tight leading-none">Woz marketplace<VerifiedBadge colorClass="text-blue-500" className="w-5 h-5 shrink-0" /></span>?
                  </span>
                ) : (
                  t.story1.title
                )}
              </h2>

              <p className="text-[15px] md:text-[16.5px] text-gray-500 leading-relaxed">
                {t.story1.text}
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0">
                    <svg className="w-5 h-5 text-[#25D366]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                  <div>
                    <p className="text-sm md:text-[15.5px] font-bold text-gray-900">100% personalizable a tu marca</p>
                    <p className="text-[14px] md:text-[15px] text-gray-500 mt-0.5 leading-relaxed">Cambia logo, colores, dominio y categorías para lanzar tu propia tienda online con identidad profesional.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0">
                    <svg className="w-5 h-5 text-[#25D366]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                  <div>
                    <p className="text-sm md:text-[15.5px] font-bold text-gray-900">Catálogo inteligente y buscador rápido</p>
                    <p className="text-[14px] md:text-[15px] text-gray-500 mt-0.5 leading-relaxed">Organiza productos por categorías, precios y tiendas verificadas para que tus clientes encuentren todo en segundos.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0">
                    <svg className="w-5 h-5 text-[#25D366]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                  <div>
                    <p className="text-sm md:text-[15.5px] font-bold text-gray-900">Listo para vender desde el primer día</p>
                    <p className="text-[14px] md:text-[15px] text-gray-500 mt-0.5 leading-relaxed">Incluye carrito de compras, checkout completo, notificaciones y soporte integrado sin desarrollos desde cero.</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Mockup with Zoom-In Entrance */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 28 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="md:col-span-6 flex justify-center"
            >
              <img
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                src={marketplace1}
                alt="Woz Marketplace Features"
                className="w-full h-auto md:max-w-[460px] lg:max-w-[540px] xl:max-w-[580px] md:max-h-[640px] lg:max-h-[700px] object-contain mx-auto md:rounded-2xl"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Scroll Story Section 2 - Automated Shipping */}
      <div className="w-full flex justify-center items-center py-2 md:py-3 bg-white opacity-80">
        <div className="w-16 md:w-32 h-[1px] bg-gradient-to-r from-transparent to-[#25D366]"></div>
        <div className="mx-4 text-[#25D366]">
          <svg className="w-4 h-4 md:w-5 md:h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2L15 9h8l-6 5 2 9-7-5-7 5 2-9-6-5h8z" />
          </svg>
        </div>
        <div className="w-16 md:w-32 h-[1px] bg-gradient-to-l from-transparent to-[#25D366]"></div>
      </div>

      <section className="relative py-10 md:py-16 lg:py-20 overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 lg:gap-16 items-start">
            {/* Text Content (right on desktop for rhythm, first on mobile) */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="md:col-span-6 md:order-2 md:pt-3 space-y-4"
            >
              <h2 className="text-xl md:text-2xl lg:text-[30px] font-bold text-gray-900 flex items-center gap-3 leading-snug">
                <Truck className="w-6 h-6 text-blue-600 flex-shrink-0" />
                {t.story2.title}
              </h2>

              <p className="text-[15px] md:text-[16.5px] text-gray-500 leading-relaxed">
                Ahora serías un generador de empleos con tu tienda de Woz Marketplace. Podrás usar las mejores plataformas de delivery de tu zona:
              </p>
              
              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0">
                    <svg className="w-5 h-5 text-[#25D366]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                  <div>
                    <p className="text-sm md:text-[15.5px] font-bold text-gray-900">Aplicaciones como Bolt, Uber, MUV</p>
                    <p className="text-[14px] md:text-[15px] text-gray-500 mt-0.5 leading-relaxed">Tus clientes eligen cómo recibir. Por ejemplo: si escogen Bolt, podrás hacer el envío directamente usando la aplicación y acordando quién paga el envío o si lo incluyes en la venta.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0">
                    <svg className="w-5 h-5 text-[#25D366]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                  <div>
                    <p className="text-sm md:text-[15.5px] font-bold text-gray-900">Envíos propios de tu comercio</p>
                    <p className="text-[14px] md:text-[15px] text-gray-500 mt-0.5 leading-relaxed">Si tienes sistema propio de repartidores, podrás fijar la tarifa que se verá luego en el checkout, y todo esto podrá ser seguido en tiempo real.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0">
                    <svg className="w-5 h-5 text-[#25D366]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                  <div>
                    <p className="text-sm md:text-[15.5px] font-bold text-gray-900">Cálculo y confirmación en el checkout</p>
                    <p className="text-[14px] md:text-[15px] text-gray-500 mt-0.5 leading-relaxed">Muestra costos claros según la zona de entrega y permite coordinar el despacho paso a paso con el comprador.</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Mockup (left on desktop) with Zoom-In Entrance */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 28 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="md:col-span-6 md:order-1 flex justify-center"
            >
              <img
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                src={marketplace2}
                alt="Automated Shipping"
                className="w-full h-auto md:max-w-[460px] lg:max-w-[540px] xl:max-w-[580px] md:max-h-[640px] lg:max-h-[700px] object-contain mx-auto md:rounded-2xl"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Category Header: Buyers */}
      <div className="w-full flex justify-center items-center py-2 md:py-3 bg-white opacity-80">
        <div className="w-16 md:w-32 h-[1px] bg-gradient-to-r from-transparent to-[#25D366]"></div>
        <div className="mx-4 text-[#25D366]">
          <svg className="w-4 h-4 md:w-5 md:h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2L15 9h8l-6 5 2 9-7-5-7 5 2-9-6-5h8z" />
          </svg>
        </div>
        <div className="w-16 md:w-32 h-[1px] bg-gradient-to-l from-transparent to-[#25D366]"></div>
      </div>

      <section className="pt-8 pb-8 md:py-16 lg:py-20 bg-white w-full px-6 lg:px-10 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-5 md:pt-2"
          >
            <h2 className="text-3xl md:text-4xl lg:text-[42px] font-black text-gray-900 tracking-tight leading-[1.1] text-left [text-wrap:balance]">
              La mejor experiencia<br/>para los compradores
            </h2>
            <p className="mt-4 text-[15px] md:text-[17px] text-gray-500 max-w-lg text-left font-normal mb-2 md:mb-0 leading-relaxed">
              Compra de forma segura, rastrea tus pedidos en tiempo real y gestiona todas tus interacciones.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 28 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-7 flex justify-center md:justify-end"
          >
            <img
              src={mejorExperiencia}
              alt="La mejor experiencia para los compradores"
              className="w-full md:max-w-[560px] lg:max-w-[660px] xl:max-w-[700px] h-auto object-contain rounded-2xl"
              loading="lazy"
              decoding="async"
            />
          </motion.div>
        </div>
      </section>

      {/* Scroll Story Section 5 - Buyer control panel (Computer & Tablet Mockup) */}
      <section className="relative py-10 md:py-16 lg:py-20 overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 lg:gap-16 items-start">
            {/* Text Content */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="md:col-span-5 md:pt-3 space-y-4"
            >
              <h2 className="text-xl md:text-2xl lg:text-[30px] font-bold text-gray-900 flex items-center gap-3 leading-snug">
                <UserCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                {t.story5.title}
              </h2>

              <p className="text-[15px] md:text-[16.5px] text-gray-500 leading-relaxed">
                {t.story5.text}
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0">
                    <svg className="w-5 h-5 text-[#25D366]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                  <div>
                    <p className="text-sm md:text-[15.5px] font-bold text-gray-900">Verificación de identidad y seguridad</p>
                    <p className="text-[14px] md:text-[15px] text-gray-500 mt-0.5 leading-relaxed">Los compradores validan su perfil con documentos y administran contraseñas desde una interfaz clara.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0">
                    <svg className="w-5 h-5 text-[#25D366]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                  <div>
                    <p className="text-sm md:text-[15.5px] font-bold text-gray-900">Historial completo y pedidos activos</p>
                    <p className="text-[14px] md:text-[15px] text-gray-500 mt-0.5 leading-relaxed">Acceso inmediato a compras anteriores, comprobantes digitales y entregas en curso en un solo lugar.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0">
                    <svg className="w-5 h-5 text-[#25D366]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                  <div>
                    <p className="text-sm md:text-[15.5px] font-bold text-gray-900">Gestión de direcciones y preferencias</p>
                    <p className="text-[14px] md:text-[15px] text-gray-500 mt-0.5 leading-relaxed">Guarda ubicaciones frecuentes y datos personales para repetir compras en cuestión de segundos.</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Large Computer Mockup with Zoom-In Entrance */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 28 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="md:col-span-7 flex justify-center md:justify-end"
            >
              <img
                loading="lazy"
                decoding="async"
                src={buyerPanel}
                alt="Buyer control panel"
                className="w-full md:max-w-[620px] lg:max-w-[720px] xl:max-w-[780px] h-auto object-contain mx-auto md:rounded-2xl"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Scroll Story Section 3 - Payment Methods */}
      <div className="w-full flex justify-center items-center py-2 md:py-3 bg-white opacity-80">
        <div className="w-16 md:w-32 h-[1px] bg-gradient-to-r from-transparent to-[#25D366]"></div>
        <div className="mx-4 text-[#25D366]">
          <svg className="w-4 h-4 md:w-5 md:h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2L15 9h8l-6 5 2 9-7-5-7 5 2-9-6-5h8z" />
          </svg>
        </div>
        <div className="w-16 md:w-32 h-[1px] bg-gradient-to-l from-transparent to-[#25D366]"></div>
      </div>

      <section className="relative py-10 md:py-16 lg:py-20 overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 lg:gap-16 items-start">
            {/* Text Content (right on desktop) */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="md:col-span-6 md:order-2 md:pt-3 space-y-4"
            >
              <h2 className="text-xl md:text-2xl lg:text-[30px] font-bold text-gray-900 flex items-center gap-3 leading-snug">
                <Wallet className="w-6 h-6 text-blue-600 flex-shrink-0" />
                {t.story3.title}
              </h2>

              <p className="text-[15px] md:text-[16.5px] text-gray-500 leading-relaxed">
                {t.story3.text}
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0">
                    <svg className="w-5 h-5 text-[#25D366]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                  <div>
                    <p className="text-sm md:text-[15.5px] font-bold text-gray-900">Tarjetas, transferencias y billeteras locales</p>
                    <p className="text-[14px] md:text-[15px] text-gray-500 mt-0.5 leading-relaxed">Recibe pagos con Woz Payments, transferencias bancarias (SIPAP), Giros Tigo y Personal Pay sin fricción.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0">
                    <svg className="w-5 h-5 text-[#25D366]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                  <div>
                    <p className="text-sm md:text-[15.5px] font-bold text-gray-900">Cobros internacionales y criptomonedas</p>
                    <p className="text-[14px] md:text-[15px] text-gray-500 mt-0.5 leading-relaxed">Habilita PIX para compradores de Brasil y Binance Pay para operaciones globales desde cualquier país.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0">
                    <svg className="w-5 h-5 text-[#25D366]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                  <div>
                    <p className="text-sm md:text-[15.5px] font-bold text-gray-900">Pago contra entrega configurable</p>
                    <p className="text-[14px] md:text-[15px] text-gray-500 mt-0.5 leading-relaxed">Permite cobrar en efectivo al entregar el pedido y activa o desactiva medios según tu operativa diaria.</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Mockup (left on desktop) with Zoom-In Entrance */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 28 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="md:col-span-6 md:order-1 flex justify-center"
            >
              <img
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                src={marketplace3}
                alt="Payment Methods"
                className="w-full h-auto md:max-w-[460px] lg:max-w-[540px] xl:max-w-[580px] md:max-h-[640px] lg:max-h-[700px] object-contain mx-auto md:rounded-2xl"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Scroll Story Section 4 - Successful Payments */}
      <div className="w-full flex justify-center items-center py-2 md:py-3 bg-white opacity-80">
        <div className="w-16 md:w-32 h-[1px] bg-gradient-to-r from-transparent to-[#25D366]"></div>
        <div className="mx-4 text-[#25D366]">
          <svg className="w-4 h-4 md:w-5 md:h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2L15 9h8l-6 5 2 9-7-5-7 5 2-9-6-5h8z" />
          </svg>
        </div>
        <div className="w-16 md:w-32 h-[1px] bg-gradient-to-l from-transparent to-[#25D366]"></div>
      </div>

      <section className="relative py-10 md:py-16 lg:py-20 overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 lg:gap-16 items-start">
            {/* Text Content */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="md:col-span-6 md:pt-3 space-y-4"
            >
              <h2 className="text-xl md:text-2xl lg:text-[30px] font-bold text-gray-900 flex items-center gap-3 leading-snug">
                <ShieldCheck className="w-6 h-6 text-green-500 flex-shrink-0" />
                {t.story4.title}
              </h2>

              <p className="text-[15px] md:text-[16.5px] text-gray-500 leading-relaxed">
                {t.story4.text}
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0">
                    <svg className="w-5 h-5 text-[#25D366]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                  <div>
                    <p className="text-sm md:text-[15.5px] font-bold text-gray-900">Estados actualizados en tiempo real</p>
                    <p className="text-[14px] md:text-[15px] text-gray-500 mt-0.5 leading-relaxed">Informa al cliente en cada etapa, desde la confirmación del pago hasta el despacho y la entrega final.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0">
                    <svg className="w-5 h-5 text-[#25D366]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                  <div>
                    <p className="text-sm md:text-[15.5px] font-bold text-gray-900">Comprobantes y respaldo por pedido</p>
                    <p className="text-[14px] md:text-[15px] text-gray-500 mt-0.5 leading-relaxed">Cada operación genera un registro claro que reduce reclamos y fortalece la confianza en tu tienda.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0">
                    <svg className="w-5 h-5 text-[#25D366]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                  <div>
                    <p className="text-sm md:text-[15.5px] font-bold text-gray-900">Comunicación directa con el comercio</p>
                    <p className="text-[14px] md:text-[15px] text-gray-500 mt-0.5 leading-relaxed">Conecta con canales de soporte y mensajería para resolver dudas del comprador al instante.</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Mockup with Zoom-In Entrance */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 28 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="md:col-span-6 flex justify-center"
            >
              <img
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                src={marketplace4}
                alt="Real-time Tracking"
                className="w-full h-auto md:max-w-[460px] lg:max-w-[540px] xl:max-w-[580px] md:max-h-[640px] lg:max-h-[700px] object-contain mx-auto md:rounded-2xl"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Scroll Story Section 6 - Opportunities & Support */}
      <div className="w-full flex justify-center items-center py-2 md:py-3 bg-white opacity-80">
        <div className="w-16 md:w-32 h-[1px] bg-gradient-to-r from-transparent to-[#25D366]"></div>
        <div className="mx-4 text-[#25D366]">
          <svg className="w-4 h-4 md:w-5 md:h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2L15 9h8l-6 5 2 9-7-5-7 5 2-9-6-5h8z" />
          </svg>
        </div>
        <div className="w-16 md:w-32 h-[1px] bg-gradient-to-l from-transparent to-[#25D366]"></div>
      </div>

      <section className="relative py-10 md:py-16 lg:py-20 overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 lg:gap-16 items-start">
            {/* Text Content (right on desktop) */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="md:col-span-6 md:order-2 md:pt-3 space-y-4"
            >
              <h2 className="text-xl md:text-2xl lg:text-[30px] font-bold text-gray-900 flex items-center gap-3 leading-snug">
                <LifeBuoy className="w-6 h-6 text-green-500 flex-shrink-0" />
                {t.story6.title}
              </h2>

              <p className="text-[15px] md:text-[16.5px] text-gray-500 leading-relaxed">
                {t.story6.text}
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0">
                    <svg className="w-5 h-5 text-[#25D366]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                  <div>
                    <p className="text-sm md:text-[15.5px] font-bold text-gray-900">Comercios asociados y expansión</p>
                    <p className="text-[14px] md:text-[15px] text-gray-500 mt-0.5 leading-relaxed">Integra marcas aliadas, vendedores o nuevas líneas de productos dentro de una misma estructura comercial.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0">
                    <svg className="w-5 h-5 text-[#25D366]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                  <div>
                    <p className="text-sm md:text-[15.5px] font-bold text-gray-900">Acceso a rondas y proyectos del ecosistema</p>
                    <p className="text-[14px] md:text-[15px] text-gray-500 mt-0.5 leading-relaxed">Conecta a tu comunidad con oportunidades de participación y lanzamientos de Woz Paraguay Holding.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0">
                    <svg className="w-5 h-5 text-[#25D366]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                  <div>
                    <p className="text-sm md:text-[15.5px] font-bold text-gray-900">Soporte técnico y acompañamiento continuo</p>
                    <p className="text-[14px] md:text-[15px] text-gray-500 mt-0.5 leading-relaxed">Respaldo constante para mantener tu plataforma estable y actualizada a medida que crecen tus ventas.</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Mockup (left on desktop) with Zoom-In Entrance */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 28 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="md:col-span-6 md:order-1 flex justify-center"
            >
              <img
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                src="https://i.postimg.cc/Yp0c9Fvd/20e0a4e6-190b-4c69-9dec-5aa06342a508.jpg"
                alt={t.story6.title}
                className="w-full h-auto md:max-w-[460px] lg:max-w-[540px] xl:max-w-[580px] md:max-h-[640px] lg:max-h-[700px] object-contain mx-auto md:rounded-2xl"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <div className="w-full flex justify-center items-center py-2 md:py-3 bg-white opacity-80">
        <div className="w-16 md:w-32 h-[1px] bg-gradient-to-r from-transparent to-[#25D366]"></div>
        <div className="mx-4 text-[#25D366]">
          <svg className="w-4 h-4 md:w-5 md:h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2L15 9h8l-6 5 2 9-7-5-7 5 2-9-6-5h8z" />
          </svg>
        </div>
        <div className="w-16 md:w-32 h-[1px] bg-gradient-to-l from-transparent to-[#25D366]"></div>
      </div>

      <section id="testimonios" className="relative py-12 md:py-16 bg-white overflow-hidden">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8 }}
            className="max-w-7xl mx-auto"
          >
            <TestimonialsCarousel />
          </motion.div>
        </div>
      </section>

      {/* FAQ Section */}
      <FAQSection language={region.language as any} />

      {/* Pricing Section — Single All-Inclusive Plan (499 USD) */}
      <section id="pricing" className="relative pt-14 md:pt-20 pb-24 bg-blue-600 overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <div className="text-center mb-10 md:mb-12">
              <h2 className="text-4xl lg:text-5xl font-extrabold text-white mb-3 tracking-tight">
                Comienza hoy
              </h2>
              <p className="text-lg md:text-xl text-blue-100 font-medium">
                Un solo pago por toda tu tienda personalizada completa
              </p>
            </div>

            {/* Unified All-Inclusive Pricing Card */}
            <div className="bg-white rounded-[28px] p-6 sm:p-8 lg:p-10 shadow-2xl border-t-[8px] border-[#00C923] relative">
              {/* Header & Single Price */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 mb-8 border-b border-gray-100">
                <div className="text-left">
                  <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-[#00C923] mb-2">
                    Todo incluido · Sin mensualidades
                  </p>
                  <h3 className="text-[28px] lg:text-[34px] font-extrabold text-[#111827] leading-tight">
                    Tienda personalizada completa
                  </h3>
                  <p className="text-gray-500 text-[15.5px] lg:text-[16.5px] mt-1.5">
                    Toda la plataforma lista con tu marca, código editable, panel administrativo e integraciones.
                  </p>
                </div>

                <div className="text-left md:text-right shrink-0">
                  <div className="flex items-baseline md:justify-end gap-2 text-gray-900">
                    <span className="text-5xl lg:text-[56px] font-extrabold tracking-tight leading-none tabular-nums">
                      499 USD
                    </span>
                  </div>
                  <p className="text-gray-500 font-medium text-[15px] mt-2">
                    Pago único · Incluye todo de por vida
                  </p>
                </div>
              </div>

              {/* Included Features Grid (3 Columns on Desktop, Stacked on Mobile) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-9 text-gray-800">
                {/* Bloque 1: Plataforma completa */}
                <div>
                  <h4 className="font-bold text-[15px] text-gray-500 uppercase tracking-wider mb-4">
                    Plataforma completa
                  </h4>
                  <div className="space-y-3.5">
                    <div className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-[#00C923] stroke-[2.5] flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[15px] font-bold text-gray-900 leading-snug">Hosting y dominio (1 año)</p>
                        <p className="text-[13px] text-gray-500">Todo listo y configurado a un clic</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-[#00C923] stroke-[2.5] flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[15px] font-bold text-gray-900 leading-snug">Certificado SSL</p>
                        <p className="text-[13px] text-gray-500">Máxima seguridad incluida</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-[#00C923] stroke-[2.5] flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[15px] font-bold text-gray-900 leading-snug">Código completo (Frontend)</p>
                        <p className="text-[13px] text-gray-500">Podrás editar todo con tu logo y marca</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-[#00C923] stroke-[2.5] flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[15px] font-bold text-gray-900 leading-snug">Backend</p>
                        <p className="text-[13px] text-gray-500">Lógica del negocio</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-[#00C923] stroke-[2.5] flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[15px] font-bold text-gray-900 leading-snug">Métodos de pagos propios</p>
                        <p className="text-[13px] text-gray-500">Incluido contra entrega</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-[#00C923] stroke-[2.5] flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[15px] font-bold text-gray-900 leading-snug">Delivery propio</p>
                        <p className="text-[13px] text-gray-500">Manual y de plataformas</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bloque 2: Panel administrativo */}
                <div>
                  <h4 className="font-bold text-[15px] text-gray-500 uppercase tracking-wider mb-4">
                    Panel administrativo
                  </h4>
                  <div className="space-y-3.5">
                    <div className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-[#00C923] stroke-[2.5] flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[15px] font-bold text-gray-900 leading-snug">Productos masivos</p>
                        <p className="text-[13px] text-gray-500">Carga y gestión de catálogos</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-[#00C923] stroke-[2.5] flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[15px] font-bold text-gray-900 leading-snug">Inventario</p>
                        <p className="text-[13px] text-gray-500">Control de stock en tiempo real</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-[#00C923] stroke-[2.5] flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[15px] font-bold text-gray-900 leading-snug">Seguimiento de paquetes</p>
                        <p className="text-[13px] text-gray-500">Trazabilidad de todos tus envíos</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-[#00C923] stroke-[2.5] flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[15px] font-bold text-gray-900 leading-snug">Gestión general</p>
                        <p className="text-[13px] text-gray-500">Clientes y otras funciones de la plataforma</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bloque 3: Integraciones y puesta en marcha */}
                <div>
                  <h4 className="font-bold text-[15px] text-gray-500 uppercase tracking-wider mb-4">
                    Integraciones y puesta en marcha
                  </h4>
                  <div className="space-y-3.5">
                    <div className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-blue-600 stroke-[2.5] flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[15px] font-bold text-gray-900 leading-snug">Woz Payments</p>
                        <p className="text-[13px] text-gray-500">Pagos internacionales integrados</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-blue-600 stroke-[2.5] flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[15px] font-bold text-gray-900 leading-snug">Woz Dropshipping</p>
                        <p className="text-[13px] text-gray-500">Instalación y conexión de catálogo</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-blue-600 stroke-[2.5] flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[15px] font-bold text-gray-900 leading-snug">Instalación y personalización</p>
                        <p className="text-[13px] text-gray-500">Puesta en marcha completa incluida</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Total & CTA Bar */}
              <div className="bg-[#F9FAFB] rounded-2xl p-5 sm:p-6 border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-5 mb-8">
                <div>
                  <p className="text-[14px] font-medium text-gray-500">
                    Precio único total — Toda la tienda personalizada con todo incluido
                  </p>
                  <p className="text-[24px] sm:text-[28px] font-extrabold text-[#080B14] tabular-nums mt-0.5">
                    499 USD <span className="text-[14px] font-medium text-gray-500">pago único</span>
                  </p>
                </div>

                <Link
                  to="/comprar-tienda"
                  className="inline-flex items-center justify-center bg-[#00C923] hover:bg-[#00b01e] text-white text-center py-4 px-8 rounded-xl font-bold text-base sm:text-lg transition-transform hover:scale-[1.01] active:scale-[0.99] shadow-lg shrink-0"
                >
                  Obtener mi tienda por 499 USD
                </Link>
              </div>

              {/* Accepted Payment Methods */}
              <div className="pt-6 border-t border-gray-100 text-left">
                <h4 className="text-[14px] font-bold text-gray-900 mb-4">Métodos de pago aceptados</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5 items-start">
                  <div>
                    <p className="text-[12.5px] font-semibold text-gray-500 mb-2.5">Tarjetas</p>
                    <div className="flex items-center gap-4">
                      <img src="https://cdn.worldvectorlogo.com/logos/visa-10.svg" alt="VISA" className="h-[16px] w-auto object-contain" />
                      <img src="https://cdn.worldvectorlogo.com/logos/mastercard-6.svg" alt="Mastercard" className="h-[20px] w-auto object-contain" />
                      <img src="https://cdn.worldvectorlogo.com/logos/american-express-1.svg" alt="AMEX" className="h-[20px] rounded-sm w-auto object-contain" />
                    </div>
                  </div>
                  <div>
                    <p className="text-[12.5px] font-semibold text-gray-500 mb-2.5">Billeteras</p>
                    <div className="flex items-center gap-4">
                      <img src="https://cdn.worldvectorlogo.com/logos/paypal-3.svg" alt="PayPal" className="h-[16px] w-auto object-contain" />
                      <img src="https://cdn.worldvectorlogo.com/logos/bitcoin.svg" alt="Crypto" className="h-[20px] w-auto object-contain" />
                    </div>
                  </div>
                  <div>
                    <p className="text-[12.5px] font-semibold text-gray-500 mb-2.5">Brasil</p>
                    <div className="flex items-center gap-4">
                      <img src="https://cdn.worldvectorlogo.com/logos/pix-2.svg" alt="Pix" className="h-[16px] w-auto object-contain" />
                    </div>
                  </div>
                  <div>
                    <p className="text-[12.5px] font-semibold text-gray-500 mb-2">Transferencias bancarias</p>
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11m16-11v11M8 14v3m4-3v3m4-3v3"></path></svg>
                      <span className="text-[13px] font-medium text-gray-600">Bancos locales e internacionales</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
      {/* Footer */}
      <footer className="relative pt-12 pb-16 bg-gradient-to-br from-slate-900 via-gray-900 to-black text-white overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 lg:px-10">
          {/* Main Footer Content */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(260px,1.45fr)_auto_auto_auto_auto] gap-x-8 lg:gap-x-10 xl:gap-x-12 gap-y-10 mb-12 items-start">
            {/* Brand Section */}
            <div className="sm:col-span-2 lg:col-span-1 space-y-4">
              <div className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="text-[24px] font-medium tracking-tight leading-none text-white">
                  Woz marketplace
                </span>
                <VerifiedBadge colorClass="text-blue-500" className="w-[19px] h-[19px] shrink-0" />
              </div>
              <p className="text-gray-400 leading-relaxed text-sm max-w-md">
                Plataforma ecommerce white-label completa con sistema de dropshipping, pasarela de pagos integrada y panel administrativo. Todo lo que necesitas para lanzar tu tienda online en minutos.
              </p>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-1">
                <span className="text-yellow-500 text-sm font-semibold whitespace-nowrap tabular-nums">
                  499 USD
                </span>
                <span className="text-gray-500" aria-hidden="true">·</span>
                <span className="text-gray-400 text-sm whitespace-nowrap">
                  Pago único · Todo incluido
                </span>
              </div>
            </div>

            {/* Conóceme */}
            <div className="space-y-4">
              <h4 className="text-[15px] font-bold text-white whitespace-nowrap">Conóceme</h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a href="#founder" className="text-gray-400 hover:text-white transition-colors whitespace-nowrap inline-block">
                    Sobre Héctor González
                  </a>
                </li>
                <li>
                  <a href="#mission" className="text-gray-400 hover:text-white transition-colors whitespace-nowrap inline-block">
                    Mi misión
                  </a>
                </li>
                <li>
                  <a href="#founder" className="text-gray-400 hover:text-white transition-colors whitespace-nowrap inline-block">
                    Historia de Woz
                  </a>
                </li>
              </ul>
            </div>

            {/* Panel administrativo */}
            <div className="space-y-4">
              <h4 className="text-[15px] font-bold text-white whitespace-nowrap">Panel administrativo</h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a href="#features" className="text-gray-400 hover:text-white transition-colors whitespace-nowrap inline-block">
                    Dashboard completo
                  </a>
                </li>
                <li>
                  <a href="#features" className="text-gray-400 hover:text-white transition-colors whitespace-nowrap inline-block">
                    Funcionalidades
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="text-gray-400 hover:text-white transition-colors whitespace-nowrap inline-block">
                    Precios
                  </a>
                </li>
              </ul>
            </div>

            {/* Empresas */}
            <div className="space-y-4">
              <h4 className="text-[15px] font-bold text-white whitespace-nowrap">Empresas</h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a href="https://www.instagram.com/wozparaguay" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors inline-flex items-center gap-2 whitespace-nowrap">
                    <Instagram className="w-4 h-4 shrink-0" />
                    <span>Woz Paraguay Holding</span>
                  </a>
                </li>
                <li>
                  <a href="https://www.instagram.com/wozmarketplace" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors inline-flex items-center gap-2 whitespace-nowrap">
                    <Instagram className="w-4 h-4 shrink-0" />
                    <span>Woz Marketplace</span>
                  </a>
                </li>
                <li>
                  <a href="https://wozpyament.ai.studio" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors inline-flex items-center gap-2 whitespace-nowrap">
                    <Globe className="w-4 h-4 shrink-0" />
                    <span>Woz Payments</span>
                  </a>
                </li>
                <li>
                  <a href="https://www.instagram.com/wozdropshipping" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors inline-flex items-center gap-2 whitespace-nowrap">
                    <Instagram className="w-4 h-4 shrink-0" />
                    <span>Woz Dropshipping</span>
                  </a>
                </li>
                <li>
                  <a href="https://www.instagram.com/wozdesignspy" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors inline-flex items-center gap-2 whitespace-nowrap">
                    <Instagram className="w-4 h-4 shrink-0" />
                    <span>Woz Designs</span>
                  </a>
                </li>
                <li>
                  <a href="https://wozgames.figma.site" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors inline-flex items-center gap-2 whitespace-nowrap">
                    <Globe className="w-4 h-4 shrink-0" />
                    <span>Woz Games</span>
                  </a>
                </li>
              </ul>
            </div>

            {/* Redes sociales y prensa */}
            <div className="space-y-4">
              <h4 className="text-[15px] font-bold text-white whitespace-nowrap">Síguenos</h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <a
                    href="https://www.instagram.com/wozparaguay"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors whitespace-nowrap group"
                  >
                    <svg className="w-4 h-4 shrink-0 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                    </svg>
                    <span>Instagram</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.lanacion.com.py/negocios/2021/01/12/emprendedores-ln-renuncio-a-todo-y-en-5-anos-consolido-woz-paraguay-sitio-de-comercio-digital/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors whitespace-nowrap group"
                  >
                    <svg className="w-4 h-4 shrink-0 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                    </svg>
                    <span>Prensa</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-800 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-gray-500 text-sm whitespace-nowrap">
                &copy; 2026 Woz Marketplace. Todos los derechos reservados.
              </p>
              <div className="flex items-center gap-6 text-sm text-gray-500">
                <a href="#pricing" className="hover:text-white transition-colors whitespace-nowrap">Términos y condiciones</a>
                <a href="#pricing" className="hover:text-white transition-colors whitespace-nowrap">Privacidad</a>
              </div>
            </div>
          </div>
        </div>

        {/* Decorative gradient blobs */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl -z-10" />
      </footer>
      <FloatingContact />
    </div>
  );
}
