import { useMemo, useState } from 'react';
import {
  Search,
  Download,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  AlertTriangle,
  ShieldCheck,
  ImageOff,
  Star,
  FileSpreadsheet,
  RotateCcw,
} from 'lucide-react';
import { toast } from 'sonner';
import { useProducts } from '@/app/context/ProductContext';
import { safeGetJSON, safeSetJSON } from '@/app/utils/safeStorage';
import { publicAsset } from '@/app/utils/publicAsset';
import {
  CHECKLIST_LABELS,
  EnrichedCatalogDocument,
  EnrichedDraftProduct,
  PublicationChecklist,
  enrichedCatalogDocument,
  formatPyg,
  isReadyToPublish,
} from '@/app/data/importedCatalogDrafts';

const STORAGE_KEY = 'woz_imported_catalog_50_drafts_v1';

type PriceFilter = 'all' | 'verified' | 'estimated' | 'rated';

interface SavedDraftOverride {
  stock?: number;
  image_url?: string | null;
  price_pyg?: number;
  status?: 'draft' | 'published';
  publication_checklist?: PublicationChecklist;
}

const buildCsvString = (items: EnrichedDraftProduct[]): string => {
  const cols: (keyof EnrichedDraftProduct)[] = [
    'id',
    'name',
    'category',
    'brand',
    'model',
    'description',
    'price_pyg',
    'price_display',
    'currency',
    'price_status',
    'price_source',
    'price_is_verified_offer',
    'rating_average',
    'rating_scale',
    'review_count',
    'rating_source_url',
    'rating_checked_at',
    'image_url',
    'image_source_url',
    'image_rights_status',
    'source_url',
    'compatibility_and_variant_warnings',
    'stock',
    'status',
    'requires_human_review',
  ];

  const escapeCell = (val: unknown) => {
    if (val === null || val === undefined) return '';
    const str = String(val);
    return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };

  return [
    cols.join(','),
    ...items.map((item) => cols.map((c) => escapeCell(item[c])).join(',')),
  ].join('\n');
};

