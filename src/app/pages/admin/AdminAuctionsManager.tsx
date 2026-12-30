import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  Gavel,
  Menu,
  Plus,
  Play,
  Pause,
  CheckCircle2,
  Ban,
  Edit2,
  Trash2,
  Settings,
  Users,
  BarChart3,
  ExternalLink,
  Save,
  X,
  Upload,
  ShieldCheck,
  Clock,
  Loader2,
  FlaskConical,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/app/context/AuthContext';
import { useAuctions, formatUsd } from '@/app/context/AuctionsContext';
import { AdminSidebar } from '@/app/pages/admin/AdminSidebar';
import { AuctionCountdown } from '@/app/components/auctions/AuctionCountdown';
import { publicAsset } from '@/app/utils/publicAsset';
import type {
  AdminAuditLog,
  Auction,
  AuctionBid,
  AuctionConfig,
  AuctionParticipantSummary,
  AuctionStatus,
  CreditPackage,
} from '@/shared/auctionsTypes';

type ManagerTab = 'auctions' | 'participants' | 'config';

const PRESET_STUDIO_IMAGES = [
  { label: 'iPhone 17 Pro Max', url: '/assets/products/woz-001-1.jpg' },
  { label: 'iPhone 17 Pro', url: '/assets/products/woz-003-1.jpg' },
  { label: 'iPad Pro 13" M5', url: '/assets/products/woz-017-1.jpg' },
  { label: 'PlayStation 5 Slim', url: '/assets/products/woz-ps5-1.jpg' },
  { label: 'Galaxy Tab S12 Ultra', url: '/assets/products/woz-027-1.jpg' },
  { label: 'AirPods Pro 3', url: '/assets/products/woz-037-1.jpg' },
  { label: 'Apple Watch Series 12', url: '/assets/products/woz-038-1.jpg' },
  { label: 'Aspiradora Xiaomi S40', url: '/assets/products/woz-049-1.jpg' },
  { label: 'Freidora de Aire Severin', url: '/assets/products/woz-047-1.jpg' },
  { label: 'Auriculares Corsair HS65', url: '/assets/products/woz-050-1.jpg' },
];

const CATEGORIES = [
  'iPhone',
  'iPad y Tablets',
  'Consolas y Gaming',
  'Electrodomésticos',
  'Combos',
  'Tecnología',
  'Hogar',
];

