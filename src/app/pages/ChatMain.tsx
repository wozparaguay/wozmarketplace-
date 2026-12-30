import { useState } from 'react';
import {                   Search, PlusCircle, Users, HeadphonesIcon, MoreVertical, X, Bell, Lock, Shield, ArrowRight, Settings, Megaphone, ChevronRight , Image as ImageIcon , Heart , MousePointer2 , ShoppingBag , MessageCircle , Clock , TrendingUp , Camera , Sparkles , Rocket , Globe , Headset , LifeBuoy , ShieldCheck , Images , Store , Network , Handshake } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button } from '@/app/components/ui/button';
import { VerifiedBadge } from '@/app/components/VerifiedBadge';

const ChatMain = () => {
  const navigate = useNavigate();
  const [showWelcome, setShowWelcome] = useState(true);
  const [activeTab, setActiveTab] = useState<'todos' | 'no_leidos'>('todos');
  const [currentView, setCurrentView] = useState<'chats' | 'historias' | 'comunidades' | 'soporte'>('chats');
  const [slideIndex, setSlideIndex] = useState(0);
  
  // Sidebar & Modals state
  const [showSidebar, setShowSidebar] = useState(false);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  
  // Fake settings state
  const [pushEnabled, setPushEnabled] = useState(true);
  const [muted, setMuted] = useState(false);
  const [pinValue, setPinValue] = useState('');

  const navigateToView = (view: typeof currentView) => {
    setCurrentView(view);
    setSlideIndex(0);
    setShowSidebar(false);
  };

  if (showWelcome) {
    return (
      <div className="fixed inset-0 bg-white z-[100] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-[#00D100]/10 rounded-full flex items-center justify-center mb-6">
          <svg className="w-10 h-10 text-[#00D100]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        </div>
        <h1 className="text-[22px] font-medium text-[#1E2E4F] tracking-tight mb-4 flex items-center justify-center gap-1.5">
          Woz chat <VerifiedBadge colorClass="text-[#1E2E4F]" className="w-[18px] h-[18px]" />
        </h1>
        <p className="text-gray-500 max-w-sm mb-8 text-[15px] leading-relaxed">
          Aquí recibirás consultas y pedidos de clientes potenciales, otros compradores y vendedores. Mantén una comunicación fluida y segura.
        </p>
        <Button 
          className="w-full max-w-xs h-12 rounded-full font-normal text-white bg-[#00D100] hover:bg-green-600"
          onClick={() => setShowWelcome(false)}
        >
          Comenzar
        </Button>
      </div>
    );
  }

  const renderSidebar = () => {
    if (!showSidebar) return null;
    return (
      <>
        {/* Overlay */}
        <div 
          className="fixed inset-0 bg-black/40 z-[110] transition-opacity" 
          onClick={() => setShowSidebar(false)}
        />
        {/* Sidebar */}
        <div className="fixed inset-y-0 right-0 w-[85%] max-w-[340px] bg-white z-[120] shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
          <div className="px-5 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
            <h2 className="text-[20px] font-normal text-black">
              Ajustes Woz chat
            </h2>
            <button 
              onClick={() => setShowSidebar(false)}
              className="p-2 hover:bg-gray-200 rounded-full transition-colors bg-gray-100"
            >
              <X className="w-5 h-5 text-gray-700" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto pb-6">
            {/* Item 1: Anuncios */}
            <div className="px-5 py-4 border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => setShowSidebar(false)}>
              <div className="flex flex-col">
                <div className="flex items-center gap-1">
                  <h3 className="text-[16px] font-normal text-black leading-tight">Anuncios publicitarios</h3>
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <p className="text-[13px] text-gray-500 font-normal leading-none">Usa Woz Ads</p>
                  <VerifiedBadge colorClass="text-blue-500" className="w-[14px] h-[14px]" />
                </div>
              </div>
            </div>

            {/* Item 2: Notificaciones */}
            <div className="px-5 py-4 border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => { setShowSidebar(false); setShowNotifModal(true); }}>
              <div className="flex flex-col">
                <h3 className="text-[16px] font-normal text-black leading-tight">Notificaciones</h3>
                <p className="text-[13px] text-gray-500 font-normal mt-1 leading-none">Configura tus alertas</p>
              </div>
            </div>

            {/* Item 3: Accesibilidad con PIN */}
            <div className="px-5 py-4 border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => { setShowSidebar(false); setShowPinModal(true); }}>
              <div className="flex flex-col">
                <h3 className="text-[16px] font-normal text-black leading-tight">Accesibilidad con PIN</h3>
                <p className="text-[13px] text-gray-500 font-normal mt-1 leading-none">Crear PIN de acceso</p>
              </div>
            </div>
            
            {/* Item 4: Historias */}
            <div className="px-5 py-4 border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => navigateToView('historias')}>
              <div className="flex flex-col">
                <h3 className="text-[16px] font-normal text-black leading-tight">Historias</h3>
                <p className="text-[13px] text-gray-500 font-normal mt-1 leading-none">Sube novedades de productos</p>
              </div>
            </div>

            {/* Item 5: Comunidades */}
            <div className="px-5 py-4 border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => navigateToView('comunidades')}>
              <div className="flex flex-col">
                <h3 className="text-[16px] font-normal text-black leading-tight">Comunidades</h3>
                <p className="text-[13px] text-gray-500 font-normal mt-1 leading-none">Únete a otros vendedores</p>
              </div>
            </div>

            {/* Item 6: Soporte */}
            <div className="px-5 py-4 hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => navigateToView('soporte')}>
              <div className="flex flex-col">
                <h3 className="text-[16px] font-normal text-black leading-tight">Soporte</h3>
                <p className="text-[13px] text-gray-500 font-normal mt-1 leading-none">Centro de ayuda y atención</p>
              </div>
            </div>
            
          </div>
        </div>
      </>
    );
  };

  const renderModals = () => {
    return (
      <>
        {/* Notificaciones Modal */}
        {showNotifModal && (
          <div className="fixed inset-0 z-[130] bg-white flex flex-col animate-in slide-in-from-bottom duration-300">
            <div className="px-5 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h2 className="text-[20px] font-normal text-black">
                Notificaciones
              </h2>
              <button 
                onClick={() => setShowNotifModal(false)}
                className="p-2 hover:bg-gray-200 rounded-full transition-colors bg-gray-100"
              >
                <X className="w-5 h-5 text-gray-700" />
              </button>
            </div>
            
            <div className="p-6 space-y-8 flex-1">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-normal text-[16px] text-black">Recibir Push</h4>
                  <p className="text-[14px] text-gray-500 mt-1">Alertas en tiempo real</p>
                </div>
                <button 
                  onClick={() => setPushEnabled(!pushEnabled)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${pushEnabled ? 'bg-black' : 'bg-gray-200'}`}
                >
                  <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${pushEnabled ? 'translate-x-6' : 'translate-x-0.5'}`} />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-normal text-[16px] text-black">Silenciar chats</h4>
                  <p className="text-[14px] text-gray-500 mt-1">No recibir sonido</p>
                </div>
                <button 
                  onClick={() => setMuted(!muted)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${muted ? 'bg-black' : 'bg-gray-200'}`}
                >
                  <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${muted ? 'translate-x-6' : 'translate-x-0.5'}`} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PIN Modal */}
        {showPinModal && (
          <div className="fixed inset-0 z-[130] bg-white flex flex-col animate-in slide-in-from-bottom duration-300">
            <div className="px-5 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h2 className="text-[20px] font-normal text-black">
                Accesibilidad con PIN
              </h2>
              <button 
                onClick={() => setShowPinModal(false)}
                className="p-2 hover:bg-gray-200 rounded-full transition-colors bg-gray-100"
              >
                <X className="w-5 h-5 text-gray-700" />
              </button>
            </div>
            
            <div className="p-6 flex flex-col items-center flex-1 mt-10">
              <p className="text-[16px] text-black font-normal mb-10 text-center max-w-[250px]">
                Protege tus chats con un PIN de 4 números.
              </p>
              
              <div className="flex justify-center mb-16">
                <input 
                  type="password" 
                  maxLength={4} 
                  value={pinValue}
                  onChange={(e) => setPinValue(e.target.value.replace(/\D/g, ''))}
                  className="w-48 text-center text-4xl tracking-[0.5em] font-normal border-b-2 border-gray-300 focus:border-black focus:outline-none bg-transparent py-2 text-black"
                  placeholder="••••"
                />
              </div>
              
              <div className="flex flex-col gap-4 w-full max-w-sm mt-auto pb-10">
                <Button 
                  onClick={() => {
                    if (pinValue.length === 4) {
                      setShowPinModal(false);
                      setPinValue('');
                    }
                  }}
                  disabled={pinValue.length !== 4}
                  className="w-full rounded-full h-14 font-normal text-[16px] bg-black text-white hover:bg-gray-800 disabled:opacity-50 disabled:bg-gray-300"
                >
                  Guardar
                </Button>
                <Button 
                  onClick={() => setShowPinModal(false)}
                  className="w-full rounded-full h-14 font-normal text-[16px] bg-gray-100 text-black hover:bg-gray-200"
                >
                  Cancelar
                </Button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  };

  
  
      const renderCarousel = (
    bgColor: string,
    textColor: string,
    slides: { title: string; desc: string; icon: React.ReactNode }[],
    finalActionText: string
  ) => {
    const slide = slides[slideIndex];
    return (
      <div className={`flex flex-col h-full ${bgColor} animate-in fade-in fixed inset-0 z-[100]`}>
        {/* Top Half: White Background with rounded bottom */}
        <div className="flex-[1.4] bg-white rounded-b-[48px] relative overflow-hidden flex flex-col shadow-sm">
          {/* Gray semi-transparent decorative elements */}
          <div className="absolute top-[-10%] left-[-10%] w-64 h-64 border-[40px] border-gray-100/60 rounded-full"></div>
          <div className="absolute bottom-[10%] right-[-10%] w-48 h-48 bg-gray-50 rounded-full"></div>
          <div className="absolute top-[20%] right-[10%] w-16 h-16 border-8 border-gray-100/60 rounded-full"></div>
          <div className="absolute top-[40%] left-[10%] w-24 h-6 bg-gray-50 rounded-full rotate-45"></div>
          <div className="absolute bottom-[20%] left-[20%] w-8 h-8 bg-gray-100/60 rounded-full"></div>
          
          {/* Dots Pattern */}
          <svg className="absolute inset-0 w-full h-full text-gray-100/40" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="2" fill="currentColor" />
              </pattern>
            </defs>
            <rect x="0" y="0" width="100%" height="100%" fill="url(#dots)" />
          </svg>

          {/* Top Header */}
          <div className="w-full p-6 pt-safe-top flex justify-between items-center z-20">
            <span className="font-bold text-black text-[18px]">Woz</span>
            {slideIndex < slides.length - 1 && (
              <button onClick={() => setSlideIndex(slides.length - 1)} className="font-bold text-gray-400 text-[16px] active:text-gray-600">Omitir</button>
            )}
          </div>

          {/* Icon Container */}
          <div className="flex-1 relative flex items-center justify-center z-10 p-6 pb-12">
            <div key={slideIndex} className={`relative flex items-center justify-center animate-in zoom-in-95 duration-500 fade-in ${textColor}`}>
               {slide.icon}
            </div>
          </div>
        </div>

        {/* Text Area (Bottom) */}
        <div className="flex-1 flex flex-col px-8 py-8 pb-safe z-10 relative">
          <div className="flex-1 text-center flex flex-col items-center justify-start mt-2">
            <h2 className="text-white text-[32px] font-bold mb-4 leading-tight">{slide.title}</h2>
            <p className="text-white/90 text-[16px] font-normal leading-relaxed max-w-[280px]">
              {slide.desc}
            </p>
          </div>

          <div className="pb-4 mt-auto">
            {slideIndex < slides.length - 1 ? (
              <div className="w-full flex items-center justify-between">
                <button 
                  onClick={() => setSlideIndex(s => s - 1)} 
                  className={`w-20 text-left font-bold text-white/80 text-[16px] ${slideIndex === 0 ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
                >
                  Atrás
                </button>
                <div className="flex gap-2">
                  {slides.map((_, i) => (
                    <div key={i} className={`h-2 rounded-full transition-all ${i === slideIndex ? 'w-8 bg-white' : 'w-2 bg-white/40'}`} />
                  ))}
                </div>
                <button 
                  onClick={() => setSlideIndex(s => s + 1)} 
                  className={`h-12 px-6 bg-white rounded-full font-bold text-[16px] shadow-none ${textColor} flex items-center justify-center`}
                >
                  Siguiente
                </button>
              </div>
            ) : (
              <div className="w-full flex flex-col items-center gap-6">
                <div className="flex gap-2">
                  {slides.map((_, i) => (
                    <div key={i} className={`h-2 rounded-full transition-all ${i === slideIndex ? 'w-8 bg-white' : 'w-2 bg-white/40'}`} />
                  ))}
                </div>
                <Button 
                  onClick={() => {
                    setCurrentView('chats');
                    setSlideIndex(0);
                  }}
                  className={`w-full bg-white hover:bg-gray-50 rounded-full h-14 font-bold text-[18px] shadow-none border-0 ${textColor}`}
                >
                  {finalActionText}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (currentView) {
      
      
      
                  case 'historias': {
        const slides = [
          { 
            title: 'Crea Historias', 
            desc: 'Sube fotos o videos cortos de tus productos para tus clientes.', 
            icon: <Camera className="w-32 h-32" strokeWidth={1.5} />
          },
          { 
            title: 'Sencillo y fácil', 
            desc: 'Selecciona desde tu galería y publícalo en segundos.', 
            icon: <Images className="w-32 h-32" strokeWidth={1.5} />
          },
          { 
            title: '¡Vende al instante!', 
            desc: 'Mantén a tu audiencia cautivada con contenido diario.', 
            icon: <Store className="w-32 h-32" strokeWidth={1.5} />
          }
        ];
        return renderCarousel('bg-[#2563EB]', 'text-[#2563EB]', slides, 'Crear historia');
      }
      case 'comunidades': {
        const slides = [
          { 
            title: 'Únete hoy', 
            desc: 'Conecta con otros emprendedores y descubre estrategias.', 
            icon: <Users className="w-32 h-32" strokeWidth={1.5} />
          },
          { 
            title: 'Especializados', 
            desc: 'Encuentra a vendedores de tu mismo sector en un lugar.', 
            icon: <Network className="w-32 h-32" strokeWidth={1.5} />
          },
          { 
            title: 'Crezcamos juntos', 
            desc: 'Colabora, resuelve dudas y potencia tus ventas.', 
            icon: <Handshake className="w-32 h-32" strokeWidth={1.5} />
          }
        ];
        return renderCarousel('bg-[#7C3AED]', 'text-[#7C3AED]', slides, 'Explorar grupos');
      }
      case 'soporte': {
        const slides = [
          { 
            title: 'Soporte 24/7', 
            desc: 'Estamos aquí para resolver problemas con tus ventas.', 
            icon: <Headset className="w-32 h-32" strokeWidth={1.5} />
          },
          { 
            title: 'Ayuda inmediata', 
            desc: 'Contacta a nuestro equipo especializado rápidamente.', 
            icon: <LifeBuoy className="w-32 h-32" strokeWidth={1.5} />
          },
          { 
            title: 'Soluciones', 
            desc: 'Todo lo que necesitas saber para escalar tu tienda.', 
            icon: <ShieldCheck className="w-32 h-32" strokeWidth={1.5} />
          }
        ];
        return renderCarousel('bg-[#059669]', 'text-[#059669]', slides, 'Contactar soporte');
      }
default:
      case 'chats':
        return (
          <div className="flex flex-col h-full animate-in fade-in">
            {/* Header Area */}
            <div className="pt-6 px-4 pb-2 bg-white">
              
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-[22px] font-medium text-[#1E2E4F] tracking-tight flex items-center gap-1.5">
                  Woz chat <VerifiedBadge colorClass="text-[#1E2E4F]" className="w-[18px] h-[18px]" />
                </h1>
                
                <button 
                  onClick={() => setShowSidebar(true)}
                  className="p-2 -mr-2 hover:bg-gray-100 rounded-full transition-colors active:scale-95"
                >
                  <MoreVertical className="w-6 h-6 text-[#1E2E4F]" />
                </button>
              </div>
              
              {/* Thick rounded Search Bar */}
              <div className="relative mb-4">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-11 pr-4 py-3 bg-gray-100 border-transparent rounded-2xl text-[15px] focus:border-transparent focus:ring-0 placeholder:text-gray-500 font-medium"
                  placeholder="Buscar..."
                />
              </div>

              {/* Filters */}
              <div className="flex gap-2 mb-2">
                <button 
                  onClick={() => setActiveTab('todos')}
                  className={`px-4 py-1.5 rounded-full text-[13px] font-normal transition-colors ${
                    activeTab === 'todos' 
                      ? 'bg-[#1E2E4F] text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Todos
                </button>
                <button 
                  onClick={() => setActiveTab('no_leidos')}
                  className={`px-4 py-1.5 rounded-full text-[13px] font-normal transition-colors ${
                    activeTab === 'no_leidos' 
                      ? 'bg-[#1E2E4F] text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  No leídos
                </button>
              </div>
            </div>

            {/* Chat List (Empty State for now) */}
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center mt-4">
              <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h2 className="text-lg font-normal text-gray-900 mb-2">Aún no hay chats</h2>
              <p className="text-sm text-gray-500 mb-6 max-w-xs mx-auto">
                {activeTab === 'no_leidos' ? 'No tienes mensajes nuevos. Comienza una conversación.' : 'Comienza una nueva conversación con un vendedor o cliente.'}
              </p>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 h-12 font-normal">
                Nuevo chat
              </Button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white pb-20 relative">
      {renderContent()}
      {renderSidebar()}
      {renderModals()}

      {/* Bottom Navigation (WhatsApp Style) */}
      <div className="fixed bottom-0 w-full bg-[#f6f6f6] border-t border-gray-200 pb-safe pt-2 px-6 flex justify-between items-center z-50">
        <button onClick={() => { setCurrentView('chats'); setSlideIndex(0); }} className={`flex flex-col items-center gap-1 min-w-[64px] transition-opacity ${currentView === 'chats' ? 'opacity-100' : 'opacity-50 hover:opacity-100'}`}>
          <div className="relative">
            <svg className={`w-6 h-6 ${currentView === 'chats' ? 'text-[#00D100]' : 'text-gray-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
          </div>
          <span className={`text-[10px] font-normal ${currentView === 'chats' ? 'text-[#00D100]' : 'text-gray-500'}`}>Chats</span>
        </button>
        <button onClick={() => { setCurrentView('historias'); setSlideIndex(0); }} className={`flex flex-col items-center gap-1 min-w-[64px] transition-opacity ${currentView === 'historias' ? 'opacity-100' : 'opacity-50 hover:opacity-100'}`}>
          <svg className={`w-6 h-6 ${currentView === 'historias' ? 'text-[#00D100]' : 'text-gray-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className={`text-[10px] ${currentView === 'historias' ? 'font-normal text-[#00D100]' : 'font-medium text-gray-500'}`}>Historias</span>
        </button>
        <button onClick={() => { setCurrentView('comunidades'); setSlideIndex(0); }} className={`flex flex-col items-center gap-1 min-w-[64px] transition-opacity ${currentView === 'comunidades' ? 'opacity-100' : 'opacity-50 hover:opacity-100'}`}>
          <svg className={`w-6 h-6 ${currentView === 'comunidades' ? 'text-[#00D100]' : 'text-gray-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <span className={`text-[10px] ${currentView === 'comunidades' ? 'font-normal text-[#00D100]' : 'font-medium text-gray-500'}`}>Comunidades</span>
        </button>
        <button onClick={() => { setCurrentView('soporte'); setSlideIndex(0); }} className={`flex flex-col items-center gap-1 min-w-[64px] transition-opacity ${currentView === 'soporte' ? 'opacity-100' : 'opacity-50 hover:opacity-100'}`}>
          <svg className={`w-6 h-6 ${currentView === 'soporte' ? 'text-[#00D100]' : 'text-gray-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          <span className={`text-[10px] ${currentView === 'soporte' ? 'font-normal text-[#00D100]' : 'font-medium text-gray-500'}`}>Soporte</span>
        </button>
      </div>
    </div>
  );
};

export default ChatMain;
