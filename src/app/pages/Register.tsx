import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Store, 
  Building2, 
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  Check,
  Camera,
  Upload,
  MapPin,
  ShieldCheck
} from 'lucide-react';
import { Input } from '@/app/components/ui/input';
import { Button } from '@/app/components/ui/button';
import { toast } from 'sonner';

type Role = 'comprador' | 'vendedor' | 'empresa' | null;

const CustomField = ({ label, subtitle, value, onChange, type = 'text', placeholder = '', options = null }: any) => {
  const isCompleted = value && value.toString().trim().length > 0;
  
  return (
    <div className="space-y-1 w-full">
      <label className="text-[14px] font-bold text-gray-900">{label}</label>
      {subtitle && <p className="text-[13px] text-gray-500 font-normal leading-snug">{subtitle}</p>}
      <div className="relative pt-1">
        {options ? (
          <select 
            className="w-full h-[52px] rounded-xl border border-gray-300 px-4 text-[15px] focus:outline-none focus:ring-1 focus:ring-[#007AFF] focus:border-[#007AFF] bg-white transition-all appearance-none"
            value={value} 
            onChange={onChange}
          >
            {options.map((o: any) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        ) : (
          <Input 
            type={type}
            className="h-[52px] rounded-xl bg-white border border-gray-300 px-4 pr-12 text-[15px] focus:border-[#007AFF] focus:ring-1 focus:ring-[#007AFF] transition-all" 
            placeholder={placeholder} 
            value={value} 
            onChange={onChange} 
          />
        )}
        {isCompleted && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pt-1 pointer-events-none">
            <div className="w-5 h-5 rounded-full bg-[#00D100]/10 flex items-center justify-center">
              <Check className="w-3.5 h-3.5 text-[#00D100] stroke-[3]" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default function Register() {
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>(null);
  const [step, setStep] = useState(0); 

  const [personalData, setPersonalData] = useState({
    nombre: '', cedula: '', fechaNacimiento: '', 
    email: '', password: '', confirmPassword: '', telefono: ''
  });

  const [addressData, setAddressData] = useState({
    pais: '', ciudad: '', calle: '', calleAlternativa: '', 
    numero: '', piso: '', referencia: ''
  });

  const [docData, setDocData] = useState({
    tipo: 'cedula', fotoFrente: null, fotoReverso: null, selfie: null, fotoPerfil: null
  });

  const [empresaData, setEmpresaData] = useState({
    razonSocial: '', nombreComercial: '', tipoEmpresa: '', ruc: '',
    actividad: '', web: '', redes: ''
  });

  const handleNext = () => {
    setStep(s => s + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    if (step === 0) {
      navigate('/login');
    } else if (step === 1) {
      setStep(0);
      setRole(null);
    } else {
      setStep(s => s - 1);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step > 0 && personalData.password && personalData.password !== personalData.confirmPassword) {
      return toast.error('Las contraseñas no coinciden');
    }
    toast.success('Cuenta creada exitosamente');
    navigate('/login');
  };

  const renderRoleSelection = () => (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
      className="space-y-6 w-full max-w-lg mx-auto"
    >
      <div className="text-center mb-10">
        <h2 className="text-[28px] sm:text-[32px] font-bold text-gray-900 mb-2">Crear una cuenta</h2>
        <p className="text-gray-500 text-[15px] sm:text-[16px] font-normal">Selecciona cómo deseas registrarte en Woz</p>
      </div>

      <div className="grid gap-4">
        <button 
          onClick={() => { setRole('comprador'); setStep(1); }}
          className="flex items-center p-5 border border-gray-200 rounded-2xl hover:border-[#007AFF] hover:bg-blue-50/50 transition-all text-left group"
        >
          <div className="w-12 h-12 rounded-full bg-gray-50 group-hover:bg-[#007AFF]/10 flex items-center justify-center mr-4 transition-colors shrink-0">
            <ShoppingBag className="w-6 h-6 text-gray-500 group-hover:text-[#007AFF]" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-[17px] font-bold text-gray-900 mb-1 truncate">Comprador</h3>
            <p className="text-[14px] text-gray-500 font-normal line-clamp-2">Quiero comprar productos y servicios</p>
          </div>
          <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-[#007AFF] transition-colors shrink-0 ml-2" />
        </button>

        <button 
          onClick={() => { setRole('vendedor'); setStep(1); }}
          className="flex items-center p-5 border border-gray-200 rounded-2xl hover:border-[#007AFF] hover:bg-blue-50/50 transition-all text-left group"
        >
          <div className="w-12 h-12 rounded-full bg-gray-50 group-hover:bg-[#007AFF]/10 flex items-center justify-center mr-4 transition-colors shrink-0">
            <User className="w-6 h-6 text-gray-500 group-hover:text-[#007AFF]" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-[17px] font-bold text-gray-900 mb-1 truncate">Vendedor</h3>
            <p className="text-[14px] text-gray-500 font-normal line-clamp-2">Soy independiente y quiero vender</p>
          </div>
          <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-[#007AFF] transition-colors shrink-0 ml-2" />
        </button>

        <button 
          onClick={() => { setRole('empresa'); setStep(1); }}
          className="flex items-center p-5 border border-gray-200 rounded-2xl hover:border-[#007AFF] hover:bg-blue-50/50 transition-all text-left group"
        >
          <div className="w-12 h-12 rounded-full bg-gray-50 group-hover:bg-[#007AFF]/10 flex items-center justify-center mr-4 transition-colors shrink-0">
            <Building2 className="w-6 h-6 text-gray-500 group-hover:text-[#007AFF]" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-[17px] font-bold text-gray-900 mb-1 truncate">Empresa</h3>
            <p className="text-[14px] text-gray-500 font-normal line-clamp-2">Quiero registrar mi negocio o marca</p>
          </div>
          <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-[#007AFF] transition-colors shrink-0 ml-2" />
        </button>
      </div>
    </motion.div>
  );

  const renderPersonalData = (isEmpresaAccountInfo = false) => (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-full bg-[#007AFF]/10 flex items-center justify-center text-[#007AFF] shrink-0">
          <User className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-[22px] font-bold text-gray-900 leading-tight">{isEmpresaAccountInfo ? 'Cuenta de acceso' : 'Datos Personales'}</h2>
          <p className="text-[14px] text-gray-500 font-normal">Información básica para tu perfil</p>
        </div>
      </div>
      
      {!isEmpresaAccountInfo && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
            <CustomField label="Nombre completo" subtitle="Tal como figura en tu documento" placeholder="Ej. Juan Pérez" value={personalData.nombre} onChange={(e: any) => setPersonalData({...personalData, nombre: e.target.value})} />
            <CustomField label="Cédula de Identidad" subtitle="Sin puntos ni espacios" placeholder="Nro. de Documento" value={personalData.cedula} onChange={(e: any) => setPersonalData({...personalData, cedula: e.target.value})} />
          </div>
          <CustomField type="date" label="Fecha de nacimiento" subtitle="Para verificar tu mayoría de edad" value={personalData.fechaNacimiento} onChange={(e: any) => setPersonalData({...personalData, fechaNacimiento: e.target.value})} />
        </>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
        <CustomField type="email" label="Correo electrónico" subtitle="Donde recibirás notificaciones" placeholder="correo@ejemplo.com" value={personalData.email} onChange={(e: any) => setPersonalData({...personalData, email: e.target.value})} />
        <CustomField type="tel" label="Teléfono" subtitle="Código de país + número" placeholder="+595 999 000000" value={personalData.telefono} onChange={(e: any) => setPersonalData({...personalData, telefono: e.target.value})} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
        <CustomField type="password" label="Contraseña" subtitle="Mínimo 8 caracteres" placeholder="••••••••" value={personalData.password} onChange={(e: any) => setPersonalData({...personalData, password: e.target.value})} />
        <CustomField type="password" label="Confirmar contraseña" subtitle="Repite tu contraseña" placeholder="••••••••" value={personalData.confirmPassword} onChange={(e: any) => setPersonalData({...personalData, confirmPassword: e.target.value})} />
      </div>
    </motion.div>
  );

  const renderEmpresaData = () => (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-full bg-[#007AFF]/10 flex items-center justify-center text-[#007AFF] shrink-0">
          <Building2 className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-[22px] font-bold text-gray-900 leading-tight">Datos de la Empresa</h2>
          <p className="text-[14px] text-gray-500 font-normal">Información legal y comercial</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
        <CustomField label="Razón Social" subtitle="Nombre legal registrado" placeholder="Nombre legal de la empresa" value={empresaData.razonSocial} onChange={(e: any) => setEmpresaData({...empresaData, razonSocial: e.target.value})} />
        <CustomField label="Nombre Comercial" subtitle="Nombre visible para los clientes" placeholder="Nombre de tu marca/tienda" value={empresaData.nombreComercial} onChange={(e: any) => setEmpresaData({...empresaData, nombreComercial: e.target.value})} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
        <CustomField 
          label="Tipo de Empresa" 
          subtitle="Selecciona el régimen legal" 
          value={empresaData.tipoEmpresa} 
          onChange={(e: any) => setEmpresaData({...empresaData, tipoEmpresa: e.target.value})}
          options={[
            {value: '', label: 'Seleccionar tipo'},
            {value: 'sa', label: 'S.A.'},
            {value: 'srl', label: 'S.R.L.'},
            {value: 'eas', label: 'E.A.S.'},
            {value: 'unipersonal', label: 'Unipersonal'}
          ]}
        />
        <CustomField label="RUC" subtitle="Número de contribuyente" placeholder="Ej. 8000000-1" value={empresaData.ruc} onChange={(e: any) => setEmpresaData({...empresaData, ruc: e.target.value})} />
      </div>

      <CustomField label="Actividad Económica" subtitle="Sector principal de tu negocio" placeholder="Ej. Venta de indumentaria" value={empresaData.actividad} onChange={(e: any) => setEmpresaData({...empresaData, actividad: e.target.value})} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
        <CustomField label="Sitio Web" subtitle="Link a tu página (Opcional)" placeholder="https://..." value={empresaData.web} onChange={(e: any) => setEmpresaData({...empresaData, web: e.target.value})} />
        <CustomField label="Redes Sociales" subtitle="Usuario principal (Opcional)" placeholder="@tu_empresa" value={empresaData.redes} onChange={(e: any) => setEmpresaData({...empresaData, redes: e.target.value})} />
      </div>
    </motion.div>
  );

  const renderAddressData = (title = "Dirección") => (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-full bg-[#007AFF]/10 flex items-center justify-center text-[#007AFF] shrink-0">
          <MapPin className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-[22px] font-bold text-gray-900 leading-tight">{title}</h2>
          <p className="text-[14px] text-gray-500 font-normal">Ubicación exacta para envíos y entregas</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
        <CustomField label="País" subtitle="País de residencia" placeholder="Ej. Paraguay" value={addressData.pais} onChange={(e: any) => setAddressData({...addressData, pais: e.target.value})} />
        <CustomField label="Ciudad" subtitle="Ciudad o distrito" placeholder="Ej. Asunción" value={addressData.ciudad} onChange={(e: any) => setAddressData({...addressData, ciudad: e.target.value})} />
      </div>

      <CustomField label="Calle principal" subtitle="Donde se encuentra el acceso principal" placeholder="Nombre de la calle" value={addressData.calle} onChange={(e: any) => setAddressData({...addressData, calle: e.target.value})} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6">
        <div className="sm:col-span-2">
          <CustomField label="Calle transversal" subtitle="Intersección más cercana" placeholder="Ej. Av. San Martín" value={addressData.calleAlternativa} onChange={(e: any) => setAddressData({...addressData, calleAlternativa: e.target.value})} />
        </div>
        <CustomField label="Número" subtitle="Casa, edif. o local" placeholder="Nro." value={addressData.numero} onChange={(e: any) => setAddressData({...addressData, numero: e.target.value})} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
        <CustomField label="Piso / Dpto" subtitle="Si aplica (Opcional)" placeholder="Ej. Piso 3, Dpto B" value={addressData.piso} onChange={(e: any) => setAddressData({...addressData, piso: e.target.value})} />
        <CustomField label="Referencia" subtitle="Lugar conocido cercano (Opcional)" placeholder="Frente a la farmacia..." value={addressData.referencia} onChange={(e: any) => setAddressData({...addressData, referencia: e.target.value})} />
      </div>
    </motion.div>
  );

  const renderDocuments = () => (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-full bg-[#007AFF]/10 flex items-center justify-center text-[#007AFF] shrink-0">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-[22px] font-bold text-gray-900 leading-tight">Verificación</h2>
          <p className="text-[14px] text-gray-500 font-normal">Obligatorio para vender en Woz</p>
        </div>
      </div>

      <CustomField 
        label="Tipo de Documento" 
        subtitle="Elige tu documento de identidad" 
        value={docData.tipo} 
        onChange={(e: any) => setDocData({...docData, tipo: e.target.value})}
        options={[
          {value: 'cedula', label: 'Cédula de Identidad'},
          {value: 'pasaporte', label: 'Pasaporte'}
        ]}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="border-2 border-dashed border-gray-300 rounded-3xl p-6 flex flex-col items-center justify-center text-center hover:bg-blue-50/50 hover:border-[#007AFF]/50 cursor-pointer transition-colors h-40">
          <Upload className="w-6 h-6 text-gray-400 mb-3" />
          <span className="text-[14px] text-gray-700 font-normal">Frente del doc.</span>
        </div>
        <div className="border-2 border-dashed border-gray-300 rounded-3xl p-6 flex flex-col items-center justify-center text-center hover:bg-blue-50/50 hover:border-[#007AFF]/50 cursor-pointer transition-colors h-40">
          <Upload className="w-6 h-6 text-gray-400 mb-3" />
          <span className="text-[14px] text-gray-700 font-normal">Reverso del doc.</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="border-2 border-dashed border-gray-300 rounded-3xl p-6 flex flex-col items-center justify-center text-center hover:bg-blue-50/50 hover:border-[#007AFF]/50 cursor-pointer transition-colors h-40">
          <Camera className="w-6 h-6 text-gray-400 mb-3" />
          <span className="text-[14px] text-gray-700 font-normal">Selfie con el doc.</span>
        </div>
        <div className="border-2 border-dashed border-gray-300 rounded-3xl p-6 flex flex-col items-center justify-center text-center hover:bg-blue-50/50 hover:border-[#007AFF]/50 cursor-pointer transition-colors h-40">
          <User className="w-6 h-6 text-gray-400 mb-3" />
          <span className="text-[14px] text-gray-700 font-normal">Foto de perfil</span>
        </div>
      </div>
    </motion.div>
  );

  const getStepsCount = () => {
    if (role === 'comprador') return 2; 
    if (role === 'vendedor') return 3; 
    if (role === 'empresa') return 3; 
    return 0;
  };

  const isLastStep = step === getStepsCount();

  const renderStepIndicator = () => {
    if (step === 0) return null;
    const total = getStepsCount();
    return (
      <div className="flex items-center justify-center space-x-2 mb-10">
        {Array.from({ length: total }).map((_, i) => (
          <div key={i} className={`h-1.5 rounded-full transition-all ${i + 1 === step ? 'w-10 bg-[#007AFF]' : i + 1 < step ? 'w-4 bg-[#007AFF]/40' : 'w-4 bg-gray-200'}`} />
        ))}
      </div>
    );
  };

  return (
    <>
      <style>{`
        @import url("https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap");
        * { scrollbar-width: none; }
        ::-webkit-scrollbar { display: none; }
      `}</style>
      <div className="min-h-screen bg-white flex flex-col" style={{ fontFamily: "Roboto, sans-serif" }}>
        
        {/* Header minimalista para mobile */}
        <div className="h-[70px] bg-[#00D100] flex items-center px-4 sm:px-6 sticky top-0 z-50 shadow-sm">
          <button onClick={handleBack} className="w-10 h-10 flex items-center justify-center hover:bg-black/10 rounded-full transition-colors mr-3 shrink-0">
            <ArrowLeft className="w-6 h-6 text-white" />
          </button>
          <span className="text-white font-medium text-[17px]">Registro</span>
        </div>

        <div className="flex-1 flex flex-col w-full max-w-2xl mx-auto px-4 sm:px-6 md:px-10 py-6 sm:py-8 md:py-12 overflow-hidden">
          
          {renderStepIndicator()}

          <form onSubmit={isLastStep ? handleSubmit : (e) => { e.preventDefault(); handleNext(); }} className="w-full">
            <AnimatePresence mode="wait">
              {step === 0 && renderRoleSelection()}
              
              {role === 'comprador' && step === 1 && renderPersonalData()}
              {role === 'comprador' && step === 2 && renderAddressData()}

              {role === 'vendedor' && step === 1 && renderPersonalData()}
              {role === 'vendedor' && step === 2 && renderAddressData()}
              {role === 'vendedor' && step === 3 && renderDocuments()}

              {role === 'empresa' && step === 1 && renderEmpresaData()}
              {role === 'empresa' && step === 2 && renderAddressData('Dirección Comercial')}
              {role === 'empresa' && step === 3 && renderPersonalData(true)}
            </AnimatePresence>

            {step === 0 && (
              <div className="mt-8 pt-8 border-t border-gray-100 text-center">
                <p className="text-[14.5px] text-gray-500 font-medium">
                  ¿Ya tienes una cuenta? <button type="button" onClick={() => navigate('/login')} className="text-[#007AFF] font-bold hover:underline">Inicia sesión</button>
                </p>
              </div>
            )}
            
            {step > 0 && (
              <div className="mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 w-full">
                
                <div className="flex flex-col sm:flex-row gap-3 w-full justify-between">
                  <Button 
                    type="button" 
                    variant="ghost" 
                    onClick={handleBack} 
                    className="text-gray-500 hover:text-gray-900 hover:bg-gray-100 font-bold w-full sm:w-auto h-[52px] rounded-full px-6 order-2 sm:order-1"
                  >
                    Volver
                  </Button>
                  
                  <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto order-1 sm:order-2">
                    {role === 'vendedor' && step === 3 && (
                      <Button 
                        type="button" 
                        variant="outline"
                        onClick={handleSubmit}
                        className="rounded-full px-8 h-[52px] border-gray-300 text-gray-700 hover:bg-gray-50 font-bold w-full sm:w-auto bg-white"
                      >
                        Saltar este paso
                      </Button>
                    )}
                    <Button 
                      type="submit" 
                      className="bg-[#007AFF] hover:bg-blue-600 text-white rounded-full px-8 h-[52px] font-normal w-full sm:w-auto text-[16px]"
                    >
                      {isLastStep ? 'Finalizar registro' : 'Siguiente'}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </>
  );
}
