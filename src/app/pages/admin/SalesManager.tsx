import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/app/context/AuthContext';
import { useOrders, type Order } from '@/app/context/OrderContext';
import { useCountry } from '@/app/context/CountryContext';
import { AdminCountrySelector } from '@/app/components/AdminCountrySelector';
import { Button } from '@/app/components/ui/button';
import { VerifiedBadge } from '@/app/components/VerifiedBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import {
  ArrowLeft,
  Package,
  Clock,
  Truck,
  CheckCircle,
  BadgeCheck,
  XCircle,
  ShoppingBag,
  TrendingUp,
  Coins,
  MoreVertical,
  Eye,
  X
} from 'lucide-react';

const SalesManager = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const { orders, updateOrderStatus, updateOrder, getTotalSalesPYG, getTotalSalesUSD } = useOrders();
  const { formatPrice, t, country } = useCountry();
  const [localOrders, setLocalOrders] = useState(orders);
  
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [draftStatus, setDraftStatus] = useState("");
  const [deliveryPlatform, setDeliveryPlatform] = useState("");
  const [deliveryPrice, setDeliveryPrice] = useState("");
  const [deliveryPayer, setDeliveryPayer] = useState("cliente");
  const [pendingStatusUpdate, setPendingStatusUpdate] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/login');
    }
  }, [isAdmin, navigate]);

  // Sincronizar en tiempo real con el contexto
  useEffect(() => {
    setLocalOrders(orders);
  }, [orders]);

  const stats = {
    totalSalesPYG: getTotalSalesPYG(),
    totalSalesUSD: getTotalSalesUSD(),
    todayOrders: localOrders.length,
    pendingOrders: localOrders.filter(o => o.status === 'pending' || o.status === 'Pendiente').length,
    processingOrders: localOrders.filter(o => o.status === 'Procesando').length,
    shippedOrders: localOrders.filter(o => o.status === 'Enviado').length,
    deliveredOrders: localOrders.filter(o => o.status === 'Entregado').length,
    canceledOrders: localOrders.filter(o => o.status === 'Cancelado').length,
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Entregado': return 'text-green-600 bg-green-50';
      case 'Pendiente':
      case 'pending': return 'text-yellow-600 bg-yellow-50';
      case 'Procesando': return 'text-blue-600 bg-blue-50';
      case 'Enviado': return 'text-purple-600 bg-purple-50';
      case 'Cancelado': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusLabel = (status: string | undefined | null) => {
    if (!status) return 'Pendiente';
    if (status === 'pending') return 'Pendiente';
    return status;
  };

  const openOrderModal = (order: Order) => {
    setSelectedOrder(order);
    setDraftStatus(order.status || "Pendiente");
    setDeliveryPlatform(order.deliveryPlatform || "");
    setDeliveryPrice(order.deliveryPrice?.toString() || "");
    if (order.deliveryPayer) {
      setDeliveryPayer(order.deliveryPayer);
    } else {
      setDeliveryPayer(order.total > 500000 ? "empresa" : "cliente");
    }
    setShowOrderModal(true);
  };

  const closeOrderModal = () => {
    setShowOrderModal(false);
    setSelectedOrder(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/admin/dashboard')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-bold">Gestión de Ventas y Pedidos</h1>
          </div>
          <AdminCountrySelector />
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-none border border-gray-200 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">"Total en Gs"</p>
              <p className="text-3xl font-bold text-green-600">{formatPrice(stats.totalSalesPYG)}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-xl">
              <Coins className="w-8 h-8 text-green-600" />
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-none border border-gray-200 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">"Total en dólares"</p>
              <p className="text-3xl font-bold text-blue-600">${stats.totalSalesUSD.toLocaleString()}</p>
            </div>
            <div className="bg-blue-50 p-4 rounded-xl">
              <Coins className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </div>

        {/* Order Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-8">
          <div className="bg-white p-4 rounded-xl border border-gray-100 text-center flex flex-col items-center">
            <ShoppingBag className="w-5 h-5 mb-2 text-gray-400" />
            <span className="text-xl font-bold text-gray-900">{stats.todayOrders}</span>
            <span className="text-[13px] text-gray-500 font-medium mt-1">Totales</span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-yellow-100 text-center flex flex-col items-center">
            <Clock className="w-5 h-5 mb-2 text-yellow-500" />
            <span className="text-xl font-bold text-gray-900">{stats.pendingOrders}</span>
            <span className="text-[13px] text-gray-500 font-medium mt-1">Pendientes</span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-blue-100 text-center flex flex-col items-center">
            <Package className="w-5 h-5 mb-2 text-blue-500" />
            <span className="text-xl font-bold text-gray-900">{stats.processingOrders}</span>
            <span className="text-[13px] text-gray-500 font-medium mt-1">Procesando</span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-purple-100 text-center flex flex-col items-center">
            <Truck className="w-5 h-5 mb-2 text-purple-500" />
            <span className="text-xl font-bold text-gray-900">{stats.shippedOrders}</span>
            <span className="text-[13px] text-gray-500 font-medium mt-1">Enviados</span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-green-100 text-center flex flex-col items-center">
            <CheckCircle className="w-5 h-5 mb-2 text-green-500" />
            <span className="text-xl font-bold text-gray-900">{stats.deliveredOrders}</span>
            <span className="text-[13px] text-gray-500 font-medium mt-1">Entregados</span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-red-100 text-center flex flex-col items-center">
            <XCircle className="w-5 h-5 mb-2 text-red-500" />
            <span className="text-xl font-bold text-gray-900">{stats.canceledOrders}</span>
            <span className="text-[13px] text-gray-500 font-medium mt-1">Cancelados</span>
          </div>
        </div>

        {/* Listado de Pedidos (Rediseñado) */}
        
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Lista de pedidos</h2>
        </div>
        
        <div className="bg-white rounded-2xl shadow-none border border-gray-200 overflow-hidden">
          {localOrders.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No hay pedidos registrados.
            </div>
          ) : (
            localOrders.map((order) => {
              const statusColors = {
                'Entregado': 'bg-green-100 text-green-600',
                'Pendiente': 'bg-yellow-100 text-yellow-600',
                'pending': 'bg-yellow-100 text-yellow-600',
                'Procesando': 'bg-blue-100 text-blue-600',
                'Enviado': 'bg-purple-100 text-purple-600',
                'Cancelado': 'bg-red-100 text-red-600',
              };
              
              const statusIcons = {
                'Entregado': CheckCircle,
                'Pendiente': Clock,
                'pending': Clock,
                'Procesando': Package,
                'Enviado': Truck,
                'Cancelado': XCircle,
              };
              
              const IconComp = statusIcons[order.status as keyof typeof statusIcons] || ShoppingBag;
              const colorClass = statusColors[order.status as keyof typeof statusColors] || 'bg-gray-100 text-gray-600';
              
              return (
                <div key={order.id} className="flex items-center justify-between p-4 border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors">
                  <div className="flex items-center gap-3 overflow-hidden pr-2">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${colorClass}`}>
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col overflow-hidden">
                      <span className="text-[15px] font-medium text-gray-900 leading-tight whitespace-nowrap truncate">
                        {order.customerData?.name || order.customer || 'Desconocido'}
                      </span>
                      <span className="text-[13px] text-gray-500 mt-0.5 whitespace-nowrap truncate">
                        {new Date(order.date).toLocaleDateString()} • #{order.id}
                      </span>
                      <span className="text-[13px] text-gray-500 whitespace-nowrap truncate capitalize">
                        {(getStatusLabel(order.status) || "").toLowerCase()}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[15px] font-normal text-gray-900 whitespace-nowrap">
                      {formatPrice(order.total)}
                    </span>
                    <button 
                      onClick={() => openOrderModal(order)}
                      className="w-10 h-10 flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-900 rounded-full transition-colors"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Full Screen Order Modal */}
      {showOrderModal && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-white overflow-y-auto animate-in fade-in zoom-in-95 duration-200 flex flex-col">
          <div className="sticky top-0 bg-white border-b border-gray-100 px-4 h-16 flex items-center justify-between shrink-0">
            <h2 className="text-xl font-bold text-gray-900">Detalles del Pedido</h2>
            <button onClick={closeOrderModal} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200">
              <X className="w-5 h-5 text-gray-700" />
            </button>
          </div>
          
          <div className="flex-1 p-4 md:p-8 max-w-2xl mx-auto w-full">
            <div className="space-y-4 pb-20">
              
              {/* Header Info */}
              <div>
                <h3 className="text-[17px] font-medium text-gray-900 mb-0.5">Pedido #{selectedOrder.id}</h3>
                <p className="text-[14px] text-gray-500">{new Date(selectedOrder.date).toLocaleString()}</p>
              </div>
              
              {/* Productos */}
              <div className="pt-4">
                <div className="mb-4">
                  <h4 className="text-[17px] font-bold text-gray-900">Productos comprados</h4>
                  <p className="text-[13px] text-gray-500">Detalle de artículos adquiridos</p>
                </div>
                <div className="space-y-0 border-t border-gray-100">
                  {(selectedOrder.items || selectedOrder.products || []).map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center py-3 border-b border-gray-100">
                      <div className="flex flex-col gap-1">
                        <span className="font-normal text-gray-900 text-[15px]">{item.name}</span>
                        <span className="text-[13px] text-gray-500">Ref: #{item.id || 'N/A'} • Cantidad: {item.quantity}</span>
                      </div>
                      <span className="font-normal text-gray-900 text-[15px]">{formatPrice((item.price || 0) * (item.quantity || 1))}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="flex justify-between items-center py-3 border-b border-gray-100">
                <span className="text-[15px] font-normal text-gray-900">Monto total</span>
                <span className="text-[15px] font-normal text-gray-900">{formatPrice(selectedOrder.total)}</span>
              </div>
              
              <div className="flex justify-between items-center py-3 border-b border-gray-100">
                <span className="text-[15px] font-normal text-gray-900">Método de pago</span>
                <span className="font-normal text-gray-900 text-[15px]">{selectedOrder.paymentMethod}</span>
              </div>
              
              <div className="flex justify-between items-center py-3 border-b border-gray-100">
                <span className="text-[15px] font-normal text-gray-900">Método de envío</span>
                <div className="flex items-center gap-2">
                  <span className="font-normal text-gray-900 text-[15px]">{selectedOrder.shippingMethod}</span>
                  {(/uber|bolt|muv|jahapy|propio/i.test(selectedOrder.shippingMethod || '')) && (
                    <VerifiedBadge className="w-4 h-4" colorClass="text-blue-500" />
                  )}
                </div>
              </div>

              {/* Cliente Data */}
              {selectedOrder.customerData && (
                <div className="pt-4">
                  <div className="mb-4">
                    <h4 className="text-[17px] font-bold text-gray-900">Datos del cliente</h4>
                    <p className="text-[13px] text-gray-500">Información personal y de contacto</p>
                  </div>
                  <div className="space-y-0 border-t border-gray-100">
                    <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                      <span className="text-[15px] font-normal text-gray-900">Nombre completo</span>
                      <span className="font-normal text-gray-500 text-[14px] leading-snug text-left">{selectedOrder.customerData.name}</span>
                    </div>
                    {selectedOrder.customerData.document && (
                      <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                        <span className="text-[15px] font-normal text-gray-900">Cédula</span>
                        <span className="font-normal text-gray-500 text-[14px] leading-snug text-left">{selectedOrder.customerData.document}</span>
                      </div>
                    )}
                    <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                      <span className="text-[15px] font-normal text-gray-900">Teléfono</span>
                      <span className="font-normal text-gray-500 text-[14px] leading-snug text-left">{selectedOrder.customerData.phone}</span>
                    </div>
                    {selectedOrder.customerData.email && (
                      <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                        <span className="text-[15px] font-normal text-gray-900">Correo electrónico</span>
                        <span className="font-normal text-gray-500 text-[14px] leading-snug text-left">{selectedOrder.customerData.email}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Facturación / Envío Data */}
              {selectedOrder.customerData && (
                <div className="pt-4">
                  <div className="mb-4">
                    <h4 className="text-[17px] font-bold text-gray-900">Datos de facturación</h4>
                    <p className="text-[13px] text-gray-500">Información legal y comprobantes</p>
                  </div>
                  <div className="space-y-0 border-t border-gray-100">
                    
                    {/* Facturacion - RUC & Razon Social */}
                    {selectedOrder.customerData.businessName && (
                      <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                        <span className="text-[15px] font-normal text-gray-900">Razón social</span>
                        <span className="font-normal text-gray-500 text-[14px] text-left leading-snug">{selectedOrder.customerData.businessName}</span>
                      </div>
                    )}
                    {selectedOrder.customerData.ruc && (
                      <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                        <span className="text-[15px] font-normal text-gray-900">RUC</span>
                        <span className="font-normal text-gray-500 text-[14px] text-left leading-snug">{selectedOrder.customerData.ruc}</span>
                      </div>
                    )}

                    
                  </div>
                </div>
              )}

              {/* Dirección de entrega Data */}
              {selectedOrder.customerData && (
                <div className="pt-4">
                  <div className="mb-4">
                    <h4 className="text-[17px] font-bold text-gray-900">Dirección de entrega</h4>
                    <p className="text-[13px] text-gray-500">Logística y ubicación</p>
                  </div>
                  <div className="space-y-0 border-t border-gray-100">
                    <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                  <span className="text-[15px] font-normal text-gray-900">Dirección</span>
                  <span className="font-normal text-gray-500 text-[14px] text-left leading-snug">
                    {selectedOrder.customerData.address}, {selectedOrder.customerData.city}
                  </span>
                </div>
                
                {selectedOrder.customerData.houseNumber && (
                  <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                    <span className="text-[15px] font-normal text-gray-900">Número de casa / Edificio</span>
                    <span className="font-normal text-gray-500 text-[14px] text-left leading-snug">{selectedOrder.customerData.houseNumber}</span>
                  </div>
                )}
                
                {selectedOrder.customerData.floor && (
                  <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                    <span className="text-[15px] font-normal text-gray-900">Piso</span>
                    <span className="font-normal text-gray-500 text-[14px] text-left leading-snug">{selectedOrder.customerData.floor}</span>
                  </div>
                )}
                
                {selectedOrder.customerData.apartment && (
                  <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                    <span className="text-[15px] font-normal text-gray-900">Departamento</span>
                    <span className="font-normal text-gray-500 text-[14px] text-left leading-snug">{selectedOrder.customerData.apartment}</span>
                  </div>
                )}
                    
                    {selectedOrder.customerData.reference && (
                      <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                        <span className="text-[15px] font-normal text-gray-900">Referencia</span>
                        <span className="font-normal text-gray-500 text-[14px] text-left leading-snug">{selectedOrder.customerData.reference}</span>
                      </div>
                    )}
                    
                    {selectedOrder.customerData.deliveryTime && (
                      <div className="flex flex-col py-3 border-b border-gray-100 gap-1">
                        <span className="text-[15px] font-normal text-gray-900">Horario de entrega</span>
                        <span className="font-normal text-gray-500 text-[14px] text-left leading-snug">{selectedOrder.customerData.deliveryTime}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Asignar Plataforma */}
              <div className="pt-4">
                <div className="mb-4">
                  <h4 className="text-[17px] font-bold text-gray-900">Asignar plataforma</h4>
                  <p className="text-[13px] text-gray-500">Gestión de envío y costos</p>
                </div>
                <div className="space-y-3">
                  <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                    <select 
                      className="w-full bg-transparent text-gray-900 text-[15px] font-medium block p-3 outline-none appearance-none cursor-pointer"
                      value={deliveryPlatform}
                      onChange={(e) => setDeliveryPlatform(e.target.value)}
                      style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%23000\' stroke-width=\'2\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' d=\'M8 9l4-4 4 4m0 6l-4 4-4-4\'/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 16px center', backgroundSize: '16px' }}
                    >
                      <option value="">Seleccionar plataforma...</option>
                      <option value="Uber">Uber</option>
                      <option value="Bolt">Bolt</option>
                      <option value="Jahapy">Jahapy</option>
                      <option value="Propio">Delivery Propio</option>
                    </select>
                  </div>
                  
                  <div className="flex gap-3">
                    <div className="flex-1">
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-[15px]">Gs</span>
                        <input
                          type="number"
                          placeholder="Precio del envío"
                          value={deliveryPrice}
                          onChange={(e) => setDeliveryPrice(e.target.value)}
                          className="w-full h-12 pl-11 pr-4 bg-white border border-gray-200 rounded-xl text-[15px] outline-none focus:border-blue-500 transition-colors"
                        />
                      </div>
                    </div>
                    
                    <div className="flex-1 bg-white border border-gray-200 rounded-xl overflow-hidden">
                      <select 
                        className="w-full bg-transparent text-gray-900 text-[15px] font-medium block p-3 outline-none appearance-none cursor-pointer"
                        value={deliveryPayer}
                        onChange={(e) => setDeliveryPayer(e.target.value)}
                        style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%23000\' stroke-width=\'2\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' d=\'M8 9l4-4 4 4m0 6l-4 4-4-4\'/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 16px center', backgroundSize: '16px' }}
                      >
                        <option value="cliente">A cargo del cliente</option>
                        <option value="empresa">A cargo de la empresa</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Estado y Acciones */}
              <div className="pt-4">
                <div className="mb-4">
                  <h4 className="text-[16px] font-bold text-gray-900">Estado del pedido</h4>
                  <p className="text-[13px] text-gray-500">Actualizar situación actual</p>
                </div>
                <div className="bg-gray-50/80 p-4 rounded-[20px] border border-gray-100">
                  <div className="bg-white border border-gray-200 rounded-xl mb-3 overflow-hidden">
                    <select 
                      className="w-full bg-transparent text-gray-900 text-[15px] font-medium block p-3 outline-none appearance-none cursor-pointer"
                      value={getStatusLabel(draftStatus)}
                      onChange={(e) => setDraftStatus(e.target.value)}
                      style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%23000\' stroke-width=\'2\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' d=\'M8 9l4-4 4 4m0 6l-4 4-4-4\'/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 16px center', backgroundSize: '16px' }}
                    >
                      <option value="Pendiente">Pendiente</option>
                      <option value="Procesando">Procesando</option>
                      <option value="Enviado">Enviado</option>
                      <option value="Entregado">Entregado</option>
                      <option value="Cancelado">Cancelado</option>
                    </select>
                  </div>
                  <Button 
                    className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium text-[15px] rounded-xl"
                    onClick={() => {
                        setPendingStatusUpdate(draftStatus);
                        setShowConfirmModal(true);
                    }}
                  >
                    Actualizar estado
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && pendingStatusUpdate && selectedOrder && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-xl animate-in zoom-in-95 duration-200">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">¿Actualizar estado?</h3>
              <p className="text-[15px] text-gray-500 mb-6">
                El pedido pasará a estar marcado como <strong>{pendingStatusUpdate}</strong>.
              </p>
              
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  className="flex-1 h-12 rounded-xl"
                  onClick={() => setShowConfirmModal(false)}
                >
                  Cancelar
                </Button>
                <Button 
                  className="flex-1 h-12 bg-blue-600 hover:bg-blue-700 rounded-xl"
                  onClick={() => {
                    const priceNum = parseFloat(deliveryPrice);
                    const updates = {
                      status: pendingStatusUpdate,
                      deliveryPlatform,
                      deliveryPrice: isNaN(priceNum) ? undefined : priceNum,
                      deliveryPayer: deliveryPayer as 'cliente' | 'empresa'
                    };
                    updateOrder(selectedOrder.id, updates);
                    setSelectedOrder({...selectedOrder, ...updates});
                    setShowConfirmModal(false);
                  }}
                >
                  Confirmar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesManager;
