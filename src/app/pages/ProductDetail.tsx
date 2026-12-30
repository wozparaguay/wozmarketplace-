import { useParams, useNavigate } from 'react-router';
import { useProducts } from '@/app/context/ProductContext';
import { useCountry } from '@/app/context/CountryContext';
import { Button } from '@/app/components/ui/button';
import { Card, CardContent } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Textarea } from '@/app/components/ui/textarea';
import ProductCard from '@/app/components/ProductCard';
import ProductVideosSection from '@/app/components/ProductVideosSection';
import { DeliverySelector } from '@/app/components/DeliverySelector';
import { CategoryNavBar } from '@/app/components/Header';
import { useCart } from '@/app/context/CartContext';
import {
  ShoppingCart,
  Shield,
  ArrowLeft,
  Plus,
  Minus,
  Share2,
  Star,
  Package,
  RefreshCw,
  X,
  Heart,
  MessageCircle,
  Search,
  MapPin,
  Truck,
  Camera,
  ChevronLeft,
  ChevronRight,
  CreditCard,
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { VerifiedBadge } from '@/app/components/VerifiedBadge';
import { publicAsset } from '@/app/utils/publicAsset';

interface Review {
  id: number;
  name: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
  photos?: string[];
}

const compressImageFile = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, getProductById, updateProduct } = useProducts();
  const { addToCart, toggleSavedItem, isSaved } = useCart();
  const { formatPrice, t } = useCountry();
  const [quantity, setQuantity] = useState(1);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);
  const [starFilter, setStarFilter] = useState<number | null>(null);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [showOtherShippers, setShowOtherShippers] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    setActiveImageIndex(0);
    setStarFilter(null);
    setIsDescriptionExpanded(false);
  }, [id]);

  // Refund form
  const [refundForm, setRefundForm] = useState({
    orderId: '',
    email: '',
    purchaseDate: '',
    paymentMethod: '',
    proof: null as File | null,
  });

  // Review form
  const [reviewForm, setReviewForm] = useState({
    name: '',
    orderId: '',
    rating: 0,
    comment: '',
    photos: [] as string[],
  });

  const product = getProductById(Number(id));

  // Default reviews for legacy catalog products without custom reviews
  const defaultReviews: Review[] = [
    { id: 1, name: 'Carlos Mendez', rating: 5, date: '2025-01-25', comment: 'Excelente producto, llegó muy rápido y en perfectas condiciones. Totalmente recomendado!', verified: true },
    { id: 2, name: 'María González', rating: 5, date: '2025-01-23', comment: 'Justo lo que esperaba, calidad premium y buen precio. Muy satisfecha con la compra.', verified: true },
    { id: 3, name: 'Luis Fernández', rating: 4, date: '2025-01-20', comment: 'Buen producto, aunque el envío se atrasó un poco más de lo esperado. En general muy bien.', verified: true },
    { id: 4, name: 'Ana Rodríguez', rating: 5, date: '2025-01-18', comment: 'Superó mis expectativas. La calidad es increíble y el servicio al cliente excelente.', verified: true },
    { id: 5, name: 'Jorge Benítez', rating: 5, date: '2025-01-15', comment: 'Muy contento con la compra. El producto es tal cual se describe. 100% recomendado.', verified: true },
    { id: 6, name: 'Patricia Acosta', rating: 4, date: '2025-01-12', comment: 'Buena relación calidad-precio. Funciona perfectamente, solo faltó un poco más de accesorios.', verified: true },
    { id: 7, name: 'Roberto Villalba', rating: 5, date: '2025-01-10', comment: 'Increíble! Ya es mi segunda compra en esta tienda. Siempre cumplen con lo prometido.', verified: true },
    { id: 8, name: 'Claudia Ramírez', rating: 5, date: '2025-01-08', comment: 'Entrega rápida, producto de calidad. Muy feliz con mi compra. Lo recomiendo totalmente.', verified: true },
    { id: 9, name: 'Diego López', rating: 4, date: '2025-01-05', comment: 'Buen producto en general. Cumple con lo que promete. El envío fue puntual.', verified: true },
    { id: 10, name: 'Gabriela Torres', rating: 5, date: '2025-01-02', comment: 'Excelente compra! Todo perfecto desde el pedido hasta la entrega. 5 estrellas!', verified: true },
  ];

  const reviews: Review[] = product?.reviews
    ? product.reviews
    : product && product.id <= 3
    ? defaultReviews
    : [];

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl mb-4">{t('detail.not_found')}</h1>
        <Button onClick={() => navigate('/store')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t('detail.go_home')}
        </Button>
      </div>
    );
  }

  const isLiked = isSaved(product.id);

  const handleToggleLike = () => {
    const added = toggleSavedItem(product);
    toast.success(
      added
        ? 'Guardado en tus favoritos dentro del carrito'
        : 'Eliminado de tus guardados'
    );
  };

  const relatedCarouselRef = useRef<HTMLDivElement | null>(null);

  const sameCategoryRelated = products.filter(
    (p) => p.category === product.category && p.id !== product.id
  );
  const otherRelated = products.filter(
    (p) => p.category !== product.category && p.id !== product.id
  );
  const relatedProducts = [...sameCategoryRelated, ...otherRelated].slice(0, 8);

  const scrollRelatedCarousel = (dir: 'left' | 'right') => {
    if (!relatedCarouselRef.current) return;
    relatedCarouselRef.current.scrollBy({
      left: dir === 'right' ? 290 : -290,
      behavior: 'smooth',
    });
  };

  const handleAddToCart = () => {
    addToCart(product, quantity);
    toast.success(`${quantity} ${t('detail.added')}`);
  };

  const decreaseQuantity = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  const increaseQuantity = () => {
    if (quantity < product.stock) setQuantity(quantity + 1);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: product.description,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success(t('detail.link_copied'));
    }
  };

  useEffect(() => {
    if (showRefundModal || showReviewModal) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [showRefundModal, showReviewModal]);

  const handleRefundSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!refundForm.proof) {
      toast.error('Adjunta el comprobante de compra para continuar');
      return;
    }

    const purchaseDate = new Date(refundForm.purchaseDate);
    const todayDate = new Date();
    const diffTime = Math.abs(todayDate.getTime() - purchaseDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 30) {
      toast.error(t('detail.refund_30'));
      return;
    }

    toast.success(t('detail.refund_sent'));
    setShowRefundModal(false);
    setRefundForm({
      orderId: '',
      email: '',
      purchaseDate: '',
      paymentMethod: '',
      proof: null,
    });
  };

  const handleReviewPhotosUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const remainingSlots = Math.max(0, 4 - reviewForm.photos.length);
    const filesToProcess = files.slice(0, remainingSlots);
    if (files.length > remainingSlots) {
      toast.error('Puedes adjuntar hasta 4 fotos por reseña');
    }
    try {
      const encoded = await Promise.all(filesToProcess.map(compressImageFile));
      setReviewForm((prev) => ({
        ...prev,
        photos: [...prev.photos, ...encoded].slice(0, 4),
      }));
    } catch {
      toast.error('No se pudo cargar alguna de las fotos');
    }
    e.target.value = '';
  };

  const handleRemoveReviewPhoto = (index: number) => {
    setReviewForm((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, idx) => idx !== index),
    }));
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!reviewForm.orderId) {
      toast.error(t('detail.review_id_required'));
      return;
    }

    if (reviewForm.rating === 0) {
      toast.error(t('detail.review_rating_required'));
      return;
    }

    const newReview: Review = {
      id: Date.now(),
      name: reviewForm.name.trim() || 'Cliente verificado',
      rating: reviewForm.rating,
      date: new Date().toISOString().split('T')[0],
      comment: reviewForm.comment.trim(),
      verified: true,
      photos: reviewForm.photos.length > 0 ? reviewForm.photos : undefined,
    };

    const nextReviews = [newReview, ...reviews];
    updateProduct(product.id, {
      reviews: nextReviews,
      reviewsCount: (product.reviewsCount ?? reviews.length) + 1,
    });

    toast.success(t('detail.review_thanks'));
    setShowReviewModal(false);
    setReviewForm({
      name: '',
      orderId: '',
      rating: 0,
      comment: '',
      photos: [],
    });
  };

  const filteredReviews = starFilter
    ? reviews.filter((r) => r.rating === starFilter)
    : reviews;

  const averageRating =
    product.rating ??
    (reviews.length > 0
      ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
      : 0);
  const totalReviewsCount = product.reviewsCount ?? reviews.length;
  const ratingCounts = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: reviews.filter((r) => r.rating === stars).length,
  }));

  const today = new Date().toISOString().split('T')[0];

  const isDropshipping = false;
  const vendors = ['Juan Pérez'];
  const shippers = ['Jahapy Envios', 'Mecal Muebles', 'Bolt', 'Uber', 'Delivery propio'];

  const getShipperBadgeColor = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('uber')) return 'text-gray-900';
    if (lower.includes('muv')) return 'text-orange-500';
    if (lower.includes('bolt')) return 'text-green-500';
    return 'text-blue-500';
  };

  const vendorName = product.vendorName || vendors[product.id % vendors.length];
  const shipperName = product.shippingMethod || shippers[product.id % shippers.length];
  const dropshippingExtra = `y ${(product.id * 17) % 200 + 10} personas más`;
  const galleryImages =
    product.images && product.images.length > 0 ? product.images : [product.image];
  const safeImageIndex = Math.min(activeImageIndex, galleryImages.length - 1);
  const currentGalleryImage = galleryImages[safeImageIndex] || product.image;
  const isStudioProductPhoto = currentGalleryImage.startsWith('/assets/products/');
  const wozPaymentsEnabled =
    !product.paymentMethods ||
    product.paymentMethods.some((m) => m.toLowerCase().includes('woz'));
  const displaySpecs =
    product.specs && product.specs.length > 0
      ? product.specs
      : [
          { label: 'Marca', value: product.brand || 'Original' },
          { label: 'Categoría', value: product.category },
          { label: 'Código', value: `PROD-${product.id.toString().padStart(6, '0')}` },
          { label: 'Garantía', value: '12 meses' },
        ];

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev + 1) % galleryImages.length);
  };

  return (
    <div className="bg-white min-h-screen pb-10">
      {/* ==================== MOBILE TOP HEADER + SHARED CATEGORY BAR ==================== */}
      <div className="md:hidden sticky top-0 z-10 bg-white">
        <div className="border-b border-gray-100 px-4 py-3 flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors">
            <ArrowLeft className="w-6 h-6 text-gray-700" />
          </button>
          <form
            className="flex-1 relative"
            onSubmit={(e) => {
              e.preventDefault();
              const q = (e.target as any).search.value;
              if (q) navigate(`/buscar?q=${encodeURIComponent(q)}`);
            }}
          >
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="w-5 h-5 text-gray-400" />
            </div>
            <input
              name="search"
              type="text"
              className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-full font-normal text-[15px] focus:outline-none placeholder-gray-400 focus:ring-1 focus:ring-blue-500"
              placeholder="¿Qué estas buscando?"
            />
          </form>
        </div>
        <CategoryNavBar />
      </div>

      {/* ==================== DESKTOP BREADCRUMB BAR ==================== */}
      <div className="hidden md:block bg-white border-b border-gray-200/80">
        <div className="max-w-[1320px] mx-auto px-6 py-2.5 flex items-center gap-2 text-sm text-gray-600">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-gray-700 hover:text-[#00D100] font-medium transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver</span>
          </button>
          <span className="text-gray-300">/</span>
          <button
            type="button"
            onClick={() => navigate(`/buscar?q=${encodeURIComponent(product.category)}`)}
            className="hover:text-[#00D100] hover:underline transition-colors shrink-0"
          >
            {product.category}
          </button>
          <span className="text-gray-300">/</span>
          <span className="text-gray-900 font-medium truncate">{product.name}</span>
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto px-4 md:px-6 py-6 md:py-8">
        {/* ==================== MOBILE PRODUCT DETAILS (ORIGINAL UNTOUCHED) ==================== */}
        <div className="md:hidden grid grid-cols-1 gap-8 mb-12">
          {/* Image Gallery (Mobile) */}
          <div className="relative pb-6 border-b border-gray-200">
            <div className="relative flex justify-center items-center">
              <div
                className={`relative w-full max-w-[340px] aspect-[3/4] rounded-xl overflow-hidden ${
                  isStudioProductPhoto ? 'bg-white border border-gray-100 p-5' : 'bg-gray-50'
                }`}
              >
                <img
                  src={publicAsset(currentGalleryImage)}
                  alt={`${product.name} - foto ${safeImageIndex + 1}`}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full transition-opacity duration-200 ${
                    isStudioProductPhoto ? 'object-contain' : 'object-cover'
                  }`}
                />
                <div className="absolute top-2 right-2 bg-gray-100/90 text-gray-700 px-3 py-1 rounded-full text-xs font-medium tabular-nums">
                  {safeImageIndex + 1}/{galleryImages.length}
                </div>
                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevImage}
                      aria-label="Foto anterior"
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-white transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextImage}
                      aria-label="Foto siguiente"
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-white transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
            {galleryImages.length > 1 ? (
              <div className="flex justify-center gap-2 mt-4">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={imgUrl + idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    aria-label={`Ver foto ${idx + 1}`}
                    className={`w-14 h-14 rounded-lg overflow-hidden border p-1 bg-white transition-colors ${
                      idx === safeImageIndex
                        ? 'border-blue-600 ring-1 ring-blue-600'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <img
                      src={publicAsset(imgUrl)}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex justify-center gap-2 mt-4">
                <div className="w-2 h-2 rounded-full bg-blue-600"></div>
              </div>
            )}
          </div>

          {/* Mobile Info */}
          <div className="pt-2">
            <div className="flex flex-col mb-1">
              <h1 className="text-[26px] text-gray-900 leading-tight w-full break-words">{product.name}</h1>
            </div>
            <div className="text-gray-400 text-[13px] mb-4">
              Woz marketplace | {product.category}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 mb-6">
              <button
                onClick={handleToggleLike}
                className={`w-[45px] h-[45px] rounded-full transition-all duration-300 flex items-center justify-center shrink-0 border border-gray-100 ${isLiked ? 'bg-red-50 hover:bg-red-100 active:scale-75' : 'bg-gray-50 hover:bg-gray-100 active:scale-95'}`}
              >
                <Heart className={`w-[22px] h-[22px] transition-colors duration-300 ${isLiked ? 'fill-red-500 text-red-500' : 'text-gray-800'}`} />
              </button>
              <button
                className="w-[45px] h-[45px] rounded-full bg-gray-50 hover:bg-gray-100 active:scale-95 transition-all flex items-center justify-center shrink-0 border border-gray-100"
                onClick={() => {
                  addToCart(product, 1);
                  toast.success(t('detail.add_cart'));
                }}
              >
                <ShoppingCart className="w-[22px] h-[22px] text-gray-800" />
              </button>
              <button
                className="w-[45px] h-[45px] rounded-full bg-gray-50 hover:bg-gray-100 active:scale-95 transition-all flex items-center justify-center shrink-0 border border-gray-100"
                onClick={() => navigate(`/chat/tienda/${encodeURIComponent(vendorName)}`, { state: { product } })}
              >
                <MessageCircle className="w-[22px] h-[22px] text-gray-800" />
              </button>
            </div>

            {/* Vendor logic */}
            <div className="flex flex-col text-[15px] leading-tight gap-1.5 text-[#2E5B99] w-full mb-6">
              <div className="flex items-center gap-1.5 font-medium flex-wrap">
                <span>Vendido por: {vendorName}</span>
                <VerifiedBadge className="w-4 h-4 flex-shrink-0" colorClass="text-blue-500" />
              </div>

              {isDropshipping ? (
                <span className="font-medium">y {dropshippingExtra}</span>
              ) : (
                <div className="flex flex-col gap-1 mt-0.5">
                  <div className="flex items-center gap-1.5 font-medium flex-wrap">
                    {shipperName.includes(',') ? (
                      <>
                        <span>Enviado por: {shipperName.split(',')[0]} </span>
                        <button
                          onClick={() => setShowOtherShippers(!showOtherShippers)}
                          className="text-blue-500 underline text-sm"
                        >
                          {showOtherShippers ? 'ocultar' : 'y otros'}
                        </button>
                      </>
                    ) : (
                      <span>Enviado por: {shipperName}</span>
                    )}
                    <VerifiedBadge className="w-4 h-4 flex-shrink-0" colorClass={getShipperBadgeColor(shipperName.split(',')[0])} />
                  </div>
                  {showOtherShippers && shipperName.includes(',') && (
                    <div className="text-sm text-gray-600 pl-2">
                      {shipperName.split(',').slice(1).map((method, idx) => (
                        <div key={idx}>• {method.trim()}</div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Location & Woz Payments */}
              <div className="flex items-center gap-1 mt-1 font-medium text-blue-600">
                <MapPin className="w-4 h-4" />
                <span>Asunción</span>
              </div>
              {wozPaymentsEnabled && (
                <div className="flex items-center gap-1.5 mt-0.5 text-sm font-medium text-emerald-700">
                  <CreditCard className="w-4 h-4 shrink-0" />
                  <span>Woz Payments habilitado</span>
                </div>
              )}
            </div>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-6">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-5 h-5 ${
                      star <= Math.round(averageRating) ? 'fill-[#FFC107] text-[#FFC107]' : 'text-gray-200'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-medium text-gray-600">({totalReviewsCount} reseñas)</span>
            </div>

            <div className="mb-6">
              <div className="text-4xl font-bold text-gray-900 mb-3">
                {formatPrice(product.price)}
              </div>
              <div className="text-sm text-gray-600">
                Precio incluye IVA
              </div>
            </div>

            <div className="mb-10 relative">
              <div className="flex items-center gap-2 mb-4">
                <Package className="w-6 h-6 text-gray-500" />
                <h2 className="text-xl text-gray-900">Sobre el producto</h2>
              </div>

              <div className="bg-white border border-gray-200 rounded-xl p-5 mb-8">
                <p className={`text-gray-700 leading-relaxed ${!isDescriptionExpanded ? 'line-clamp-6' : ''}`}>
                  {product.description}
                </p>
                <button
                  className="mt-3 text-blue-600 font-semibold text-sm hover:underline"
                  onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                >
                  {isDescriptionExpanded ? 'Ver menos' : 'Ver más'}
                </button>
              </div>
            </div>

            {/* Stock */}
            <div className="mb-6">
              {product.stock > 0 ? (
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    {t('detail.in_stock')}
                  </Badge>
                  <span className="text-sm text-gray-600">
                    {product.stock} {t('detail.available')}
                  </span>
                </div>
              ) : (
                <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                  {t('detail.out_stock')}
                </Badge>
              )}
            </div>

            {/* Quantity Selector */}
            <div className="mb-6">
              <label className="block text-sm font-semibold mb-4">{t('detail.quantity')}</label>
              <div className="flex items-center gap-3">
                <Button variant="outline" size="icon" onClick={decreaseQuantity} disabled={quantity <= 1}>
                  <Minus className="w-4 h-4" />
                </Button>
                <div className="w-16 text-center font-semibold text-lg">{quantity}</div>
                <Button variant="outline" size="icon" onClick={increaseQuantity} disabled={quantity >= product.stock}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Actions */}
            <div className="mb-6 space-y-3">
              <Button
                className="w-full h-12 text-base rounded-full font-medium bg-blue-600 hover:bg-blue-700 text-white"
                size="lg"
                onClick={() => {
                  handleAddToCart();
                  navigate('/checkout');
                }}
                disabled={product.stock === 0}
              >
                Comprar con Woz Pay
              </Button>

              <Button
                variant="outline"
                className="w-full h-12 text-base rounded-full font-medium border-gray-200 text-gray-700 hover:bg-gray-50"
                size="lg"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
              >
                Agregar al carrito
              </Button>
            </div>

            {/* Shipping Options */}
            <div className="mb-4">
              <div className="p-4">
                <div className="mb-4">
                  <h3 className="text-xl text-gray-900 mb-1">Opciones de entrega</h3>
                  <p className="text-sm text-gray-500">Métodos disponibles para este producto</p>
                </div>
                <DeliverySelector shipperName={shipperName} />
              </div>
            </div>

            {/* Warranty */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Shield className="w-5 h-5 text-gray-700" />
                  <h3 className="font-semibold">Garantía oficial</h3>
                </div>
                <p className="text-sm text-gray-600 mb-3">
                  Este producto cuenta con <strong>12 meses de garantía oficial</strong>.
                  Cubrimos defectos de fabricación y fallos técnicos. Si no estás satisfecho con tu compra,
                  puedes solicitar un reembolso dentro de los primeros 30 días.
                </p>
                <Button
                  className="w-full h-12 rounded-full bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={() => setShowRefundModal(true)}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Solicitar reembolso
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* ==================== DESKTOP & TABLET CLEAN OPEN 2-COLUMN LAYOUT ==================== */}
        <div className="hidden md:grid md:grid-cols-12 gap-6 lg:gap-12 items-start mb-12 pt-2">
          {/* Left Column: Clean Sticky Interactive Multi-Photo Gallery */}
          <div className="md:col-span-5 sticky top-32 space-y-3">
            <div
              className={`relative w-full max-w-[430px] mx-auto aspect-[3/4] rounded-2xl overflow-hidden ${
                isStudioProductPhoto ? 'bg-white border border-gray-100 p-6' : 'bg-gray-50/40'
              }`}
            >
              <img
                src={publicAsset(currentGalleryImage)}
                alt={`${product.name} - vista ${safeImageIndex + 1}`}
                referrerPolicy="no-referrer"
                className={`w-full h-full transition-opacity duration-200 ${
                  isStudioProductPhoto ? 'object-contain' : 'object-cover'
                }`}
              />
              <div className="absolute top-3 right-3 bg-gray-100/90 text-gray-700 px-3 py-1 rounded-full text-xs font-medium tabular-nums">
                {safeImageIndex + 1}/{galleryImages.length}
              </div>
              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    aria-label="Foto anterior"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextImage}
                    aria-label="Foto siguiente"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 border border-gray-200 flex items-center justify-center text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {galleryImages.length > 1 && (
              <div className="flex justify-center gap-2.5 max-w-[430px] mx-auto">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={imgUrl + idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    aria-label={`Seleccionar foto ${idx + 1}`}
                    className={`w-[76px] h-[76px] rounded-xl overflow-hidden border p-1.5 bg-white transition-all shrink-0 ${
                      idx === safeImageIndex
                        ? 'border-blue-600 ring-1 ring-blue-600'
                        : 'border-gray-200 hover:border-gray-300 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={publicAsset(imgUrl)}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Clean Open Product Info & Ordered Controls */}
          <div className="md:col-span-7 space-y-6 pt-1">
            {/* Title & Subtitle */}
            <div>
              <h1 className="text-[28px] lg:text-[32px] font-semibold text-gray-900 leading-tight break-words">
                {product.name}
              </h1>
              <div className="text-gray-400 text-[13px] mt-1">
                Woz marketplace | {product.category}
              </div>
            </div>

            {/* Circular Quick Action Icons (exact IMG_3024 row) */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleToggleLike}
                aria-label={isLiked ? 'Quitar de guardados' : 'Guardar con me gusta'}
                className={`w-[44px] h-[44px] rounded-full transition-colors flex items-center justify-center shrink-0 border border-gray-100 ${
                  isLiked
                    ? 'bg-red-50 hover:bg-red-100'
                    : 'bg-gray-50 hover:bg-gray-100'
                }`}
              >
                <Heart
                  className={`w-[21px] h-[21px] transition-colors ${
                    isLiked ? 'fill-red-500 text-red-500' : 'text-gray-800'
                  }`}
                />
              </button>
              <button
                type="button"
                aria-label="Agregar al carrito"
                className="w-[44px] h-[44px] rounded-full bg-gray-50 hover:bg-gray-100 transition-colors flex items-center justify-center shrink-0 border border-gray-100"
                onClick={() => {
                  addToCart(product, 1);
                  toast.success(t('detail.add_cart'));
                }}
              >
                <ShoppingCart className="w-[21px] h-[21px] text-gray-800" />
              </button>
              <button
                type="button"
                aria-label="Chatear con vendedor"
                className="w-[44px] h-[44px] rounded-full bg-gray-50 hover:bg-gray-100 transition-colors flex items-center justify-center shrink-0 border border-gray-100"
                onClick={() =>
                  navigate(`/chat/tienda/${encodeURIComponent(vendorName)}`, {
                    state: { product },
                  })
                }
              >
                <MessageCircle className="w-[21px] h-[21px] text-gray-800" />
              </button>
              <button
                type="button"
                aria-label="Compartir producto"
                onClick={handleShare}
                className="w-[44px] h-[44px] rounded-full bg-gray-50 hover:bg-gray-100 transition-colors flex items-center justify-center shrink-0 border border-gray-100"
              >
                <Share2 className="w-[19px] h-[19px] text-gray-700" />
              </button>
            </div>

            {/* Vendor, Shipping & Location (clean open typography, no ugly boxes) */}
            <div className="flex flex-col text-[15px] leading-snug gap-1.5 text-[#2E5B99]">
              <div className="flex items-center gap-1.5 font-medium flex-wrap">
                <span>Vendido por: {vendorName}</span>
                <VerifiedBadge className="w-4 h-4 shrink-0" colorClass="text-blue-500" />
              </div>

              <div className="flex items-center gap-1.5 font-medium flex-wrap">
                <span>Enviado por: {shipperName.split(',')[0]}</span>
                <VerifiedBadge
                  className="w-4 h-4 shrink-0"
                  colorClass={getShipperBadgeColor(shipperName.split(',')[0])}
                />
              </div>

              <div className="flex items-center gap-1.5 mt-0.5 font-medium text-blue-600 text-sm">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>Asunción</span>
              </div>

              {wozPaymentsEnabled && (
                <div className="flex items-center gap-1.5 mt-0.5 text-sm font-medium text-emerald-700">
                  <CreditCard className="w-4 h-4 shrink-0" />
                  <span>Woz Payments habilitado · Tarjetas y transferencia</span>
                </div>
              )}
            </div>

            {/* Rating */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-5 h-5 ${
                      star <= Math.round(averageRating)
                        ? 'fill-[#FFC107] text-[#FFC107]'
                        : 'text-gray-200'
                    }`}
                  />
                ))}
              </div>
              <a
                href="#resenas-producto"
                className="text-sm font-medium text-gray-600 hover:text-blue-600 hover:underline"
              >
                ({totalReviewsCount} reseñas)
              </a>
              {reviews.length > 0 && (
                <span className="text-xs text-green-700 font-medium">
                  · {reviews.length} comentarios positivos
                </span>
              )}
            </div>

            {/* Price */}
            <div>
              <div className="text-4xl font-bold text-gray-900 tabular-nums leading-tight">
                {formatPrice(product.price)}
              </div>
              <div className="text-sm text-gray-500 mt-1">Precio incluye IVA</div>
            </div>

            {/* Stock + Quantity + Compact Action Buttons (well-ordered, not stretched) */}
            <div className="space-y-4 pt-2 border-t border-gray-100">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  {product.stock > 0 ? (
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        {t('detail.in_stock')}
                      </Badge>
                      <span className="text-sm text-gray-600">
                        {product.stock} {t('detail.available')}
                      </span>
                    </div>
                  ) : (
                    <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                      {t('detail.out_stock')}
                    </Badge>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-gray-700">{t('detail.quantity')}</span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9 rounded-lg"
                      onClick={decreaseQuantity}
                      disabled={quantity <= 1}
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </Button>
                    <div className="w-9 text-center font-semibold text-base tabular-nums">
                      {quantity}
                    </div>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9 rounded-lg"
                      onClick={increaseQuantity}
                      disabled={quantity >= product.stock}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  className="h-11 px-7 text-sm rounded-full font-semibold bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={() => {
                    handleAddToCart();
                    navigate('/checkout');
                  }}
                  disabled={product.stock === 0}
                >
                  Comprar con Woz Pay
                </Button>

                <Button
                  variant="outline"
                  className="h-11 px-6 text-sm rounded-full font-semibold border-gray-300 text-gray-800 hover:bg-gray-50"
                  onClick={handleAddToCart}
                  disabled={product.stock === 0}
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Agregar al carrito
                </Button>

                <button
                  type="button"
                  onClick={handleToggleLike}
                  className={`h-11 px-4 rounded-full border text-sm font-medium inline-flex items-center gap-2 transition-colors ${
                    isLiked
                      ? 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100/70'
                      : 'bg-white border-gray-300 text-gray-700 hover:bg-red-50/50 hover:border-red-200 hover:text-red-600'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isLiked ? 'fill-red-500 text-red-500' : 'text-red-500'}`} />
                  <span>{isLiked ? 'Guardado' : 'Guardar'}</span>
                </button>
              </div>
            </div>

            {/* Sobre el producto */}
            <div className="pt-2">
              <div className="flex items-center gap-2 mb-3">
                <Package className="w-5 h-5 text-gray-500" />
                <h2 className="text-lg font-semibold text-gray-900">Sobre el producto</h2>
              </div>
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-none">
                <p className={`text-sm text-gray-700 leading-relaxed ${!isDescriptionExpanded ? 'line-clamp-5' : ''}`}>
                  {product.description}
                </p>
                {product.description.length > 180 && (
                  <button
                    type="button"
                    className="mt-3 text-blue-600 font-semibold text-sm hover:underline"
                    onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                  >
                    {isDescriptionExpanded ? 'Ver menos' : 'Ver más'}
                  </button>
                )}
              </div>
            </div>

            {/* Opciones de entrega & Garantía oficial — compact matching cards, zero empty gaps */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-100 items-stretch">
              <div className="border border-gray-200 rounded-xl p-4 bg-white shadow-none flex flex-col">
                <div className="flex items-center gap-2 mb-1.5">
                  <Truck className="w-4 h-4 text-gray-700 shrink-0" />
                  <h3 className="text-sm font-semibold text-gray-900">Opciones de entrega</h3>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed mb-3">
                  Métodos disponibles para este producto
                </p>
                <DeliverySelector shipperName={shipperName} variant="carousel" />
              </div>

              <div className="border border-gray-200 rounded-xl p-4 bg-white shadow-none flex flex-col">
                <div className="flex items-center gap-2 mb-1.5">
                  <Shield className="w-4 h-4 text-gray-700 shrink-0" />
                  <h3 className="text-sm font-semibold text-gray-900">Garantía oficial</h3>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed mb-3.5">
                  Este producto cuenta con <strong>12 meses de garantía oficial</strong>. Cubrimos defectos de fabricación y fallos técnicos, con solicitud de reembolso dentro de los primeros 30 días.
                </p>
                <div className="mt-auto">
                  <button
                    type="button"
                    onClick={() => setShowRefundModal(true)}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Solicitar reembolso</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Especificaciones (Desktop) — rich structured technical sheet */}
            <div className="border border-gray-200 rounded-xl p-5 bg-white shadow-none">
              <h3 className="text-sm font-semibold text-gray-900 mb-3.5">Características y especificaciones</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 text-sm">
                {displaySpecs.map((spec, idx) => (
                  <div
                    key={spec.label + idx}
                    className="flex justify-between items-start gap-3 border-b border-gray-100 pb-2"
                  >
                    <span className="font-medium text-gray-500 shrink-0">{spec.label}</span>
                    <span className="font-semibold text-gray-900 text-right leading-snug">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Specifications Card (Mobile only) */}
        <Card className="md:hidden mb-10 border-gray-200 shadow-none">
          <CardContent className="p-5">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Características y especificaciones</h2>
            <div className="grid grid-cols-1 gap-y-3 text-sm">
              {displaySpecs.map((spec, idx) => (
                <div
                  key={spec.label + idx}
                  className="flex justify-between items-start gap-3 border-b border-gray-100 pb-2 last:border-b-0 last:pb-0"
                >
                  <span className="font-semibold text-gray-700 shrink-0">{spec.label}</span>
                  <span className="text-gray-600 text-right leading-snug">{spec.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Product Videos Showcase — rendered ONLY when this product has videos */}
        {product.videos && product.videos.length > 0 && (
          <ProductVideosSection product={product} allProducts={products} />
        )}

        {/* Reviews Section — Open borderless layout, compact proportional summary + reviews stream */}
        <section id="resenas-producto" className="mb-12 pt-6 border-t border-gray-200 scroll-mt-32">
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-6">{t('detail.reviews')}</h2>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Compact Rating Summary (clears full sticky desktop header cleanly) */}
            <div className="md:col-span-4 md:sticky md:top-32 space-y-5">
              <div className="flex items-center gap-4">
                <div className="text-5xl font-bold text-gray-900 tracking-tight leading-none tabular-nums">
                  {averageRating.toFixed(1)}
                </div>
                <div>
                  <div className="flex items-center gap-0.5 mb-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= Math.round(averageRating)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="text-xs text-gray-600">
                    {totalReviewsCount} {t('detail.reviews').toLowerCase()}
                  </div>
                  {reviews.length > 0 && (
                    <div className="text-xs text-green-700 font-medium mt-0.5">
                      {reviews.length} comentarios positivos
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2 max-w-sm">
                {ratingCounts.map(({ stars, count }) => (
                  <div key={stars} className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setStarFilter(starFilter === stars ? null : stars)}
                      className={`text-xs font-medium w-9 text-left hover:text-blue-600 flex items-center gap-1 shrink-0 ${
                        starFilter === stars ? 'text-blue-600 font-semibold' : 'text-gray-700'
                      }`}
                    >
                      {stars} <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    </button>
                    <div className="flex-1 bg-gray-200 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-yellow-400 h-2.5 rounded-full transition-all"
                        style={{
                          width: `${reviews.length > 0 ? (count / reviews.length) * 100 : 0}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs text-gray-500 w-6 text-right tabular-nums shrink-0">
                      {count}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-1">
                <Button
                  onClick={() => setShowReviewModal(true)}
                  className="w-full sm:w-auto md:w-full max-w-xs h-11 px-6 rounded-full font-semibold text-sm"
                  style={{ background: '#EFB810', color: '#ffffff' }}
                >
                  {t('detail.write_review')}
                </Button>
              </div>
            </div>

            {/* Open Reviews List */}
            <div className="md:col-span-8">
              {starFilter && (
                <div className="mb-4 flex items-center justify-between bg-blue-50 px-3.5 py-2.5 rounded-xl">
                  <span className="text-xs sm:text-sm font-medium text-blue-900">
                    Mostrando evaluaciones de {starFilter} estrellas
                  </span>
                  <Button variant="ghost" size="sm" onClick={() => setStarFilter(null)}>
                    Limpiar filtro
                  </Button>
                </div>
              )}

              <div className="divide-y divide-gray-200">
                {filteredReviews.map((review) => (
                  <div key={review.id} className="py-4 first:pt-0">
                    <div className="flex flex-col mb-1.5">
                      <div className="font-semibold text-sm text-gray-900">{review.name}</div>
                      {review.verified && (
                        <div className="flex items-center gap-1 mt-0.5">
                          <span className="text-blue-600 text-xs font-semibold">Compra verificada</span>
                          <VerifiedBadge
                            className="w-3.5 h-3.5 flex-shrink-0"
                            colorClass="text-blue-500"
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3.5 h-3.5 ${
                              star <= review.rating
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-gray-500">{review.date}</span>
                    </div>
                    <p className="text-gray-700 text-sm leading-relaxed">{review.comment}</p>

                    {review.photos && review.photos.length > 0 && (
                      <div className="flex flex-wrap gap-2.5 mt-3">
                        {review.photos.map((photo, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setLightboxPhoto(photo)}
                            className="w-20 h-20 rounded-lg overflow-hidden border border-gray-200 hover:border-blue-400 transition-colors bg-gray-50"
                          >
                            <img
                              src={publicAsset(photo)}
                              alt={`Foto de reseña de ${review.name}`}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Related Products — Horizontal One-by-One Carousel */}
        {relatedProducts.length > 0 && (
          <section className="pb-2">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                {t('detail.related')}
              </h2>
              {relatedProducts.length > 1 && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => scrollRelatedCarousel('left')}
                    aria-label="Producto relacionado anterior"
                    className="w-8 h-8 rounded-full bg-white border border-gray-200 hover:bg-gray-50 flex items-center justify-center text-gray-700 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollRelatedCarousel('right')}
                    aria-label="Siguiente producto relacionado"
                    className="w-8 h-8 rounded-full bg-white border border-gray-200 hover:bg-gray-50 flex items-center justify-center text-gray-700 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div
              ref={relatedCarouselRef}
              className="flex items-stretch gap-3.5 sm:gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-1"
            >
              {relatedProducts.map((relatedProduct) => (
                <div
                  key={relatedProduct.id}
                  className="snap-start shrink-0 w-[250px] sm:w-[265px] lg:w-[280px] flex"
                >
                  <ProductCard product={relatedProduct} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Full-Screen Refund Request Modal — Clean, Sober, Shadow-Free */}
      {showRefundModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="refund-modal-title"
          className="fixed inset-0 z-[80] bg-white flex flex-col"
        >
          {/* Sticky Top Bar */}
          <div className="h-14 border-b border-gray-200 bg-white px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <h2 id="refund-modal-title" className="text-base font-semibold text-gray-900 truncate">
                {t('detail.refund_title')}
              </h2>
              <p className="text-[11px] text-gray-500 truncate">{product.name}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowRefundModal(false)}
              aria-label="Cerrar ventana"
              className="w-9 h-9 rounded-full hover:bg-gray-100 text-gray-600 flex items-center justify-center shrink-0 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Form Body */}
          <form onSubmit={handleRefundSubmit} className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5">
              <div className="max-w-lg mx-auto w-full space-y-4">
                {/* Compact Product Summary Box */}
                <div className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 bg-gray-50/60">
                  <img
                    src={publicAsset(product.image)}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-lg object-cover bg-white border border-gray-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-gray-900 truncate">{product.name}</div>
                    <div className="text-[11px] text-gray-500 mt-0.5">Fecha de solicitud: {today}</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <Label className="text-xs font-medium text-gray-700">Fecha de compra *</Label>
                    <Input
                      type="date"
                      max={today}
                      value={refundForm.purchaseDate}
                      onChange={(e) => setRefundForm({ ...refundForm, purchaseDate: e.target.value })}
                      className="h-10 rounded-lg border-gray-200 bg-white text-sm shadow-none focus-visible:ring-0 focus-visible:border-gray-900"
                      required
                    />
                    <p className="text-[11px] text-gray-500">Dentro de los primeros 30 días</p>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-medium text-gray-700">ID de compra *</Label>
                    <Input
                      placeholder="Ej: WOZ-2025-12345"
                      value={refundForm.orderId}
                      onChange={(e) => setRefundForm({ ...refundForm, orderId: e.target.value })}
                      className="h-10 rounded-lg border-gray-200 bg-white text-sm shadow-none focus-visible:ring-0 focus-visible:border-gray-900"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-medium text-gray-700">Correo electrónico *</Label>
                  <Input
                    type="email"
                    placeholder="tu@email.com"
                    value={refundForm.email}
                    onChange={(e) => setRefundForm({ ...refundForm, email: e.target.value })}
                    className="h-10 rounded-lg border-gray-200 bg-white text-sm shadow-none focus-visible:ring-0 focus-visible:border-gray-900"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-medium text-gray-700">Método de pago usado *</Label>
                  <select
                    className="w-full h-10 border border-gray-200 rounded-lg px-3 bg-white text-sm text-gray-900 outline-none focus:border-gray-900"
                    value={refundForm.paymentMethod}
                    onChange={(e) => setRefundForm({ ...refundForm, paymentMethod: e.target.value })}
                    required
                  >
                    <option value="">Seleccione un método</option>
                    <option value="woz-pay">Woz Pay</option>
                    <option value="transferencia">Transferencia bancaria</option>
                    <option value="efectivo">Efectivo</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-medium text-gray-700">Comprobante de compra *</Label>
                  <label className="flex items-center justify-between gap-3 w-full px-3.5 py-3 border border-dashed border-gray-300 rounded-xl bg-gray-50/60 hover:bg-gray-100/70 cursor-pointer transition-colors">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Camera className="w-4 h-4 text-gray-500 shrink-0" />
                      <span className="text-xs text-gray-700 truncate">
                        {refundForm.proof ? refundForm.proof.name : 'Adjuntar imagen o PDF del comprobante'}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-blue-600 shrink-0">
                      {refundForm.proof ? 'Cambiar' : 'Subir'}
                    </span>
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={(e) => setRefundForm({ ...refundForm, proof: e.target.files?.[0] || null })}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="border border-gray-200 bg-gray-50/70 rounded-xl p-3.5">
                  <p className="text-xs text-gray-600 leading-relaxed">
                    <strong className="text-gray-900 font-semibold">Seguimiento:</strong> Recibirás un correo electrónico con el número de seguimiento de tu solicitud. El proceso toma entre 5 y 10 días hábiles.
                  </p>
                </div>
              </div>
            </div>

            {/* Sticky Bottom Bar */}
            <div className="border-t border-gray-200 bg-white px-4 sm:px-6 py-3.5 shrink-0">
              <div className="max-w-lg mx-auto w-full flex items-center justify-end gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 px-4 rounded-lg border-gray-200 text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-none"
                  onClick={() => setShowRefundModal(false)}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="flex-1 sm:flex-none h-10 px-5 rounded-lg text-xs sm:text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white shadow-none"
                >
                  Enviar solicitud
                </Button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Full-Screen Review Modal with Photo Upload — Clean, Sober, Shadow-Free */}
      {showReviewModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          className="fixed inset-0 z-[80] bg-white flex flex-col"
        >
          {/* Sticky Top Bar */}
          <div className="h-14 border-b border-gray-200 bg-white px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <h2 id="review-modal-title" className="text-base font-semibold text-gray-900 truncate">
                {t('detail.review_title')}
              </h2>
              <p className="text-[11px] text-gray-500 truncate">{product.name}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowReviewModal(false)}
              aria-label="Cerrar ventana"
              className="w-9 h-9 rounded-full hover:bg-gray-100 text-gray-600 flex items-center justify-center shrink-0 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Form Body */}
          <form onSubmit={handleReviewSubmit} className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5">
              <div className="max-w-lg mx-auto w-full space-y-4">
                {/* Product Context */}
                <div className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 bg-gray-50/60">
                  <img
                    src={publicAsset(product.image)}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-lg object-cover bg-white border border-gray-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-gray-900 truncate">{product.name}</div>
                    <div className="text-[11px] text-gray-500 mt-0.5">
                      Solo clientes verificados pueden publicar evaluaciones
                    </div>
                  </div>
                </div>

                {/* Rating Picker */}
                <div className="border border-gray-200 rounded-xl p-4 bg-white text-center space-y-2.5">
                  <Label className="text-xs font-medium text-gray-700 block">
                    ¿Qué te pareció el producto? *
                  </Label>
                  <div className="flex justify-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                        className="p-1 transition-transform active:scale-95"
                        aria-label={`${star} estrellas`}
                      >
                        <Star
                          className={`w-7 h-7 transition-colors ${
                            star <= reviewForm.rating
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-gray-200 hover:text-yellow-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-gray-500">
                    {reviewForm.rating === 0
                      ? 'Selecciona una calificación'
                      : ['', 'Muy malo', 'Regular', 'Bueno', 'Muy bueno', 'Excelente'][reviewForm.rating]}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <Label className="text-xs font-medium text-gray-700">Tu nombre</Label>
                    <Input
                      placeholder="Ej: María López"
                      value={reviewForm.name}
                      onChange={(e) => setReviewForm({ ...reviewForm, name: e.target.value })}
                      className="h-10 rounded-lg border-gray-200 bg-white text-sm shadow-none focus-visible:ring-0 focus-visible:border-gray-900"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs font-medium text-gray-700">ID de compra *</Label>
                    <Input
                      placeholder="Ej: WOZ-2025-12345"
                      value={reviewForm.orderId}
                      onChange={(e) => setReviewForm({ ...reviewForm, orderId: e.target.value })}
                      className="h-10 rounded-lg border-gray-200 bg-white text-sm shadow-none focus-visible:ring-0 focus-visible:border-gray-900"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-medium text-gray-700">Tu opinión *</Label>
                  <Textarea
                    placeholder="Cuéntanos sobre tu experiencia con este producto..."
                    rows={4}
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    className="resize-none rounded-lg border-gray-200 bg-white text-sm shadow-none focus-visible:ring-0 focus-visible:border-gray-900"
                    required
                  />
                </div>

                {/* Photo Attachment */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-medium text-gray-700">Agregar fotos (opcional)</Label>
                    <span className="text-[11px] text-gray-400 tabular-nums">{reviewForm.photos.length}/4 fotos</span>
                  </div>
                  <label className="flex items-center justify-center gap-2 w-full py-3 px-4 border border-dashed border-gray-300 rounded-xl bg-gray-50/60 hover:bg-gray-100/70 cursor-pointer transition-colors text-xs font-medium text-gray-700">
                    <Camera className="w-4 h-4 text-gray-500" />
                    <span>Subir fotos del producto recibido</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleReviewPhotosUpload}
                      className="hidden"
                      disabled={reviewForm.photos.length >= 4}
                    />
                  </label>

                  {reviewForm.photos.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {reviewForm.photos.map((photo, index) => (
                        <div key={index} className="relative w-16 h-16 rounded-lg overflow-hidden border border-gray-200">
                          <img src={publicAsset(photo)} alt={`Adjunto ${index + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => handleRemoveReviewPhoto(index)}
                            aria-label="Quitar foto"
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Sticky Bottom Bar */}
            <div className="border-t border-gray-200 bg-white px-4 sm:px-6 py-3.5 shrink-0">
              <div className="max-w-lg mx-auto w-full flex items-center justify-end gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 px-4 rounded-lg border-gray-200 text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-none"
                  onClick={() => setShowReviewModal(false)}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="flex-1 sm:flex-none h-10 px-5 rounded-lg text-xs sm:text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white shadow-none"
                >
                  Publicar evaluación
                </Button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Review Photo Lightbox */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-[70] bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxPhoto(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxPhoto}
            alt="Foto de reseña"
            className="max-w-full max-h-[85vh] rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export default ProductDetail;