function toDatetimeLocalValue(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

const AdminAuctionsManager = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const {
    auctions,
    config,
    fetchAdminOverview,
    adminCreateAuction,
    adminUpdateAuction,
    adminSetAuctionStatus,
    adminSetQaSimulator,
    adminDeleteAuction,
    adminUpdateConfig,
  } = useAuctions();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ManagerTab>('auctions');
  const [statusFilter, setStatusFilter] = useState<'all' | AuctionStatus>('all');
  const [loading, setLoading] = useState(true);

  const [participants, setParticipants] = useState<AuctionParticipantSummary[]>([]);
  const [recentBids, setRecentBids] = useState<AuctionBid[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);

  // Auction Create/Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAuction, setEditingAuction] = useState<Auction | null>(null);
  const [savingAuction, setSavingAuction] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('iPhone');
  const [formDescription, setFormDescription] = useState('');
  const [formSpecsText, setFormSpecsText] = useState('');
  const [formConditions, setFormConditions] = useState('');
  const [formImages, setFormImages] = useState<string[]>(['/assets/products/woz-001-1.jpg']);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [formRetailUsd, setFormRetailUsd] = useState('999');
  const [formCostUsd, setFormCostUsd] = useState('720');
  const [formMarginPercent, setFormMarginPercent] = useState('30');
  const [formStartPriceUsd, setFormStartPriceUsd] = useState('5.99');
  const [formIncrementUsd, setFormIncrementUsd] = useState('0.01');
  const [formCountdownSec, setFormCountdownSec] = useState('10');
  const [formStatus, setFormStatus] = useState<'active' | 'scheduled'>('active');
  const [formStartsAt, setFormStartsAt] = useState(() =>
    toDatetimeLocalValue(new Date().toISOString()),
  );

  // Config Editor State
  const [configDraft, setConfigDraft] = useState<AuctionConfig | null>(null);
  const [savingConfig, setSavingConfig] = useState(false);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/login');
      return;
    }
    let mounted = true;
    (async () => {
      try {
        const data = await fetchAdminOverview();
        if (!mounted) return;
        setParticipants(data.participants);
        setRecentBids(data.recentBids);
        setAuditLogs(data.auditLogs);
        setConfigDraft(data.config);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Error cargando gestión de subastas.');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [isAdmin, navigate, fetchAdminOverview]);

  useEffect(() => {
    if (config && !configDraft) {
      setConfigDraft(config);
    }
  }, [config, configDraft]);

  const reloadOverview = async () => {
    try {
      const data = await fetchAdminOverview();
      setParticipants(data.participants);
      setRecentBids(data.recentBids);
      setAuditLogs(data.auditLogs);
      setConfigDraft(data.config);
    } catch {
      // ignore
    }
  };

  const openCreateModal = () => {
    setEditingAuction(null);
    setFormTitle('');
    setFormCategory('iPhone');
    setFormDescription('');
    setFormSpecsText('Producto nuevo en caja sellada\nVendido y enviado por Woz Marketplace');
    setFormConditions(
      'Producto original sellado. Cada puja consume 1 crédito y reinicia el reloj configurado.',
    );
    setFormImages(['/assets/products/woz-001-1.jpg']);
    setNewImageUrl('');
    setFormRetailUsd('899');
    setFormCostUsd('640');
    setFormMarginPercent(String(config?.targetMarginPercent ?? 30));
    setFormStartPriceUsd('5.99');
    setFormIncrementUsd(String(config?.defaultBidIncrementUsd ?? 0.01));
    setFormCountdownSec(String(config?.countdownSeconds ?? 10));
    setFormStatus('active');
    setFormStartsAt(toDatetimeLocalValue(new Date().toISOString()));
    setModalOpen(true);
  };

  const openEditModal = (auction: Auction) => {
    setEditingAuction(auction);
    setFormTitle(auction.title);
    setFormCategory(auction.category);
    setFormDescription(auction.description);
    setFormSpecsText(auction.specs.join('\n'));
    setFormConditions(auction.conditions);
    setFormImages(auction.images.length > 0 ? auction.images : ['/assets/products/woz-001-1.jpg']);
    setNewImageUrl('');
    setFormRetailUsd(String(auction.retailReferenceUsd));
    setFormCostUsd(String(auction.productCostUsd));
    setFormMarginPercent(
      String(auction.targetMarginPercent ?? config?.targetMarginPercent ?? 30),
    );
    setFormStartPriceUsd(String(auction.startingPriceUsd));
    setFormIncrementUsd(String(auction.bidIncrementUsd));
    setFormCountdownSec(String(auction.countdownSeconds));
    setFormStatus(auction.status === 'scheduled' ? 'scheduled' : 'active');
    setFormStartsAt(toDatetimeLocalValue(auction.startsAt));
    setModalOpen(true);
  };

  const handleUploadImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Selecciona un archivo de imagen válido.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('La imagen debe pesar menos de 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormImages((prev) => [...prev, reader.result as string]);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveAuction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      toast.error('Ingresa el nombre del producto.');
      return;
    }
    const incrementVal = Number(formIncrementUsd);
    if (!(incrementVal > 0)) {
      toast.error('El incremento por puja debe ser mayor a 0.');
      return;
    }
    setSavingAuction(true);
    try {
      const payload = {
        title: formTitle.trim(),
        category: formCategory,
        description: formDescription.trim() || formTitle.trim(),
        specs: formSpecsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        conditions: formConditions.trim(),
        images: formImages.length > 0 ? formImages : ['/assets/products/woz-001-1.jpg'],
        retailReferenceUsd: Math.max(1, Number(formRetailUsd) || 100),
        productCostUsd: Math.max(0, Number(formCostUsd) || 0),
        targetMarginPercent: Math.max(0, Math.min(500, Number(formMarginPercent) || 0)),
        startingPriceUsd: Math.max(0.01, Number(formStartPriceUsd) || 0.01),
        bidIncrementUsd: incrementVal,
        countdownSeconds: Math.max(3, Math.round(Number(formCountdownSec) || 10)),
        status: formStatus,
        startsAt: formStartsAt ? new Date(formStartsAt).toISOString() : new Date().toISOString(),
      };

      if (editingAuction) {
        await adminUpdateAuction(editingAuction.id, payload);
        toast.success('Subasta actualizada correctamente.');
      } else {
        await adminCreateAuction(payload);
        toast.success('Nueva subasta creada y publicada.');
      }
      setModalOpen(false);
      await reloadOverview();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo guardar la subasta.');
    } finally {
      setSavingAuction(false);
    }
  };

  const handleStatusChange = async (auction: Auction, target: AuctionStatus) => {
    try {
      await adminSetAuctionStatus(auction.id, target);
      toast.success(`Subasta "${auction.title}" actualizada a ${target}.`);
      await reloadOverview();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo cambiar el estado.');
    }
  };

  const handleToggleQa = async (auction: Auction) => {
    try {
      const next = !auction.qaSimulatorActive;
      await adminSetQaSimulator(auction.id, next, 8);
      toast.info(
        next
          ? `Simulador QA visible activado en "${auction.title}" (hasta 8 respuestas).`
          : `Simulador QA detenido en "${auction.title}".`,
      );
      await reloadOverview();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo cambiar el modo QA.');
    }
  };

  const handleDeleteAuction = async (auction: Auction) => {
    try {
      await adminDeleteAuction(auction.id);
      toast.success('Subasta eliminada.');
      await reloadOverview();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo eliminar.');
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configDraft) return;
    setSavingConfig(true);
    try {
      const updated = await adminUpdateConfig({
        bidCostUsd: configDraft.bidCostUsd,
        countdownSeconds: configDraft.countdownSeconds,
        defaultBidIncrementUsd: configDraft.defaultBidIncrementUsd,
        paymentWindowHours: configDraft.paymentWindowHours,
        paymentFeePercent: configDraft.paymentFeePercent,
        targetMarginPercent: configDraft.targetMarginPercent,
        enforceReservePrice: configDraft.enforceReservePrice,
        welcomeBonusCredits: configDraft.welcomeBonusCredits,
        winnerPrivacyMode: configDraft.winnerPrivacyMode,
        cancellationRefundPolicy: configDraft.cancellationRefundPolicy,
        allowConsecutiveSelfBid: configDraft.allowConsecutiveSelfBid,
        participationRules: configDraft.participationRules,
        cancellationRules: configDraft.cancellationRules,
        creditPackages: configDraft.creditPackages,
      });
      setConfigDraft(updated);
      toast.success('Configuración global de Woz Subastas guardada.');
      await reloadOverview();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error guardando configuración.');
    } finally {
      setSavingConfig(false);
    }
  };

  const updatePkgField = (idx: number, patch: Partial<CreditPackage>) => {
    if (!configDraft) return;
    const next = configDraft.creditPackages.map((p, i) => (i === idx ? { ...p, ...patch } : p));
    setConfigDraft({ ...configDraft, creditPackages: next });
  };

  const addCreditPackage = () => {
    if (!configDraft) return;
    setConfigDraft({
      ...configDraft,
      creditPackages: [
        ...configDraft.creditPackages,
        {
          id: `pkg-${Date.now()}`,
          name: 'Nuevo paquete',
          credits: 150,
          priceUsd: 15,
          active: true,
          description: 'Paquete personalizado.',
        },
      ],
    });
  };

  const removeCreditPackage = (idx: number) => {
    if (!configDraft || configDraft.creditPackages.length <= 1) return;
    setConfigDraft({
      ...configDraft,
      creditPackages: configDraft.creditPackages.filter((_, i) => i !== idx),
    });
  };

  const filteredAuctions = useMemo(() => {
    if (statusFilter === 'all') return auctions;
    return auctions.filter((a) => a.status === statusFilter);
  }, [auctions, statusFilter]);

  const counts = useMemo(
    () => ({
      active: auctions.filter((a) => a.status === 'active').length,
      scheduled: auctions.filter((a) => a.status === 'scheduled').length,
      finished: auctions.filter((a) => a.status === 'finished').length,
      totalBids: auctions.reduce((acc, a) => acc + a.totalBids, 0),
    }),
    [auctions],
  );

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
              <div className="w-10 h-10 rounded-xl bg-green-50 text-[#009900] flex items-center justify-center shrink-0">
                <Gavel className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-base lg:text-lg font-bold text-gray-900 truncate">
                  Gestión de Woz Subastas
                </h1>
                <p className="text-xs text-gray-500 truncate">
                  Productos, incrementos configurables, participantes y reglas
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                to="/admin/subastas/finanzas"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-700"
              >
                <BarChart3 className="w-4 h-4 text-blue-600" />
                <span>Finanzas</span>
              </Link>
              <Link
                to="/subastas"
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-700"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Ver público</span>
              </Link>
              <button
                type="button"
                onClick={openCreateModal}
                className="px-3.5 py-2 rounded-lg bg-[#00D100] hover:bg-[#00b800] text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Nueva subasta</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 lg:px-8 py-6 space-y-6">
          {/* Quick KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="text-xs text-gray-500">Subastas activas</div>
              <div className="text-2xl font-bold text-[#009900] tabular-nums mt-1">
                {counts.active}
              </div>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="text-xs text-gray-500">Programadas</div>
              <div className="text-2xl font-bold text-[#1E2E4F] tabular-nums mt-1">
                {counts.scheduled}
              </div>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="text-xs text-gray-500">Finalizadas</div>
              <div className="text-2xl font-bold text-gray-900 tabular-nums mt-1">
                {counts.finished}
              </div>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="text-xs text-gray-500">Pujas reales totales</div>
              <div className="text-2xl font-bold text-blue-600 tabular-nums mt-1">
                {counts.totalBids}
              </div>
            </div>
          </div>

          {/* Section Tabs */}
          <div className="flex items-center gap-2 border-b border-gray-200 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('auctions')}
              className={`px-4 py-2.5 text-sm font-bold border-b-2 transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'auctions'
                  ? 'border-[#00D100] text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <Gavel className="w-4 h-4" />
              <span>Productos y subastas ({auctions.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('participants')}
              className={`px-4 py-2.5 text-sm font-bold border-b-2 transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'participants'
                  ? 'border-[#00D100] text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Participantes y auditoría</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('config')}
              className={`px-4 py-2.5 text-sm font-bold border-b-2 transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'config'
                  ? 'border-[#00D100] text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Configuración general y paquetes</span>
            </button>
          </div>

          {loading ? (
            <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-sm text-gray-500 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#00D100]" />
              <span>Cargando panel de subastas...</span>
            </div>
          ) : (
            <>
              {/* ==================== TAB 1: AUCTIONS CRUD ==================== */}
              {activeTab === 'auctions' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        ['all', 'Todas'],
                        ['active', 'Activas'],
                        ['scheduled', 'Programadas'],
                        ['paused', 'Pausadas'],
                        ['finished', 'Finalizadas'],
                        ['cancelled', 'Canceladas'],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setStatusFilter(key)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                          statusFilter === key
                            ? 'bg-[#1E2E4F] border-[#1E2E4F] text-white'
                            : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-3">
                    {filteredAuctions.map((auction) => (
                      <div
                        key={auction.id}
                        className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="flex items-start gap-3.5 min-w-0 flex-1">
                          <img
                            src={publicAsset(auction.images[0] || '/assets/products/woz-001-1.jpg')}
                            alt={auction.title}
                            className="w-16 h-16 object-contain rounded-lg border border-gray-100 p-1 shrink-0 bg-white"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span
                                className={`font-semibold ${
                                  auction.status === 'active'
                                    ? 'text-[#009900]'
                                    : auction.status === 'scheduled'
                                      ? 'text-blue-600'
                                      : auction.status === 'paused'
                                        ? 'text-amber-700'
                                        : auction.status === 'cancelled'
                                          ? 'text-red-600'
                                          : 'text-gray-500'
                                }`}
                              >
                                {auction.status === 'active'
                                  ? 'Activa'
                                  : auction.status === 'scheduled'
                                    ? 'Programada'
                                    : auction.status === 'paused'
                                      ? 'Pausada'
                                      : auction.status === 'cancelled'
                                        ? 'Cancelada'
                                        : 'Finalizada'}
                              </span>
                              <span className="text-gray-300">·</span>
                              <span className="text-gray-500">{auction.category}</span>
                              <span className="text-gray-300">·</span>
                              <AuctionCountdown auction={auction} variant="compact" />
                            </div>

                            <h3 className="text-sm font-bold text-gray-900 mt-1 truncate">
                              {auction.title}
                            </h3>

                            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600 tabular-nums">
                              <span>
                                Actual: <strong className="text-gray-900">{formatUsd(auction.currentPriceUsd)}</strong>
                              </span>
                              <span>
                                Inc.: <strong className="text-[#009900]">+{formatUsd(auction.bidIncrementUsd)}</strong>
                              </span>
                              <span>
                                Costo prod.: <strong>{formatUsd(auction.productCostUsd)}</strong>
                              </span>
                              <span>
                                Reserva ({auction.targetMarginPercent}%):{' '}
                                <strong
                                  className={
                                    auction.reserveReached ? 'text-[#009900]' : 'text-gray-900'
                                  }
                                >
                                  {auction.reserveProgressPercent}% ({formatUsd(auction.minReserveRevenueUsd)})
                                </strong>
                              </span>
                              <span>
                                Pujas: <strong>{auction.totalBids}</strong> ({auction.uniqueBiddersCount} usuarios)
                              </span>
                              {auction.closeReason === 'reserve_unmet' && (
                                <span className="text-amber-700 font-semibold">
                                  Sin adjudicar (reserva · créditos devueltos)
                                </span>
                              )}
                              {auction.winnerUsername && (
                                <span>
                                  Ganador: <strong className="text-blue-700">{auction.winnerUsername}</strong> (
                                  {auction.paymentStatus === 'paid'
                                    ? 'Pagado'
                                    : auction.paymentStatus === 'pending'
                                      ? 'Pago pendiente'
                                      : auction.paymentStatus}
                                  )
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Admin Actions */}
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          {(auction.status === 'scheduled' || auction.status === 'paused') && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(auction, 'active')}
                              className="px-2.5 py-1.5 rounded-lg bg-green-50 hover:bg-green-100 text-[#009900] text-xs font-bold inline-flex items-center gap-1"
                              title="Activar o reanudar"
                            >
                              <Play className="w-3.5 h-3.5" />
                              <span>{auction.status === 'paused' ? 'Reanudar' : 'Activar'}</span>
                            </button>
                          )}
                          {auction.status === 'active' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleToggleQa(auction)}
                                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 ${
                                  auction.qaSimulatorActive
                                    ? 'bg-amber-600 hover:bg-amber-700 text-white'
                                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                }`}
                                title="Simulador de prueba QA visible (solo para testear competencia)"
                              >
                                <FlaskConical className="w-3.5 h-3.5" />
                                <span>{auction.qaSimulatorActive ? 'Detener QA' : 'Probar QA'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStatusChange(auction, 'paused')}
                                className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold inline-flex items-center gap-1"
                              >
                                <Pause className="w-3.5 h-3.5" />
                                <span>Pausar</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStatusChange(auction, 'finished')}
                                className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold inline-flex items-center gap-1"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Finalizar</span>
                              </button>
                            </>
                          )}
                          {(auction.status === 'active' ||
                            auction.status === 'paused' ||
                            auction.status === 'scheduled') && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(auction, 'cancelled')}
                              className="px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold inline-flex items-center gap-1"
                              title="Cancelar y aplicar política de reembolso"
                            >
                              <Ban className="w-3.5 h-3.5" />
                              <span>Cancelar</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditModal(auction)}
                            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-700"
                            title="Editar subasta"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <Link
                            to={`/subastas/${auction.id}`}
                            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-700"
                            title="Ver página pública"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDeleteAuction(auction)}
                            className="p-2 rounded-lg border border-red-200 hover:bg-red-50 text-red-600"
                            title="Eliminar subasta"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ==================== TAB 2: PARTICIPANTS & AUDIT ==================== */}
              {activeTab === 'participants' && (
                <div className="space-y-6">
                  <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
                      <h2 className="text-sm font-bold text-gray-900">
                        Participantes registrados en Woz Subastas
                      </h2>
                      <span className="text-xs text-gray-500">{participants.length} usuarios</span>
                    </div>
                    <div className="overflow-x-auto">
                      {participants.length === 0 ? (
                        <p className="p-6 text-sm text-gray-500 text-center">
                          Aún no hay usuarios con créditos comprados o pujas realizadas.
                        </p>
                      ) : (
                        <table className="w-full text-left text-sm">
                          <thead className="text-xs text-gray-500 bg-gray-50 border-b border-gray-200">
                            <tr>
                              <th className="py-2.5 px-4 font-semibold">Usuario</th>
                              <th className="py-2.5 px-4 font-semibold text-right">Saldo créditos</th>
                              <th className="py-2.5 px-4 font-semibold text-right">Pujas</th>
                              <th className="py-2.5 px-4 font-semibold text-right">Subastas</th>
                              <th className="py-2.5 px-4 font-semibold text-right">Ganadas</th>
                              <th className="py-2.5 px-4 font-semibold text-right">Total pagado</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {participants.map((p) => (
                              <tr key={p.userId}>
                                <td className="py-2.5 px-4 font-semibold text-gray-900">
                                  {p.username} <span className="text-xs text-gray-400">#{p.userId}</span>
                                </td>
                                <td className="py-2.5 px-4 text-right font-bold text-[#009900] tabular-nums">
                                  {p.creditsBalance}
                                </td>
                                <td className="py-2.5 px-4 text-right tabular-nums">{p.totalBids}</td>
                                <td className="py-2.5 px-4 text-right tabular-nums">
                                  {p.auctionsParticipated}
                                </td>
                                <td className="py-2.5 px-4 text-right font-bold text-blue-600 tabular-nums">
                                  {p.auctionsWon}
                                </td>
                                <td className="py-2.5 px-4 text-right font-bold text-gray-900 tabular-nums">
                                  {formatUsd(p.totalSpentUsd)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>

                  {/* Verifiable Bid Stream */}
                  <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
                      <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#00D100]" />
                        <span>Últimas pujas verificables</span>
                      </h2>
                      <span className="text-xs text-gray-500">{recentBids.length} registros</span>
                    </div>
                    {recentBids.length === 0 ? (
                      <p className="p-6 text-sm text-gray-500 text-center">
                        No se han registrado pujas todavía.
                      </p>
                    ) : (
                      <div className="divide-y divide-gray-100 max-h-72 overflow-y-auto">
                        {recentBids.map((b) => (
                          <div
                            key={b.id}
                            className="px-5 py-2.5 flex items-center justify-between text-xs gap-3"
                          >
                            <div className="min-w-0">
                              <span className="font-bold text-gray-900">{b.username}</span>{' '}
                              <span className="text-gray-500">pujó en</span>{' '}
                              <span className="font-semibold text-gray-800">{b.auctionId}</span>{' '}
                              <span className="text-gray-400 font-mono">({b.id})</span>
                            </div>
                            <div className="text-right shrink-0 tabular-nums">
                              <span className="font-bold text-gray-900">
                                {formatUsd(b.priceAfterBidUsd)}
                              </span>{' '}
                              <span className="text-gray-400">
                                · {new Date(b.createdAt).toLocaleTimeString('es-PY')}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Admin Audit Log */}
                  <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
                      <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#1E2E4F]" />
                        <span>Registro de auditoría administrativa</span>
                      </h2>
                      <span className="text-xs text-gray-500">{auditLogs.length} eventos</span>
                    </div>
                    {auditLogs.length === 0 ? (
                      <p className="p-6 text-sm text-gray-500 text-center">
                        Sin cambios administrativos registrados aún.
                      </p>
                    ) : (
                      <div className="divide-y divide-gray-100 max-h-72 overflow-y-auto">
                        {auditLogs.map((log) => (
                          <div
                            key={log.id}
                            className="px-5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                          >
                            <div>
                              <span className="font-bold text-gray-900">{log.adminUsername}</span>:{' '}
                              <span className="text-gray-700">{log.summary}</span>
                            </div>
                            <span className="text-gray-400 tabular-nums shrink-0">
                              {new Date(log.createdAt).toLocaleString('es-PY')}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ==================== TAB 3: GENERAL CONFIGURATION ==================== */}
              {activeTab === 'config' && configDraft && (
                <form onSubmit={handleSaveConfig} className="space-y-6">
                  {/* Core Mechanics */}
                  <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
                    <h2 className="text-base font-bold text-gray-900">
                      Parámetros de subasta y reglas
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Costo de cada puja (USD)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          value={configDraft.bidCostUsd}
                          onChange={(e) =>
                            setConfigDraft({
                              ...configDraft,
                              bidCostUsd: Number(e.target.value) || 0.1,
                            })
                          }
                          className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Incremento por defecto por puja (USD)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          value={configDraft.defaultBidIncrementUsd}
                          onChange={(e) =>
                            setConfigDraft({
                              ...configDraft,
                              defaultBidIncrementUsd: Number(e.target.value) || 0.1,
                            })
                          }
                          className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Duración del contador (segundos)
                        </label>
                        <input
                          type="number"
                          min="3"
                          max="120"
                          value={configDraft.countdownSeconds}
                          onChange={(e) =>
                            setConfigDraft({
                              ...configDraft,
                              countdownSeconds: Number(e.target.value) || 10,
                            })
                          }
                          className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Plazo de pago del ganador (horas)
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="720"
                          value={configDraft.paymentWindowHours}
                          onChange={(e) =>
                            setConfigDraft({
                              ...configDraft,
                              paymentWindowHours: Number(e.target.value) || 48,
                            })
                          }
                          className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Comisión de pasarela de pago (%)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          max="30"
                          value={configDraft.paymentFeePercent}
                          onChange={(e) =>
                            setConfigDraft({
                              ...configDraft,
                              paymentFeePercent: Number(e.target.value) || 0,
                            })
                          }
                          className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Privacidad del ganador
                        </label>
                        <select
                          value={configDraft.winnerPrivacyMode}
                          onChange={(e) =>
                            setConfigDraft({
                              ...configDraft,
                              winnerPrivacyMode: e.target.value as 'masked' | 'full',
                            })
                          }
                          className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm bg-white"
                        >
                          <option value="masked">Nombre enmascarado (Ej: ju***ez)</option>
                          <option value="full">Mostrar usuario completo</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Margen mínimo objetivo (%)
                        </label>
                        <input
                          type="number"
                          step="1"
                          min="0"
                          max="500"
                          value={configDraft.targetMarginPercent}
                          onChange={(e) =>
                            setConfigDraft({
                              ...configDraft,
                              targetMarginPercent: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Créditos gratis de bienvenida
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="50"
                          value={configDraft.welcomeBonusCredits}
                          onChange={(e) =>
                            setConfigDraft({
                              ...configDraft,
                              welcomeBonusCredits: Math.max(
                                0,
                                Math.round(Number(e.target.value) || 0),
                              ),
                            })
                          }
                          className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          Política al cancelar subasta
                        </label>
                        <select
                          value={configDraft.cancellationRefundPolicy}
                          onChange={(e) =>
                            setConfigDraft({
                              ...configDraft,
                              cancellationRefundPolicy: e.target.value as
                                | 'full_credits'
                                | 'no_refund',
                            })
                          }
                          className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm bg-white"
                        >
                          <option value="full_credits">
                            Reembolsar 100% de créditos a participantes
                          </option>
                          <option value="no_refund">Sin reembolso automático</option>
                        </select>
                      </div>
                      <div className="sm:col-span-2 lg:col-span-3 space-y-2.5 pt-2">
                        <label className="flex items-center gap-2.5 text-xs font-medium text-gray-800 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={configDraft.enforceReservePrice}
                            onChange={(e) =>
                              setConfigDraft({
                                ...configDraft,
                                enforceReservePrice: e.target.checked,
                              })
                            }
                            className="w-4 h-4 accent-[#00D100]"
                          />
                          <span>
                            Exigir reserva mínima para adjudicar (si cierra antes de cubrir costo +
                            comisiones + margen, no se adjudica y se devuelven 100% de créditos
                            comprados; los de bienvenida son de un solo uso)
                          </span>
                        </label>
                        <label className="flex items-center gap-2.5 text-xs font-medium text-gray-700 cursor-pointer">
                          <input
                            id="allow-self-bid"
                            type="checkbox"
                            checked={configDraft.allowConsecutiveSelfBid}
                            onChange={(e) =>
                              setConfigDraft({
                                ...configDraft,
                                allowConsecutiveSelfBid: e.target.checked,
                              })
                            }
                            className="w-4 h-4 accent-[#00D100]"
                          />
                          <span>
                            Permitir pujas consecutivas del mismo usuario (desmarcar para exigir
                            otro postor entre pujas)
                          </span>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Credit Packages Editor */}
                  <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-base font-bold text-gray-900">
                          Paquetes de créditos y precios
                        </h2>
                        <p className="text-xs text-gray-500">
                          Configura los planes disponibles en "Mis créditos".
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={addCreditPackage}
                        className="px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-50 text-xs font-bold text-gray-800 inline-flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Agregar paquete</span>
                      </button>
                    </div>

                    <div className="space-y-3">
                      {configDraft.creditPackages.map((pkg, idx) => (
                        <div
                          key={pkg.id}
                          className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center border border-gray-200 rounded-xl p-3 bg-gray-50/50"
                        >
                          <div className="sm:col-span-3">
                            <label className="block text-[11px] text-gray-500 mb-0.5">Nombre</label>
                            <input
                              type="text"
                              value={pkg.name}
                              onChange={(e) => updatePkgField(idx, { name: e.target.value })}
                              className="w-full h-9 px-2.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] text-gray-500 mb-0.5">Créditos</label>
                            <input
                              type="number"
                              min="1"
                              value={pkg.credits}
                              onChange={(e) =>
                                updatePkgField(idx, { credits: Number(e.target.value) || 1 })
                              }
                              className="w-full h-9 px-2.5 rounded-lg border border-gray-300 bg-white text-xs tabular-nums"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] text-gray-500 mb-0.5">
                              Precio (USD)
                            </label>
                            <input
                              type="number"
                              step="0.5"
                              min="1"
                              value={pkg.priceUsd}
                              onChange={(e) =>
                                updatePkgField(idx, { priceUsd: Number(e.target.value) || 1 })
                              }
                              className="w-full h-9 px-2.5 rounded-lg border border-gray-300 bg-white text-xs tabular-nums"
                            />
                          </div>
                          <div className="sm:col-span-3 flex items-center gap-3 pt-4">
                            <label className="inline-flex items-center gap-1.5 text-xs text-gray-700">
                              <input
                                type="checkbox"
                                checked={pkg.active}
                                onChange={(e) => updatePkgField(idx, { active: e.target.checked })}
                                className="accent-[#00D100]"
                              />
                              <span>Activo</span>
                            </label>
                            <label className="inline-flex items-center gap-1.5 text-xs text-gray-700">
                              <input
                                type="checkbox"
                                checked={Boolean(pkg.popular)}
                                onChange={(e) => updatePkgField(idx, { popular: e.target.checked })}
                                className="accent-[#00D100]"
                              />
                              <span>Popular</span>
                            </label>
                          </div>
                          <div className="sm:col-span-2 flex justify-end pt-4">
                            <button
                              type="button"
                              onClick={() => removeCreditPackage(idx)}
                              className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                              title="Eliminar paquete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Participation & Cancellation Rules */}
                  <div className="bg-white border border-gray-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-800 mb-1.5">
                        Reglas de participación (una por línea)
                      </label>
                      <textarea
                        rows={5}
                        value={configDraft.participationRules.join('\n')}
                        onChange={(e) =>
                          setConfigDraft({
                            ...configDraft,
                            participationRules: e.target.value.split('\n'),
                          })
                        }
                        className="w-full p-3 rounded-lg border border-gray-300 text-xs leading-relaxed"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-800 mb-1.5">
                        Reglas de cancelación y reembolso (una por línea)
                      </label>
                      <textarea
                        rows={5}
                        value={configDraft.cancellationRules.join('\n')}
                        onChange={(e) =>
                          setConfigDraft({
                            ...configDraft,
                            cancellationRules: e.target.value.split('\n'),
                          })
                        }
                        className="w-full p-3 rounded-lg border border-gray-300 text-xs leading-relaxed"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={savingConfig}
                      className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      <span>{savingConfig ? 'Guardando...' : 'Guardar configuración'}</span>
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </main>
      </div>

      {/* ==================== CREATE / EDIT AUCTION MODAL ==================== */}
      {modalOpen && (
        <div className="fixed inset-0 z-[80] bg-black/55 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-gray-200 max-w-2xl w-full shadow-2xl overflow-hidden my-auto">
            <div className="bg-[#1E2E4F] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-bold text-base">
                {editingAuction ? 'Editar subasta' : 'Crear nueva subasta'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSaveAuction}
              className="p-5 space-y-4 max-h-[80vh] overflow-y-auto"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Nombre del producto
                  </label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="Ej: Apple iPhone 17 Pro Max 256GB"
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Categoría
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Descripción comercial
                </label>
                <textarea
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Describe el producto, garantía y envío..."
                  className="w-full p-3 rounded-lg border border-gray-300 text-sm"
                />
              </div>

              {/* Financial & Auction Parameters */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-gray-50 border border-gray-200 rounded-xl p-3.5">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Precio inicial (USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={formStartPriceUsd}
                    onChange={(e) => setFormStartPriceUsd(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-gray-300 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Incremento por puja (USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={formIncrementUsd}
                    onChange={(e) => setFormIncrementUsd(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-gray-300 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Reloj por puja (seg)
                  </label>
                  <input
                    type="number"
                    min="3"
                    max="120"
                    required
                    value={formCountdownSec}
                    onChange={(e) => setFormCountdownSec(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-gray-300 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Valor referencia (USD)
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    value={formRetailUsd}
                    onChange={(e) => setFormRetailUsd(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-gray-300 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Costo producto (USD)
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={formCostUsd}
                    onChange={(e) => setFormCostUsd(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-gray-300 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                    Margen mínimo (%)
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    max="500"
                    value={formMarginPercent}
                    onChange={(e) => setFormMarginPercent(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-gray-300 bg-white text-sm"
                  />
                </div>
                {!editingAuction && (
                  <div className="col-span-2 sm:col-span-3">
                    <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                      Estado inicial
                    </label>
                    <select
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value as 'active' | 'scheduled')}
                      className="w-full h-9 px-2.5 rounded-lg border border-gray-300 bg-white text-sm"
                    >
                      <option value="active">Activa ahora</option>
                      <option value="scheduled">Programada</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Live Profitability & Reserve Calculator */}
              {(() => {
                const cost = Math.max(0, Number(formCostUsd) || 0);
                const marginPct = Math.max(0, Number(formMarginPercent) || 0);
                const feePct = Math.min(30, Math.max(0, config?.paymentFeePercent ?? 3.5));
                const bidCost = Math.max(0.01, config?.bidCostUsd ?? 0.25);
                const inc = Math.max(0.01, Number(formIncrementUsd) || 0.01);
                const startP = Math.max(0.01, Number(formStartPriceUsd) || 5.99);
                const minReserve =
                  cost > 0
                    ? Math.round(((cost * (1 + marginPct / 100)) / (1 - feePct / 100)) * 100) / 100
                    : 0;
                const bidsNeeded =
                  minReserve > startP ? Math.ceil((minReserve - startP) / (bidCost + inc)) : 0;
                const screenPriceAtReserve = startP + bidsNeeded * inc;
                const netMinProfit =
                  minReserve > 0
                    ? Math.round((minReserve * (1 - feePct / 100) - cost) * 100) / 100
                    : 0;
                return (
                  <div className="rounded-xl bg-green-50/70 border border-green-200/80 p-3.5 space-y-2">
                    <div className="text-xs font-semibold text-green-950">
                      Calculadora de reserva y ganancia mínima protegida
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
                      <div>
                        <div className="text-[11px] text-gray-500">Reserva mínima</div>
                        <div className="font-bold text-gray-900 mt-0.5">
                          {formatUsd(minReserve)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-gray-500">Pujas pagas aprox.</div>
                        <div className="font-bold text-gray-900 mt-0.5">
                          {bidsNeeded.toLocaleString('es-PY')} pujas
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-gray-500">Precio en reserva</div>
                        <div className="font-bold text-gray-900 mt-0.5">
                          {formatUsd(screenPriceAtReserve)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-gray-500">Ganancia neta mín.</div>
                        <div className="font-bold text-[#009900] mt-0.5">
                          +{formatUsd(netMinProfit)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {(formStatus === 'scheduled' || editingAuction?.status === 'scheduled') && (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Fecha y hora de inicio programada
                  </label>
                  <input
                    type="datetime-local"
                    value={formStartsAt}
                    onChange={(e) => setFormStartsAt(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm"
                  />
                </div>
              )}

              {/* Images Manager */}
              <div className="space-y-2.5 border border-gray-200 rounded-xl p-3.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-gray-800">
                    Imágenes del producto ({formImages.length})
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 cursor-pointer hover:underline">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Subir foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadImageFile}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap gap-2">
                  {formImages.map((img, i) => (
                    <div
                      key={`${img.slice(0, 30)}-${i}`}
                      className="relative w-16 h-16 rounded-lg border border-gray-200 p-1 bg-white"
                    >
                      <img src={publicAsset(img)} alt="" className="w-full h-full object-contain" />
                      {formImages.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setFormImages((prev) => prev.filter((_, idx) => idx !== i))}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center text-[10px]"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Pegar URL https://... o ruta /assets/..."
                    className="flex-1 h-9 px-3 rounded-lg border border-gray-300 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = newImageUrl.trim();
                      if (trimmed.startsWith('/') || trimmed.startsWith('https://')) {
                        setFormImages((prev) => [...prev, trimmed]);
                        setNewImageUrl('');
                      } else {
                        toast.error('Ingresa una URL https:// o ruta /assets/ válida.');
                      }
                    }}
                    className="px-3 h-9 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-800"
                  >
                    Agregar
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {PRESET_STUDIO_IMAGES.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() =>
                        setFormImages((prev) =>
                          prev.includes(preset.url) ? prev : [...prev, preset.url],
                        )
                      }
                      className="text-[11px] px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-700"
                    >
                      + {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Características (una por línea)
                  </label>
                  <textarea
                    rows={3}
                    value={formSpecsText}
                    onChange={(e) => setFormSpecsText(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-gray-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Condiciones de participación
                  </label>
                  <textarea
                    rows={3}
                    value={formConditions}
                    onChange={(e) => setFormConditions(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-gray-300 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 text-sm font-semibold text-gray-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingAuction}
                  className="px-5 py-2 rounded-xl bg-[#00D100] hover:bg-[#00b800] disabled:opacity-60 text-white text-sm font-bold"
                >
                  {savingAuction ? 'Guardando...' : editingAuction ? 'Guardar cambios' : 'Crear subasta'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAuctionsManager;
