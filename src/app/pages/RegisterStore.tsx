import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useStores, CompanyType } from '@/app/context/StoresContext';
import { useAuth } from '@/app/context/AuthContext';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { toast } from 'sonner';

const RegisterStore = () => {
  const { createStore } = useStores();
  const { registerStoreOwner } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: '', email: '', password: '',
    name: '', description: '', logoUrl: '',
    cedula: '', ruc: '', companyType: 'unipersonal' as CompanyType,
    shippingPolicy: '',
    bankName: '', accountNumber: '', accountHolder: '', ciRuc: '',
  });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const required = ['username','email','password','name','cedula','ruc','bankName','accountNumber','accountHolder'] as const;
    for (const k of required) if (!form[k].trim()) return toast.error(`Falta: ${k}`);

    const store = createStore({
      name: form.name,
      description: form.description,
      logoUrl: form.logoUrl,
      cedula: form.cedula,
      ruc: form.ruc,
      companyType: form.companyType,
      shippingPolicy: form.shippingPolicy,
      bankAccount: {
        bankName: form.bankName,
        accountNumber: form.accountNumber,
        accountHolder: form.accountHolder,
        ciRuc: form.ciRuc || form.ruc,
      },
    });
    const u = registerStoreOwner(form.username, form.email, form.password, store.id);
    if (!u) return toast.error('Usuario ya existe');
    toast.success('Tienda registrada. Pendiente de verificación.');
    navigate('/store-admin');
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="mb-2">Registrar tienda</h1>
      <p className="text-sm text-gray-600 mb-6">Registro gratuito. Se aprueba manualmente.</p>
      <form onSubmit={submit} className="space-y-6">
        <section className="space-y-3">
          <h2 className="text-sm uppercase text-gray-500">Cuenta de vendedor</h2>
          <div><Label>Usuario</Label><Input value={form.username} onChange={set('username')} /></div>
          <div><Label>Email</Label><Input type="email" value={form.email} onChange={set('email')} /></div>
          <div><Label>Contraseña</Label><Input type="password" value={form.password} onChange={set('password')} /></div>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm uppercase text-gray-500">Datos de la tienda</h2>
          <div><Label>Nombre</Label><Input value={form.name} onChange={set('name')} /></div>
          <div><Label>Descripción</Label><Input value={form.description} onChange={set('description')} /></div>
          <div><Label>Logo URL</Label><Input value={form.logoUrl} onChange={set('logoUrl')} /></div>
          <div><Label>Política de envío</Label><Input value={form.shippingPolicy} onChange={set('shippingPolicy')} /></div>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm uppercase text-gray-500">Datos legales</h2>
          <div><Label>Cédula</Label><Input value={form.cedula} onChange={set('cedula')} /></div>
          <div><Label>RUC</Label><Input value={form.ruc} onChange={set('ruc')} /></div>
          <div>
            <Label>Tipo de empresa</Label>
            <select className="w-full border rounded-md p-2" value={form.companyType} onChange={set('companyType') as any}>
              <option value="unipersonal">Unipersonal</option>
              <option value="sa">S.A.</option>
              <option value="srl">S.R.L.</option>
            </select>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm uppercase text-gray-500">Cuenta bancaria (payouts cada lunes)</h2>
          <div><Label>Banco</Label><Input value={form.bankName} onChange={set('bankName')} /></div>
          <div><Label>Número de cuenta</Label><Input value={form.accountNumber} onChange={set('accountNumber')} /></div>
          <div><Label>Titular</Label><Input value={form.accountHolder} onChange={set('accountHolder')} /></div>
          <div><Label>CI/RUC titular</Label><Input value={form.ciRuc} onChange={set('ciRuc')} /></div>
        </section>

        <Button type="submit" className="w-full bg-[#EFB810] hover:bg-[#d9a60e] text-black">Registrar tienda</Button>
      </form>
    </div>
  );
};

export default RegisterStore;