export const ImportedCatalogDrafts = () => {
  const { addProduct } = useProducts();

  const [overrides, setOverrides] = useState<Record<string, SavedDraftOverride>>(() =>
    safeGetJSON<Record<string, SavedDraftOverride>>(STORAGE_KEY, {})
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [expandedId, setExpandedId] = useState<string | null>('WOZ-001');
  const [copiedJson, setCopiedJson] = useState(false);

  const mergedProducts: EnrichedDraftProduct[] = useMemo(() => {
    return enrichedCatalogDocument.products.map((base) => {
      const patch = overrides[base.id];
      if (!patch) return base;
      const pricePyg = patch.price_pyg ?? base.price_pyg;
      return {
        ...base,
        stock: patch.stock ?? base.stock,
        image_url: patch.image_url !== undefined ? patch.image_url : base.image_url,
        price_pyg: pricePyg,
        price_display: formatPyg(pricePyg),
        status: patch.status ?? base.status,
        publication_checklist: patch.publication_checklist ?? base.publication_checklist,
      };
    });
  }, [overrides]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(enrichedCatalogDocument.products.map((p) => p.category)));
    return ['Todas', ...unique];
  }, []);

  const summary = useMemo(() => {
    const total = mergedProducts.length;
    const verifiedPrices = mergedProducts.filter(
      (p) => p.price_status === 'verificado_comercio_py'
    ).length;
    const verifiedRatings = mergedProducts.filter(
      (p) => p.rating_average !== null && p.review_count !== null && p.rating_source_url !== null
    ).length;
    const readyCount = mergedProducts.filter((p) => isReadyToPublish(p)).length;
    const publishedCount = mergedProducts.filter((p) => p.status === 'published').length;
    return {
      total,
      drafts: total - publishedCount,
      verifiedPrices,
      estimatedPrices: total - verifiedPrices,
      verifiedRatings,
      readyCount,
      publishedCount,
    };
  }, [mergedProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mergedProducts.filter((item) => {
      if (selectedCategory !== 'Todas' && item.category !== selectedCategory) return false;
      if (priceFilter === 'verified' && item.price_status !== 'verificado_comercio_py') return false;
      if (priceFilter === 'estimated' && item.price_status !== 'estimado/no verificado') return false;
      if (
        priceFilter === 'rated' &&
        !(item.rating_average !== null && item.review_count !== null && item.rating_source_url)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.model.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [mergedProducts, searchQuery, selectedCategory, priceFilter]);

  const persistOverride = (id: string, updater: (prev: SavedDraftOverride) => SavedDraftOverride) => {
    setOverrides((prev) => {
      const next = {
        ...prev,
        [id]: updater(prev[id] ?? {}),
      };
      safeSetJSON(STORAGE_KEY, next);
      return next;
    });
  };

  const toggleCheck = (product: EnrichedDraftProduct, key: keyof PublicationChecklist) => {
    persistOverride(product.id, (prev) => {
      const baseChecklist = prev.publication_checklist ?? product.publication_checklist;
      return {
        ...prev,
        publication_checklist: {
          ...baseChecklist,
          [key]: !baseChecklist[key],
        },
      };
    });
  };

  const updateStock = (product: EnrichedDraftProduct, rawValue: string) => {
    const parsed = Math.max(0, Math.min(9999, Number.parseInt(rawValue || '0', 10) || 0));
    persistOverride(product.id, (prev) => ({
      ...prev,
      stock: parsed,
    }));
  };

  const updateImageUrl = (product: EnrichedDraftProduct, value: string) => {
    const trimmed = value.trim();
    persistOverride(product.id, (prev) => ({
      ...prev,
      image_url: trimmed.length > 0 ? trimmed : null,
    }));
  };

  const handleActivateProduct = (product: EnrichedDraftProduct) => {
    if (!isReadyToPublish(product)) {
      toast.error(
        'Completa los 7 puntos de revisión humana, asigna stock > 0 e ingresa una URL de imagen con derechos validados antes de activar.'
      );
      return;
    }

    const hasVerifiedRating =
      product.rating_average !== null &&
      product.review_count !== null &&
      Boolean(product.rating_source_url);

    try {
      addProduct({
        name: product.name,
        price: product.price_pyg,
        image: product.image_url!,
        category: product.category,
        description: `${product.description} (${product.compatibility_and_variant_warnings})`,
        stock: product.stock,
        rating: hasVerifiedRating ? product.rating_average! : 0,
        reviewsCount: hasVerifiedRating ? product.review_count! : 0,
      });

      persistOverride(product.id, (prev) => ({
        ...prev,
        status: 'published',
      }));

      toast.success(`${product.id} activado en el catálogo público con stock ${product.stock}.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'No se pudo activar el producto.');
    }
  };

  const buildCurrentDocument = (): EnrichedCatalogDocument => ({
    ...enrichedCatalogDocument,
    products: mergedProducts,
  });

  const handleDownloadJson = () => {
    const payload = JSON.stringify(buildCurrentDocument(), null, 2);
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'woz_marketplace_50_productos_enriquecido.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('JSON enriquecido (50 SKUs) descargado.');
  };

  const handleDownloadCsv = () => {
    const csv = buildCsvString(mergedProducts);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'woz_marketplace_50_productos_enriquecido.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('CSV normalizado (50 SKUs) descargado.');
  };

  const handleCopyJson = async () => {
    try {
      const payload = JSON.stringify(buildCurrentDocument(), null, 2);
      await navigator.clipboard.writeText(payload);
      setCopiedJson(true);
      toast.success('JSON completo de 50 productos copiado al portapapeles.');
      window.setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      toast.error('No se pudo copiar automáticamente; usa el botón Descargar JSON.');
    }
  };

  const handleResetReviewState = () => {
    setOverrides({});
    safeSetJSON(STORAGE_KEY, {});
    toast.success('Revisión restablecida al lote enriquecido base (50 borradores, stock 0).');
  };

  return (
    <div className="space-y-6">
      {/* Header & Export Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-slate-500">
              Paraguay · PYG · Actualizado {enrichedCatalogDocument.enriched_at}
            </p>
            <h2 className="text-xl font-bold text-[#080B14] mt-1">
              Lote importado en borrador — 50 SKUs para revisión humana
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Todos los productos se conservan con <span className="font-mono text-xs text-slate-800">status="draft"</span> y{' '}
              <span className="font-mono text-xs text-slate-800">stock=0</span>. Ningún artículo se publica ni muestra estrellas, reseñas, ofertas o imágenes sin verificación previa.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#00C923] hover:bg-[#00b01e] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              Descargar JSON
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-slate-50 border border-slate-300 text-[#080B14] text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Descargar CSV
            </button>
            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-sm font-medium transition-colors whitespace-nowrap"
            >
              {copiedJson ? <Check className="w-4 h-4 text-[#00C923]" /> : <Copy className="w-4 h-4" />}
              {copiedJson ? 'Copiado' : 'Copiar JSON'}
            </button>
            {Object.keys(overrides).length > 0 && (
              <button
                type="button"
                onClick={handleResetReviewState}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium transition-colors whitespace-nowrap"
                title="Restablecer borradores"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restablecer
              </button>
            )}
          </div>
        </div>

        {/* Clean 4-column summary strip (tabular numerals, flat hairline divider) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-5 mt-5 border-t border-slate-200">
          <div>
            <p className="text-xs text-slate-500">Borradores activos</p>
            <p className="text-2xl font-bold text-[#080B14] tabular-nums mt-0.5">
              {summary.drafts} <span className="text-sm font-normal text-slate-400">/ {summary.total}</span>
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Stock inicial 0 en lote base</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Precios verificados PY</p>
            <p className="text-2xl font-bold text-[#00C923] tabular-nums mt-0.5">
              {summary.verifiedPrices}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {summary.estimatedPrices} estimados / no verificados
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Calificaciones con fuente</p>
            <p className="text-2xl font-bold text-[#2563EB] tabular-nums mt-0.5">
              {summary.verifiedRatings}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {summary.total - summary.verifiedRatings} en null (cero inventadas)
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Imágenes con derechos</p>
            <p className="text-2xl font-bold text-[#080B14] tabular-nums mt-0.5">
              {mergedProducts.filter((p) => p.image_url !== null).length}{' '}
              <span className="text-sm font-normal text-slate-400">/ {summary.total}</span>
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {summary.readyCount} listos para publicar
            </p>
          </div>
        </div>

        {/* Active Publishing Guardrails */}
        <div className="pt-5 mt-5 border-t border-slate-200">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#080B14] mb-2">
            <ShieldCheck className="w-4 h-4 text-[#00C923] shrink-0" />
            Reglas de publicación aplicadas automáticamente
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1.5 text-xs text-slate-600">
            {enrichedCatalogDocument.important_data_policy.publication_rules.map((rule) => (
              <li key={rule} className="leading-snug">
                · {rule}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Filters & Search Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por ID (WOZ-001), nombre, marca o modelo..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-[#080B14] placeholder:text-slate-400 focus:outline-none focus:border-[#00C923]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {(
              [
                { id: 'all', label: `Todos (${summary.total})` },
                { id: 'verified', label: `Precio PY verificado (${summary.verifiedPrices})` },
                { id: 'estimated', label: `Estimado (${summary.estimatedPrices})` },
                { id: 'rated', label: `Con calificación (${summary.verifiedRatings})` },
              ] as { id: PriceFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPriceFilter(tab.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                  priceFilter === tab.id
                    ? 'bg-[#00C923] text-white border-[#00C923]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-slate-100">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                selectedCategory === cat
                  ? 'bg-[#080B14] text-white border-[#080B14]'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Draft List */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <span className="text-sm font-semibold text-[#080B14]">
            Mostrando {filteredProducts.length} de {summary.total} SKUs
          </span>
          <span className="text-xs text-slate-500">
            Haz clic en cualquier SKU para auditar fuentes, advertencias y checklist de publicación
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-slate-700">
              No hay productos que coincidan con el filtro seleccionado.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('Todas');
                setPriceFilter('all');
              }}
              className="mt-3 px-4 py-2 rounded-full text-xs font-semibold border border-slate-300 text-[#080B14] hover:bg-slate-50"
            >
              Limpiar filtros
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredProducts.map((product) => {
              const isExpanded = expandedId === product.id;
              const hasVerifiedRating =
                product.rating_average !== null &&
                product.review_count !== null &&
                Boolean(product.rating_source_url);
              const isPriceVerified = product.price_status === 'verificado_comercio_py';
              const checksCompleted = CHECKLIST_LABELS.filter(
                ({ key }) => product.publication_checklist[key]
              ).length;
              const ready = isReadyToPublish(product);

              return (
                <div key={product.id} className="bg-white">
                  {/* Compact Summary Row */}
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : product.id)}
                    className="w-full text-left px-5 py-4 hover:bg-slate-50/70 transition-colors flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-4"
                  >
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <span className="font-mono text-xs font-semibold text-slate-500 pt-0.5 shrink-0 tabular-nums">
                        {product.id}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <h3 className="text-sm font-semibold text-[#080B14] truncate">
                            {product.name}
                          </h3>
                          <span className="text-xs text-slate-500">
                            {product.brand} · {product.model}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-1">
                          <span>{product.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className={isPriceVerified ? 'text-[#00C923] font-medium' : 'text-amber-700'}>
                            {isPriceVerified ? 'Precio verificado PY' : 'Estimado / no verificado'}
                          </span>
                          <span aria-hidden="true">·</span>
                          {hasVerifiedRating ? (
                            <span className="inline-flex items-center gap-1 text-[#2563EB] font-medium tabular-nums">
                              <Star className="w-3 h-3 fill-[#2563EB] text-[#2563EB]" />
                              {product.rating_average?.toFixed(1)} ({product.review_count})
                            </span>
                          ) : (
                            <span>Sin calificación verificada</span>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>
                            {product.image_url ? 'Imagen asignada' : 'Imagen pendiente'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between lg:justify-end gap-5 shrink-0 pl-16 lg:pl-0">
                      <div className="text-left lg:text-right">
                        <p className="text-sm font-bold text-[#080B14] tabular-nums">
                          {product.price_display}
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          Stock: {product.stock} · {product.status === 'published' ? 'Publicado' : 'Borrador'}
                        </p>
                      </div>

                      <div className="text-right min-w-[76px]">
                        <p className="text-xs font-medium text-slate-700 tabular-nums">
                          {checksCompleted}/7 checks
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {product.status === 'published'
                            ? 'Activo'
                            : ready
                              ? 'Listo'
                              : 'En revisión'}
                        </p>
                      </div>

                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </div>
                  </button>

                  {/* Expanded Audit & Human Review Panel */}
                  {isExpanded && (
                    <div className="px-5 pb-6 pt-2 border-t border-slate-100 bg-white">
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-3">
                        {/* Left column: Commercial Copy, Verification Evidence & Guardrails */}
                        <div className="lg:col-span-7 space-y-4">
                          <div>
                            <p className="text-xs font-semibold text-slate-500">
                              Descripción comercial normalizada (ES)
                            </p>
                            <p className="text-sm text-[#080B14] leading-relaxed mt-1">
                              {product.description}
                            </p>
                          </div>

                          <div className="border border-amber-200 rounded-xl p-3.5 bg-white">
                            <div className="flex items-start gap-2">
                              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                              <div>
                                <p className="text-xs font-semibold text-amber-900">
                                  Advertencias de variantes y compatibilidad
                                </p>
                                <p className="text-xs text-slate-700 mt-0.5 leading-relaxed">
                                  {product.compatibility_and_variant_warnings}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Evidence Grid */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                            <div className="border border-slate-200 rounded-xl p-3.5 space-y-1.5">
                              <p className="text-xs font-semibold text-[#080B14]">
                                Verificación de precio ({product.currency})
                              </p>
                              <p className="text-sm font-bold text-[#080B14] tabular-nums">
                                {product.price_display}
                              </p>
                              <p className="text-xs text-slate-600">
                                Estado:{' '}
                                <span className={isPriceVerified ? 'text-[#00C923] font-semibold' : 'text-amber-700 font-semibold'}>
                                  {product.price_status}
                                </span>
                                {' · '}Oferta comprobada: {product.price_is_verified_offer ? 'Sí' : 'No'}
                              </p>
                              {product.price_source && (
                                <p className="text-xs text-slate-600">
                                  Referencia: {product.price_source}
                                </p>
                              )}
                              <p className="text-xs text-slate-500 leading-relaxed">
                                {product.price_verification_note}
                              </p>
                            </div>

                            <div className="border border-slate-200 rounded-xl p-3.5 space-y-1.5">
                              <p className="text-xs font-semibold text-[#080B14]">
                                Calificación y reseñas (verificado {product.rating_checked_at})
                              </p>
                              {hasVerifiedRating ? (
                                <div className="space-y-1">
                                  <p className="text-sm font-bold text-[#2563EB] tabular-nums">
                                    {product.rating_average?.toFixed(1)} / {product.rating_scale} · {product.review_count} reseñas
                                  </p>
                                  <a
                                    href={product.rating_source_url!}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs text-[#2563EB] hover:underline"
                                  >
                                    Fuente verificable
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                </div>
                              ) : (
                                <p className="text-xs font-medium text-slate-700">
                                  rating_average: null · review_count: null (no se muestran estrellas)
                                </p>
                              )}
                              <p className="text-xs text-slate-500 leading-relaxed">
                                {product.rating_status}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                Reseñas textuales: ocultas (sin texto verificable y fuente).
                              </p>
                            </div>
                          </div>

                          {/* Image Rights & Official Sources */}
                          <div className="border border-slate-200 rounded-xl p-3.5 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-[#080B14]">
                                Imagen y derechos comerciales
                              </p>
                              <span className="font-mono text-[11px] text-slate-600">
                                {product.image_rights_status}
                              </span>
                            </div>

                            {product.image_url ? (
                              <div className="flex items-center gap-3 pt-1">
                                <img
                                  src={publicAsset(product.image_url)}
                                  alt={product.name}
                                  referrerPolicy="no-referrer"
                                  className="w-16 h-16 object-contain rounded-lg border border-slate-200 bg-white p-1"
                                />
                                <p className="text-xs text-slate-600 break-all">
                                  {product.image_url}
                                </p>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2.5 text-xs text-slate-600">
                                <ImageOff className="w-4 h-4 text-slate-400 shrink-0" />
                                <span>
                                  <span className="font-mono">image_url: null</span> — No se usan imágenes de modelos similares ni fotos sin permiso comercial.
                                </span>
                              </div>
                            )}

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs pt-1">
                              <span className="text-slate-500">
                                Búsqueda exacta: <span className="text-slate-700">{product.image_search_query}</span>
                              </span>
                              {product.source_url && (
                                <a
                                  href={product.source_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[#2563EB] hover:underline font-medium"
                                >
                                  Sitio fabricante / comercio
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Right column: Human Review Gate & Activation */}
                        <div className="lg:col-span-5 border border-slate-200 rounded-xl p-4 space-y-4">
                          <div>
                            <h4 className="text-sm font-bold text-[#080B14]">
                              Checklist de revisión humana
                            </h4>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Obligatorio antes de activar inventario o publicar el SKU en Woz Marketplace.
                            </p>
                          </div>

                          <div className="space-y-2">
                            {CHECKLIST_LABELS.map(({ key, label }) => {
                              const checked = product.publication_checklist[key];
                              return (
                                <label
                                  key={key}
                                  className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none"
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleCheck(product, key)}
                                    className="w-4 h-4 rounded border-slate-300 accent-[#00C923]"
                                  />
                                  <span className={checked ? 'text-[#080B14] font-medium' : ''}>
                                    {label}
                                  </span>
                                </label>
                              );
                            })}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                            <div>
                              <label className="block text-xs font-medium text-slate-600 mb-1">
                                Stock confirmado
                              </label>
                              <input
                                type="number"
                                min={0}
                                max={9999}
                                value={product.stock}
                                onChange={(e) => updateStock(product, e.target.value)}
                                className="w-full px-3 py-2 text-sm tabular-nums bg-white border border-slate-200 rounded-lg text-[#080B14] focus:outline-none focus:border-[#00C923]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-slate-600 mb-1">
                                URL de imagen autorizada
                              </label>
                              <input
                                type="url"
                                value={product.image_url ?? ''}
                                onChange={(e) => updateImageUrl(product, e.target.value)}
                                placeholder="https://..."
                                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-[#080B14] placeholder:text-slate-400 focus:outline-none focus:border-[#00C923]"
                              />
                            </div>
                          </div>

                          <div className="pt-1">
                            <button
                              type="button"
                              disabled={!ready || product.status === 'published'}
                              onClick={() => handleActivateProduct(product)}
                              className={`w-full py-2.5 px-4 rounded-full text-sm font-semibold transition-colors ${
                                product.status === 'published'
                                  ? 'bg-slate-100 text-slate-500 cursor-not-allowed'
                                  : ready
                                    ? 'bg-[#00C923] hover:bg-[#00b01e] text-white'
                                    : 'bg-white border border-slate-200 text-slate-400 cursor-not-allowed'
                              }`}
                            >
                              {product.status === 'published'
                                ? 'SKU activado en catálogo público'
                                : ready
                                  ? 'Activar SKU en catálogo público'
                                  : 'Bloqueado: completa los 7 checks, stock > 0 e imagen'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
