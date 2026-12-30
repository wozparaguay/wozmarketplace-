import rawCatalog from './wozCatalog50Enriched.json';

export interface PublicationChecklist {
  supplier_confirmed: boolean;
  stock_confirmed: boolean;
  cost_confirmed: boolean;
  delivery_confirmed: boolean;
  warranty_confirmed: boolean;
  margin_confirmed: boolean;
  image_rights_confirmed: boolean;
}

export interface EnrichedDraftProduct {
  id: string;
  name: string;
  category: string;
  brand: string;
  model: string;
  description: string;
  price_pyg: number;
  price_display: string;
  currency: string;
  rating_average: number | null;
  rating_scale: number;
  review_count: number | null;
  review_summary: string | null;
  rating_source_url: string | null;
  rating_checked_at: string;
  rating_status: string;
  image_url: string | null;
  image_source_url: string | null;
  image_rights_status: string;
  image_search_query: string;
  source_url: string | null;
  price_status: 'verificado_comercio_py' | 'estimado/no verificado' | string;
  price_source: string | null;
  price_verification_note: string;
  price_is_verified_offer: boolean;
  compatibility_and_variant_warnings: string;
  stock: number;
  status: 'draft' | 'published';
  requires_human_review: boolean;
  publication_checklist: PublicationChecklist;
}

export interface EnrichedCatalogDocument {
  catalog_name: string;
  generated_at: string;
  enriched_at: string;
  currency: string;
  market: string;
  exchange_rate_reference: {
    usd_pyg: number;
    source: string;
    note: string;
  };
  important_data_policy: {
    ratings: string;
    images: string;
    prices: string;
    inventory: string;
    publication_rules: string[];
  };
  enrichment_summary: {
    total_skus: number;
    status_all_draft: boolean;
    stock_all_zero: boolean;
    requires_human_review_all: boolean;
    prices_verified_paraguay: number;
    prices_estimated_unverified: number;
    ratings_verified_with_source: number;
    ratings_null_unverified: number;
    skus_with_official_or_retailer_source: number;
    images_pending_rights_or_exact_photo: number;
  };
  products: EnrichedDraftProduct[];
}

export const enrichedCatalogDocument = rawCatalog as EnrichedCatalogDocument;

export const CHECKLIST_LABELS: { key: keyof PublicationChecklist; label: string }[] = [
  { key: 'supplier_confirmed', label: 'Proveedor verificado' },
  { key: 'stock_confirmed', label: 'Stock físico confirmado' },
  { key: 'cost_confirmed', label: 'Costo de compra validado' },
  { key: 'delivery_confirmed', label: 'Plazo y logística de entrega' },
  { key: 'warranty_confirmed', label: 'Garantía local confirmada' },
  { key: 'margin_confirmed', label: 'Margen comercial aprobado' },
  { key: 'image_rights_confirmed', label: 'Derechos comerciales de imagen validados' },
];

export const formatPyg = (value: number): string =>
  `Gs. ${Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;

export const isReadyToPublish = (product: EnrichedDraftProduct): boolean => {
  const checklistComplete = CHECKLIST_LABELS.every(
    ({ key }) => product.publication_checklist[key] === true
  );
  const hasValidStock = Number.isFinite(product.stock) && product.stock > 0;
  const hasAuthorizedImage = Boolean(product.image_url && product.image_url.trim().length > 0);
  return checklistComplete && hasValidStock && hasAuthorizedImage;
};
