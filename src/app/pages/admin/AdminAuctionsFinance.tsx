import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  BarChart3,
  Menu,
  Coins,
  Trophy,
  TrendingUp,
  Plus,
  Trash2,
  Gavel,
  RefreshCw,
  Info,
  Loader2,
  Wallet,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { toast } from 'sonner';
import { useAuth } from '@/app/context/AuthContext';
import { useAuctions, formatUsd, formatApproxGs } from '@/app/context/AuctionsContext';
import { AdminSidebar } from '@/app/pages/admin/AdminSidebar';
import type {
  FinancialGranularity,
  FinancialMetrics,
  OperatingExpense,
} from '@/shared/auctionsTypes';

const GRANULARITY_OPTIONS: Array<{ value: FinancialGranularity; label: string }> = [
  { value: 'day', label: 'Día' },
  { value: 'week', label: 'Semana' },
  { value: 'month', label: 'Mes' },
  { value: 'year', label: 'Año' },
];

const EXPENSE_CATEGORIES: OperatingExpense['category'][] = [
  'Operación',
  'Marketing',
  'Infraestructura',
  'Logística',
  'Otros',
];

const AdminAuctionsFinance = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const { fetchAdminFinance, adminAddExpense, adminDeleteExpense } = useAuctions();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [granularity, setGranularity] = useState<FinancialGranularity>('day');
  const [metrics, setMetrics] = useState<FinancialMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  // Add Operating Expense Form
  const [expLabel, setExpLabel] = useState('');
  const [expCategory, setExpCategory] = useState<OperatingExpense['category']>('Operación');
  const [expAmount, setExpAmount] = useState('');
  const [expNotes, setExpNotes] = useState('');
  const [savingExp, setSavingExp] = useState(false);

  const loadFinance = useCallback(
    async (g: FinancialGranularity) => {
      setLoading(true);
      try {
        const data = await fetchAdminFinance(g);
        setMetrics(data);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Error cargando finanzas de subastas.');
      } finally {
        setLoading(false);
      }
    },
    [fetchAdminFinance],
  );

  useEffect(() => {
    if (!isAdmin) {
      navigate('/login');
      return;
    }
    loadFinance(granularity);
  }, [isAdmin, navigate, granularity, loadFinance]);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(expAmount);
    if (!expLabel.trim() || !(amount > 0)) {
      toast.error('Ingresa descripción y monto USD válido.');
      return;
    }
    setSavingExp(true);
    try {
      await adminAddExpense({
        label: expLabel.trim(),
        category: expCategory,
        amountUsd: amount,
        notes: expNotes.trim() || undefined,
      });
      setExpLabel('');
      setExpAmount('');
      setExpNotes('');
      toast.success('Gasto operativo registrado.');
      await loadFinance(granularity);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo registrar el gasto.');
    } finally {
      setSavingExp(false);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    try {
      await adminDeleteExpense(id);
      toast.success('Gasto operativo eliminado.');
      await loadFinance(granularity);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo eliminar el gasto.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      <div className="flex-1 w-full min-h-screen lg:ml-[320px] flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-white sticky top-0 z-30 border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-4 lg:px-8 h-[72px] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
              >
                <Menu className="w-6 h-6" />
              </button>
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-base lg:text-lg font-bold text-gray-900 truncate">
                  Finanzas de Woz Subastas
                </h1>
                <p className="text-xs text-gray-500 truncate">
                  Control real de ingresos por créditos, adjudicaciones y rentabilidad neta
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                to="/admin/subastas"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-700"
              >
                <Gavel className="w-4 h-4 text-[#009900]" />
                <span>Gestión de subastas</span>
              </Link>
              <button
                type="button"
                onClick={() => loadFinance(granularity)}
                className="px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-700 inline-flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Actualizar</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 lg:px-8 py-6 space-y-6">
          {/* Granularity Selector + Accounting Clarity Notice */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="inline-flex bg-white border border-gray-200 rounded-xl p-1 self-start">
              {GRANULARITY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setGranularity(opt.value)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    granularity === opt.value
                      ? 'bg-[#1E2E4F] text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-600 bg-white border border-gray-200 rounded-xl px-3.5 py-2">
              <Info className="w-4 h-4 text-blue-600 shrink-0" />
              <span>
                Los créditos comprados y no usados se separan como{' '}
                <strong className="text-gray-900">saldo pendiente (pasivo diferido)</strong> y no se
                suman a la ganancia neta hasta consumirse en pujas.
              </span>
            </div>
          </div>

          {loading || !metrics ? (
            <div className="bg-white border border-gray-200 rounded-xl p-12 flex items-center justify-center gap-2 text-sm text-gray-500">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              <span>Calculando estados financieros reales...</span>
            </div>
          ) : (
            <>
              {/* ==================== SECTION 1: INGRESOS POR CRÉDITOS ==================== */}
              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <Coins className="w-4 h-4 text-[#009900]" />
                  <h2 className="text-base font-semibold text-gray-900">
                    Ingresos por créditos
                  </h2>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white border border-gray-200 rounded-xl p-4">
                    <div className="text-xs text-gray-500">Dinero cobrado por créditos</div>
                    <div className="text-2xl font-extrabold text-gray-900 tabular-nums mt-1">
                      {formatUsd(metrics.credits.cashCollectedUsd)}
                    </div>
                    <div className="text-[11px] text-gray-500 mt-0.5 tabular-nums">
                      {metrics.credits.packagesSoldCount} paquetes ·{' '}
                      {metrics.credits.creditsSoldTotal.toLocaleString('es-PY')} créditos vendidos
                    </div>
                  </div>

                  <div className="bg-white border border-green-200 rounded-xl p-4">
                    <div className="text-xs text-green-800 font-semibold">
                      Ingresos reconocidos (consumidos)
                    </div>
                    <div className="text-2xl font-extrabold text-[#009900] tabular-nums mt-1">
                      {formatUsd(metrics.credits.recognizedRevenueUsd)}
                    </div>
                    <div className="text-[11px] text-gray-500 mt-0.5 tabular-nums">
                      {metrics.credits.creditsUsedTotal.toLocaleString('es-PY')} créditos consumidos en pujas
                    </div>
                  </div>

                  <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-4">
                    <div className="text-xs text-amber-900 font-semibold">
                      Saldo pendiente (pasivo diferido)
                    </div>
                    <div className="text-2xl font-extrabold text-amber-800 tabular-nums mt-1">
                      {formatUsd(metrics.credits.deferredLiabilityUsd)}
                    </div>
                    <div className="text-[11px] text-amber-800/80 mt-0.5 tabular-nums">
                      {metrics.credits.creditsPendingTotal.toLocaleString('es-PY')} créditos aún sin usar
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-4">
                    <div className="text-xs text-gray-500">Créditos reembolsados</div>
                    <div className="text-2xl font-extrabold text-gray-900 tabular-nums mt-1">
                      {metrics.credits.creditsRefundedTotal.toLocaleString('es-PY')}
                    </div>
                    <div className="text-[11px] text-gray-500 mt-0.5">
                      Por cancelación o reserva no alcanzada
                    </div>
                  </div>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600 tabular-nums">
                  <span>
                    Bono de bienvenida:{' '}
                    <strong className="text-gray-900">
                      {(metrics.credits.promoCreditsGrantedTotal ?? 0).toLocaleString('es-PY')}{' '}
                      otorgados
                    </strong>{' '}
                    ·{' '}
                    <strong className="text-gray-900">
                      {(metrics.credits.promoCreditsUsedTotal ?? 0).toLocaleString('es-PY')} usados
                    </strong>
                  </span>
                  <span className="text-gray-500">
                    Excluidos de ingresos y reserva (costo caja $0)
                  </span>
                </div>
              </section>

              {/* ==================== SECTION 2: PRODUCTOS ADJUDICADOS ==================== */}
              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-blue-600" />
                  <h2 className="text-base font-semibold text-gray-900">
                    Ingresos por productos adjudicados
                  </h2>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white border border-gray-200 rounded-xl p-4">
                    <div className="text-xs text-gray-500">Total cobrado (pagos finales)</div>
                    <div className="text-2xl font-extrabold text-blue-600 tabular-nums mt-1">
                      {formatUsd(metrics.awards.revenueCollectedUsd)}
                    </div>
                    <div className="text-[11px] text-gray-500 mt-0.5 tabular-nums">
                      {formatApproxGs(metrics.awards.revenueCollectedUsd)}
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-4">
                    <div className="text-xs text-gray-500">Subastas ganadas</div>
                    <div className="text-2xl font-extrabold text-gray-900 tabular-nums mt-1">
                      {metrics.awards.awardedAuctionsCount}
                    </div>
                    <div className="text-[11px] text-gray-500 mt-0.5 tabular-nums">
                      Finalizadas con ganador · {metrics.awards.reserveUnmetCount ?? 0} cerradas por
                      reserva
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-4">
                    <div className="text-xs text-gray-500">Pagos completados</div>
                    <div className="text-2xl font-extrabold text-[#009900] tabular-nums mt-1">
                      {metrics.awards.completedPaymentsCount}
                    </div>
                    <div className="text-[11px] text-gray-500 mt-0.5">
                      Confirmados vía Woz Payments
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-4">
                    <div className="text-xs text-gray-500">Pagos pendientes de ganadores</div>
                    <div className="text-2xl font-extrabold text-amber-700 tabular-nums mt-1">
                      {metrics.awards.pendingPaymentsCount}
                    </div>
                    <div className="text-[11px] text-gray-500 mt-0.5 tabular-nums">
                      Por cobrar: {formatUsd(metrics.awards.pendingRevenueUsd)}
                    </div>
                  </div>
                </div>
              </section>

              {/* ==================== SECTION 3: RENTABILIDAD ==================== */}
              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#1E2E4F]" />
                  <h2 className="text-base font-semibold text-gray-900">
                    Rentabilidad y resultado neto
                  </h2>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
                  <div className="bg-white border border-gray-200 rounded-xl p-4">
                    <div className="text-[11px] text-gray-500">Ingresos reconocidos</div>
                    <div className="text-lg font-extrabold text-gray-900 tabular-nums mt-1">
                      {formatUsd(metrics.profitability.totalRecognizedRevenueUsd)}
                    </div>
                    <div className="text-[10.5px] text-gray-400 mt-0.5">
                      Créditos usados + adjudicados
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-4">
                    <div className="text-[11px] text-gray-500">Costos de productos</div>
                    <div className="text-lg font-extrabold text-red-600 tabular-nums mt-1">
                      -{formatUsd(metrics.profitability.productCostsUsd)}
                    </div>
                    <div className="text-[10.5px] text-gray-400 mt-0.5">
                      Sobre adjudicados pagados
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-4">
                    <div className="text-[11px] text-gray-500">Comisiones y reembolsos</div>
                    <div className="text-lg font-extrabold text-red-600 tabular-nums mt-1">
                      -{formatUsd(metrics.profitability.paymentFeesUsd + metrics.profitability.refundsUsd)}
                    </div>
                    <div className="text-[10.5px] text-gray-400 mt-0.5 tabular-nums">
                      Fees {formatUsd(metrics.profitability.paymentFeesUsd)} · Reemb.{' '}
                      {formatUsd(metrics.profitability.refundsUsd)}
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-4">
                    <div className="text-[11px] text-gray-500">Gastos operativos</div>
                    <div className="text-lg font-extrabold text-red-600 tabular-nums mt-1">
                      -{formatUsd(metrics.profitability.operatingExpensesUsd)}
                    </div>
                    <div className="text-[10.5px] text-gray-400 mt-0.5">
                      {metrics.expenses.length} conceptos cargados
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-4">
                    <div className="text-[11px] text-gray-500">Beneficio bruto</div>
                    <div
                      className={`text-lg font-extrabold tabular-nums mt-1 ${
                        metrics.profitability.grossProfitUsd >= 0 ? 'text-gray-900' : 'text-red-600'
                      }`}
                    >
                      {formatUsd(metrics.profitability.grossProfitUsd)}
                    </div>
                    <div className="text-[10.5px] text-gray-500 mt-0.5 tabular-nums">
                      Margen {metrics.profitability.grossMarginPercent}%
                    </div>
                  </div>

                  <div
                    className={`rounded-xl p-4 border ${
                      metrics.profitability.netProfitUsd >= 0
                        ? 'bg-green-50 border-green-200'
                        : 'bg-red-50 border-red-200'
                    }`}
                  >
                    <div className="text-[11px] font-bold text-gray-700">Beneficio neto</div>
                    <div
                      className={`text-xl font-extrabold tabular-nums mt-1 ${
                        metrics.profitability.netProfitUsd >= 0 ? 'text-[#009900]' : 'text-red-600'
                      }`}
                    >
                      {formatUsd(metrics.profitability.netProfitUsd)}
                    </div>
                    <div className="text-[10.5px] text-gray-600 mt-0.5 tabular-nums">
                      Margen neto {metrics.profitability.netMarginPercent}%
                    </div>
                  </div>
                </div>
              </section>

              {/* ==================== INTERACTIVE CHARTS ==================== */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-gray-200 rounded-xl p-5">
                  <div className="mb-4">
                    <h3 className="text-sm font-bold text-gray-900">
                      Ingresos reconocidos vs. Costos y gastos (USD)
                    </h3>
                    <p className="text-xs text-gray-500">
                      Evolución real agrupada por {GRANULARITY_OPTIONS.find((g) => g.value === granularity)?.label.toLowerCase()}
                    </p>
                  </div>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={metrics.series}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip formatter={(v: number) => formatUsd(Number(v) || 0)} />
                        <Legend wrapperStyle={{ fontSize: '12px' }} />
                        <Bar
                          dataKey="recognizedCreditsUsd"
                          name="Créditos consumidos"
                          fill="#00D100"
                          radius={[4, 4, 0, 0]}
                        />
                        <Bar
                          dataKey="awardRevenueUsd"
                          name="Productos adjudicados"
                          fill="#2563EB"
                          radius={[4, 4, 0, 0]}
                        />
                        <Bar
                          dataKey="productCostsUsd"
                          name="Costo productos"
                          fill="#EF4444"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl p-5">
                  <div className="mb-4">
                    <h3 className="text-sm font-bold text-gray-900">
                      Flujo cobrado en créditos vs. Beneficio neto (USD)
                    </h3>
                    <p className="text-xs text-gray-500">
                      Diferencia entre caja ingresada por paquetes y utilidad neta real
                    </p>
                  </div>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={metrics.series}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip formatter={(v: number) => formatUsd(Number(v) || 0)} />
                        <Legend wrapperStyle={{ fontSize: '12px' }} />
                        <Area
                          type="monotone"
                          dataKey="creditsCashUsd"
                          name="Caja cobrada (créditos)"
                          stroke="#1E2E4F"
                          fill="#1E2E4F"
                          fillOpacity={0.12}
                        />
                        <Area
                          type="monotone"
                          dataKey="netProfitUsd"
                          name="Beneficio neto"
                          stroke="#009900"
                          fill="#00D100"
                          fillOpacity={0.2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* ==================== OPERATING EXPENSES MANAGER ==================== */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-white border border-gray-200 rounded-xl p-5">
                  <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <Wallet className="w-4 h-4 text-[#1E2E4F]" />
                    <span>Registrar gasto operativo</span>
                  </h3>
                  <form onSubmit={handleAddExpense} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Concepto
                      </label>
                      <input
                        type="text"
                        required
                        value={expLabel}
                        onChange={(e) => setExpLabel(e.target.value)}
                        placeholder="Ej: Envío asegurado / Campaña redes"
                        className="w-full h-9 px-3 rounded-lg border border-gray-300 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Categoría
                        </label>
                        <select
                          value={expCategory}
                          onChange={(e) =>
                            setExpCategory(e.target.value as OperatingExpense['category'])
                          }
                          className="w-full h-9 px-2.5 rounded-lg border border-gray-300 text-sm bg-white"
                        >
                          {EXPENSE_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Monto (USD)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          required
                          value={expAmount}
                          onChange={(e) => setExpAmount(e.target.value)}
                          placeholder="0.00"
                          className="w-full h-9 px-3 rounded-lg border border-gray-300 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Nota (opcional)
                      </label>
                      <input
                        type="text"
                        value={expNotes}
                        onChange={(e) => setExpNotes(e.target.value)}
                        placeholder="Referencia o factura"
                        className="w-full h-9 px-3 rounded-lg border border-gray-300 text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={savingExp}
                      className="w-full py-2.5 rounded-xl bg-[#1E2E4F] hover:bg-[#16233d] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{savingExp ? 'Registrando...' : 'Agregar gasto operativo'}</span>
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-7 bg-white border border-gray-200 rounded-xl overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-gray-900">Gastos operativos registrados</h3>
                    <span className="text-xs font-bold text-red-600 tabular-nums">
                      Total: {formatUsd(metrics.profitability.operatingExpensesUsd)}
                    </span>
                  </div>
                  {metrics.expenses.length === 0 ? (
                    <p className="p-6 text-sm text-gray-500 text-center">
                      No hay gastos operativos registrados aún.
                    </p>
                  ) : (
                    <div className="divide-y divide-gray-100 max-h-64 overflow-y-auto">
                      {metrics.expenses.map((exp) => (
                        <div
                          key={exp.id}
                          className="px-5 py-3 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-gray-900 truncate">{exp.label}</div>
                            <div className="text-gray-500">
                              {exp.category} · {new Date(exp.createdAt).toLocaleDateString('es-PY')}
                              {exp.notes ? ` · ${exp.notes}` : ''}
                            </div>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="font-bold text-red-600 tabular-nums">
                              -{formatUsd(exp.amountUsd)}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDeleteExpense(exp.id)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* ==================== RECENT REAL TRANSACTIONS ==================== */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-gray-900">
                      Últimas ventas de créditos
                    </h3>
                    <span className="text-xs text-gray-500">
                      {metrics.recentPurchases.length} operaciones
                    </span>
                  </div>
                  {metrics.recentPurchases.length === 0 ? (
                    <p className="p-6 text-sm text-gray-500 text-center">
                      Sin ventas de paquetes de créditos registradas todavía.
                    </p>
                  ) : (
                    <div className="divide-y divide-gray-100 max-h-64 overflow-y-auto">
                      {metrics.recentPurchases.map((p) => (
                        <div
                          key={p.id}
                          className="px-5 py-3 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-gray-900">
                              {p.username} · {p.packageName} ({p.credits} créd.)
                            </div>
                            <div className="text-gray-500 truncate">
                              {p.paymentLabel} · {p.transactionId}
                            </div>
                          </div>
                          <div className="text-right shrink-0 tabular-nums">
                            <div className="font-bold text-[#009900]">
                              +{formatUsd(p.amountUsd)}
                            </div>
                            <div className="text-[10.5px] text-gray-400">
                              Fee {formatUsd(p.paymentFeeUsd)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-gray-900">
                      Últimos pagos de productos adjudicados
                    </h3>
                    <span className="text-xs text-gray-500">
                      {metrics.recentAwardPayments.length} operaciones
                    </span>
                  </div>
                  {metrics.recentAwardPayments.length === 0 ? (
                    <p className="p-6 text-sm text-gray-500 text-center">
                      Sin pagos de subastas adjudicadas todavía.
                    </p>
                  ) : (
                    <div className="divide-y divide-gray-100 max-h-64 overflow-y-auto">
                      {metrics.recentAwardPayments.map((awd) => (
                        <div
                          key={awd.id}
                          className="px-5 py-3 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-gray-900 truncate">
                              {awd.auctionTitle}
                            </div>
                            <div className="text-gray-500 truncate">
                              Ganador: {awd.username} · {awd.paymentLabel} · {awd.deliveryCity}
                            </div>
                          </div>
                          <div className="text-right shrink-0 tabular-nums">
                            <div className="font-bold text-blue-600">
                              +{formatUsd(awd.amountUsd)}
                            </div>
                            <div className="text-[10.5px] text-gray-400">
                              {new Date(awd.createdAt).toLocaleDateString('es-PY')}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminAuctionsFinance;
