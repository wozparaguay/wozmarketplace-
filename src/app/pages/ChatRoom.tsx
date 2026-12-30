import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router';
import { ArrowLeft, Send, CheckCircle2, ShieldAlert, Lock, X, ShoppingCart, MessageCircle, IdCard } from 'lucide-react';
import { VerifiedBadge } from '@/app/components/VerifiedBadge';
import { publicAsset } from '@/app/utils/publicAsset';

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('es-PY', {
    style: 'currency',
    currency: 'PYG',
    maximumFractionDigits: 0
  }).format(price);
};

const ChatRoom = () => {
  const { storeName, storeId } = useParams();
  const rawStoreName = storeId || storeName || 'Vendedor';
  const decodedStoreName = decodeURIComponent(rawStoreName);
  const navigate = useNavigate();
  const location = useLocation();
  const [messages, setMessages] = useState<any[]>([]);
  const [body, setBody] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const initialProduct = location.state?.product;

  const [onboardingStep, setOnboardingStep] = useState(() => localStorage.getItem('skipChatWelcome') === 'true' ? 2 : 0); 
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', countryCode: '+595', whatsapp: '' });
  
  const [alertModal, setAlertModal] = useState<{show: boolean, type: 'success' | 'error', message: string}>({show: false, type: 'success', message: ''});
  
  // We remove auto-scroll completely so it starts at the top
  const prevMessagesLength = useRef(messages.length);
  useEffect(() => {
    // Only scroll smoothly if a NEW message is added by the user
    // Don't scroll on initial load so the user sees the top alert
    if (scrollRef.current && messages.length > prevMessagesLength.current && prevMessagesLength.current > 0) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
    prevMessagesLength.current = messages.length;
  }, [messages]);

  useEffect(() => {
    // Force scroll to top on mount just in case mobile browsers try to restore scroll state
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, []);

  const detectRestrictedContent = (text: string) => {
    const numberPattern = /\b\d{8,15}\b/g;
    const spelledOutPattern = /(uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|cero|zero)\s*(uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|cero|zero)/gi;
    const forbiddenWords = /whatsapp|messenger|facebook|instagram|telegram|wsp|fb|ig|numero|número|telefono|teléfono|celular/gi;
    
    if (numberPattern.test(text.replace(/\s+/g, ''))) return true;
    if (spelledOutPattern.test(text)) return true;
    if (forbiddenWords.test(text)) return true;
    
    return false;
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPhoneValid(registerForm.whatsapp, registerForm.countryCode)) {
      setAlertModal({show: true, type: 'error', message: 'Por favor, ingresa un número de teléfono válido para el país seleccionado.'});
      return;
    }
    if (registerForm.name && registerForm.email && registerForm.whatsapp) {
      setOnboardingStep(3);
      setAlertModal({show: true, type: 'success', message: '¡Registro exitoso! Ya puedes chatear.'});
      
      // Force scroll to top when revealing the chat
      setTimeout(() => {
        if (scrollRef.current) {
          scrollRef.current.scrollTop = 0;
        }
      }, 100);

      if (initialProduct) {
        setTimeout(() => {
          setMessages([
            { 
              text: `Hola, estoy interesado en ${initialProduct.name}`, 
              sender: 'me', 
              time: new Date(),
              product: initialProduct
            }
          ]);
        }, 500);
      }
    }
  };

  const isEmailValid = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const isPhoneValid = (phone: string, code: string) => {
    if (!phone) return false;
    const clean = phone.replace(/\D/g, '');
    if (code === '+54') return clean.length >= 10 && clean.length <= 13;
    if (code === '+595') return clean.length === 9 || clean.length === 10;
    return clean.length >= 8;
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;

    if (detectRestrictedContent(body)) {
      setAlertModal({
        show: true,
        type: 'error',
        message: 'Por seguridad, no está permitido compartir números de teléfono, redes sociales ni solicitar contactos externos por este medio.'
      });
      return;
    }

    setMessages([...messages, { text: body, sender: 'me', time: new Date() }]);
    setBody('');
  };

  return (
    <div className="bg-gray-50 h-[100dvh] w-full flex flex-col relative overflow-hidden">
      
      {/* Header */}
      <div className="bg-white px-4 py-3 flex items-center gap-3 border-b border-gray-100 z-10 shadow-sm shrink-0">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors">
          <ArrowLeft className="w-6 h-6 text-gray-700" />
        </button>
        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold shrink-0">
          {decodedStoreName.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 flex flex-col justify-center">
          <div className="flex items-center gap-1">
            <h1 className="font-medium text-gray-900 text-[17px] leading-none">{decodedStoreName}</h1>
            <VerifiedBadge className="w-5 h-5 text-blue-500" />
          </div>
          <span className="text-[13px] text-blue-600 font-medium mt-0.5">Empresa verificada</span>
        </div>
      </div>

      {/* Main Chat Area */}
      <div 
        ref={scrollRef} 
        className="flex-1 overflow-y-auto pb-4 space-y-4 flex flex-col justify-start"
        style={{
          backgroundColor: '#F0F2F5',
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23007AFF' fill-opacity='0.04'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      >
        <div className="flex justify-center mt-2 mb-2 px-4 shrink-0">
          <div className="bg-white px-5 py-4 rounded-[12px] max-w-[92%] shadow-sm border border-orange-200 flex flex-col items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-orange-500 shrink-0" />
            <p className="font-medium text-[12px] text-gray-600 leading-relaxed text-center">
              Por políticas de seguridad de Woz Pay, está prohibido solicitar pagos externos. Nunca compartas contraseñas, tarjetas ni números de teléfono.
            </p>
          </div>
        </div>

        <div className="flex justify-center mb-4 px-4 shrink-0">
          <span className="text-[12px] font-medium text-gray-500 bg-white border border-gray-200 px-4 py-1.5 rounded-full shadow-none">
            Hoy
          </span>
        </div>

        <div className="px-4 space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-[20px] px-4 py-3 shadow-none text-[15px] ${
                m.sender === 'me' 
                  ? 'bg-[#007AFF] text-white rounded-br-[4px]' 
                  : 'bg-white text-gray-800 rounded-bl-[4px] border border-gray-100'
              }`}>
                <p className="leading-relaxed">{m.text}</p>
                
                {m.product && (
                  <div className="mt-3 mb-1 p-2.5 bg-white/10 rounded-xl flex items-center gap-3 border border-white/20">
                    <img src={publicAsset(m.product.image)} alt={m.product.name} className="w-12 h-12 object-cover rounded-lg bg-white" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-white line-clamp-2 leading-tight mb-0.5">{m.product.name}</p>
                      <p className="text-[14px] font-bold text-white">{formatPrice(m.product.price)}</p>
                    </div>
                  </div>
                )}

                <div className={`text-[11px] mt-1.5 flex items-center justify-end gap-1 font-medium ${m.sender === 'me' ? 'text-blue-100' : 'text-gray-400'}`}>
                  {m.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  {m.sender === 'me' && (
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                      <path d="M5 12l5 5L20 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-gray-200 shrink-0 pb-safe">
        {initialProduct && (
          <div className="px-4 pt-3 pb-1 flex items-center gap-2.5">
            <img src={publicAsset(initialProduct.image)} alt={initialProduct.name} className="w-8 h-8 object-cover rounded-md border border-gray-200 shadow-sm" />
            <div className="flex-1 min-w-0 flex flex-col justify-center">
              <p className="text-[12px] font-semibold text-gray-700 truncate leading-tight">{initialProduct.name}</p>
              <p className="text-[12px] font-bold text-gray-900 leading-tight mt-0.5">{formatPrice(initialProduct.price)}</p>
            </div>
          </div>
        )}
        <div className="px-3 pt-2 pb-4">
          <form onSubmit={submit} className="relative flex items-center">
            <input 
              type="text"
              value={body} 
              onChange={e => setBody(e.target.value)}
              placeholder="Escribe un mensaje..." 
              disabled={onboardingStep < 3}
              className="w-full bg-white border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-full pl-5 pr-[48px] py-3 text-[15px] transition-all outline-none shadow-sm"
              autoComplete="off"
            />
            <button 
              type="submit" 
              disabled={!body.trim() || onboardingStep < 3}
              className="absolute right-1.5 w-9 h-9 bg-[#007AFF] text-white rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:bg-gray-300"
            >
              <Send className="w-[18px] h-[18px] -ml-0.5" />
            </button>
          </form>
        </div>
      </div>

      {/* Onboarding Welcome Full Screen */}
      {onboardingStep < 3 && (
        <div className="fixed inset-0 z-50 flex flex-col animate-in fade-in zoom-in-95 duration-300 bg-white text-gray-900 overflow-hidden">
          {onboardingStep < 2 ? (
            <>
              {/* Top Half: White Background with Icon */}
              <div className="flex-[0.45] flex items-center justify-center relative">
                {onboardingStep === 0 && (
                  <div className="animate-in slide-in-from-right-8 duration-300">
                    <div className="w-32 h-32 bg-[#007AFF]/10 rounded-[40px] flex items-center justify-center rotate-3">
                      <div className="w-full h-full bg-white rounded-[40px] shadow-sm flex items-center justify-center -rotate-3 border border-gray-100">
                        <MessageCircle className="w-14 h-14 text-[#007AFF]" />
                      </div>
                    </div>
                  </div>
                )}
                {onboardingStep === 1 && (
                  <div className="animate-in slide-in-from-right-8 duration-300">
                    <div className="w-32 h-32 bg-[#007AFF]/10 rounded-[40px] flex items-center justify-center -rotate-3">
                      <div className="w-full h-full bg-white rounded-[40px] shadow-sm flex items-center justify-center rotate-3 border border-gray-100">
                        <ShieldAlert className="w-14 h-14 text-[#007AFF]" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Bottom Half: Blue Background with Waves and Content */}
              <div className="flex-[0.55] bg-[#007AFF] relative rounded-t-[40px] flex flex-col items-center px-6 pt-10 pb-8">
                {/* Decorative Pattern Lines */}
                <div className="absolute inset-0 overflow-hidden rounded-t-[40px] opacity-10 pointer-events-none">
                  <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <pattern id="waves" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
                        <path d="M0 20 Q10 10 20 20 T40 20" fill="none" stroke="white" strokeWidth="1"/>
                        <path d="M0 40 Q10 30 20 40 T40 40" fill="none" stroke="white" strokeWidth="1"/>
                      </pattern>
                    </defs>
                    <rect x="0" y="0" width="100%" height="100%" fill="url(#waves)"/>
                  </svg>
                </div>
                
                <div className="relative z-10 w-full max-w-sm mx-auto flex flex-col h-full text-center">
                  {onboardingStep === 0 && (
                    <div className="animate-in slide-in-from-right-8 duration-300">
                      <h2 className="text-[28px] font-bold text-white mb-4 tracking-tight leading-tight">Bienvenido a<br/>Woz Chat</h2>
                      <p className="text-[15px] text-blue-100 leading-relaxed">
                        Estás a punto de contactar con <strong className="text-white">{decodedStoreName}</strong>. Recuerda mantener todas las transacciones dentro de Woz Pay.
                      </p>
                    </div>
                  )}
                  {onboardingStep === 1 && (
                    <div className="animate-in slide-in-from-right-8 duration-300">
                      <h2 className="text-[28px] font-bold text-white mb-4 tracking-tight leading-tight">Compra<br/>Segura</h2>
                      <p className="text-[15px] text-blue-100 leading-relaxed">
                        Nunca compartas datos bancarios, contraseñas, ni números de teléfono. El sistema bloqueará automáticamente información sensible.
                      </p>
                    </div>
                  )}

                  <div className="mt-auto pt-8 flex flex-col items-center w-full">
                    <div className="flex items-center justify-center gap-2.5 mb-8">
                      <div className={`h-1.5 rounded-full transition-all duration-300 ${onboardingStep === 0 ? 'bg-white w-6' : 'bg-white/30 w-2'}`}></div>
                      <div className={`h-1.5 rounded-full transition-all duration-300 ${onboardingStep === 1 ? 'bg-white w-6' : 'bg-white/30 w-2'}`}></div>
                      <div className="h-1.5 rounded-full bg-white/30 w-2 transition-all duration-300"></div>
                    </div>
                    
                    <button 
                      onClick={() => setOnboardingStep(s => s + 1)}
                      className="w-full py-4 bg-white hover:bg-gray-50 text-[#007AFF] font-bold rounded-[16px] transition-all text-[16px] shadow-sm"
                    >
                      Siguiente
                    </button>
                    <button
                      onClick={() => {
                        localStorage.setItem('skipChatWelcome', 'true');
                        setOnboardingStep(2);
                      }}
                      className="mt-4 py-2 text-[14px] text-white/80 hover:text-white font-medium transition-colors"
                    >
                      No mostrar más
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 overflow-y-auto w-full">
              <div className="flex flex-col items-center px-6 w-full max-w-md mx-auto animate-in slide-in-from-right-8 duration-300 pt-8 pb-8">
                <div className="w-24 h-24 mb-2 relative flex items-center justify-center">
                  <div className="absolute inset-0 bg-[#007AFF] rounded-full scale-100 shadow-md"></div>
                  <IdCard className="w-11 h-11 text-white relative z-10" strokeWidth={1.5} />
                </div>
                <div className="w-16 h-1.5 bg-gray-200 rounded-full my-6"></div>
                <h2 className="text-[26px] font-bold text-gray-900 mb-3 tracking-tight text-center">Tus Datos</h2>
                <p className="text-[15px] text-gray-500 mb-8 text-center leading-relaxed">
                  Por motivos de seguridad de la plataforma, completa tus datos para iniciar el chat.
                </p>
                <form id="onboarding-form" onSubmit={handleRegisterSubmit} className="space-y-5 w-full">
                  <div>
                    <label className="block text-[13px] font-semibold text-gray-700 mb-1.5 ml-1">Nombre completo</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        required
                        value={registerForm.name}
                        onChange={e => setRegisterForm({...registerForm, name: e.target.value})}
                        style={{ WebkitBoxShadow: '0 0 0 1000px white inset', WebkitTextFillColor: '#111827' }}
                        className={`w-full px-5 py-4 bg-white border ${registerForm.name.length > 2 ? 'border-green-500 ring-1 ring-green-500' : 'border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'} rounded-[16px] focus:outline-none transition-all text-[15px]`}
                        placeholder="Ej. Juan Pérez"
                      />
                      {registerForm.name.length > 2 && (
                        <CheckCircle2 className="w-5 h-5 text-green-500 absolute right-4 top-1/2 -translate-y-1/2" />
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-gray-700 mb-1.5 ml-1">Correo electrónico</label>
                    <div className="relative">
                      <input 
                        type="email" 
                        required
                        value={registerForm.email}
                        onChange={e => setRegisterForm({...registerForm, email: e.target.value})}
                        style={{ WebkitBoxShadow: '0 0 0 1000px white inset', WebkitTextFillColor: '#111827' }}
                        className={`w-full px-5 py-4 bg-white border ${isEmailValid(registerForm.email) ? 'border-green-500 ring-1 ring-green-500' : 'border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'} rounded-[16px] focus:outline-none transition-all text-[15px]`}
                        placeholder="Ej. tu@correo.com"
                      />
                      {isEmailValid(registerForm.email) && (
                        <CheckCircle2 className="w-5 h-5 text-green-500 absolute right-4 top-1/2 -translate-y-1/2" />
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-gray-700 mb-1.5 ml-1">Número de WhatsApp</label>
                    <div className="flex gap-2 relative">
                      <select 
                        value={registerForm.countryCode}
                        onChange={e => setRegisterForm({...registerForm, countryCode: e.target.value})}
                        className={`w-[100px] sm:w-[110px] px-2 sm:px-3 py-4 bg-white border ${isPhoneValid(registerForm.whatsapp, registerForm.countryCode) ? 'border-green-500 ring-1 ring-green-500' : 'border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'} rounded-[16px] focus:outline-none transition-all text-[14px] sm:text-[15px] text-center font-medium appearance-none`}
                      >
                        <option value="+595">🇵🇾 +595</option>
                        <option value="+54">🇦🇷 +54</option>
                        <option value="+52">🇲🇽 +52</option>
                        <option value="+56">🇨🇱 +56</option>
                        <option value="+57">🇨🇴 +57</option>
                        <option value="+34">🇪🇸 +34</option>
                        <option value="+1">🇺🇸 +1</option>
                      </select>
                      <div className="relative flex-1">
                        <input 
                          type="tel" 
                          required
                          value={registerForm.whatsapp}
                          onChange={e => setRegisterForm({...registerForm, whatsapp: e.target.value})}
                          style={{ WebkitBoxShadow: '0 0 0 1000px white inset', WebkitTextFillColor: '#111827' }}
                          className={`w-full px-5 py-4 bg-white border ${isPhoneValid(registerForm.whatsapp, registerForm.countryCode) ? 'border-green-500 ring-1 ring-green-500' : 'border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'} rounded-[16px] focus:outline-none transition-all text-[15px] pr-10`}
                          placeholder="9XX XXX XXX"
                        />
                        {isPhoneValid(registerForm.whatsapp, registerForm.countryCode) && (
                          <CheckCircle2 className="w-5 h-5 text-green-500 absolute right-4 top-1/2 -translate-y-1/2" />
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="pt-6 pb-2">
                    <button 
                      type="submit"
                      className="w-full py-4 bg-[#007AFF] hover:bg-blue-700 text-white font-bold rounded-[16px] transition-all text-[16px] shadow-sm"
                    >
                      Comenzar chat
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Custom Alert Modal */}
      {alertModal.show && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl relative animate-in zoom-in-95 duration-200 text-center">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 ${alertModal.type === 'error' ? 'bg-red-100' : 'bg-green-100'}`}>
              <ShieldAlert className={`w-7 h-7 ${alertModal.type === 'error' ? 'text-red-600' : 'text-green-600'}`} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {alertModal.type === 'error' ? 'Acción Bloqueada' : '¡Éxito!'}
            </h3>
            <p className="text-gray-600 text-[15px] mb-6 leading-relaxed">
              {alertModal.message}
            </p>
            <button 
              onClick={() => setAlertModal({ ...alertModal, show: false })}
              className={`w-full py-3.5 font-bold rounded-full transition-colors text-[15px] text-white ${alertModal.type === 'error' ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'}`}
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatRoom;
