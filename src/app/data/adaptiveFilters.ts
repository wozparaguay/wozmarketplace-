import { Product } from '@/app/context/CartContext';

export type DynamicFilterControlType = 'checkbox' | 'color' | 'grid';

export interface ColorOption {
  label: string;
  hex: string;
  isMulti?: boolean;
  border?: boolean;
}

export interface DynamicFilterGroup {
  id: string;
  title: string;
  type: DynamicFilterControlType;
  options?: string[];
  colors?: ColorOption[];
  initialVisibleCount?: number;
  attributeKey?: string;
}

export interface AdaptiveFilterProfile {
  id: string;
  label: string;
  description: string;
  keywords: string[];
  groups: DynamicFilterGroup[];
}

export interface MarketplaceFilterState {
  // Fixed default filters
  dealsOnly: boolean;
  offerDay: boolean;
  clearance: boolean;
  freeShipping: boolean;
  deliveryToday: boolean;
  deliveryTomorrow: boolean;
  shippers: string[];
  conditions: ('new' | 'used' | 'refurbished')[];
  minPrice: number;
  maxPrice: number;
  minRating: number | null;
  verifiedSellerOnly: boolean;
  codAvailable: boolean;
  wozPayInstallments: boolean;
  withVideoOnly: boolean;
  inStockOnly: boolean;
  // Variable dynamic filters keyed by group.id
  dynamicSelections: Record<string, string[]>;
}

export const MAX_PRICE_CEILING = 5000000;

export const INITIAL_FILTER_STATE: MarketplaceFilterState = {
  dealsOnly: false,
  offerDay: false,
  clearance: false,
  freeShipping: false,
  deliveryToday: false,
  deliveryTomorrow: false,
  shippers: [],
  conditions: [],
  minPrice: 0,
  maxPrice: MAX_PRICE_CEILING,
  minRating: null,
  verifiedSellerOnly: false,
  codAvailable: false,
  wozPayInstallments: false,
  withVideoOnly: false,
  inStockOnly: false,
  dynamicSelections: {},
};

export const COMMON_COLOR_SWATCHES: ColorOption[] = [
  { label: 'Negro', hex: '#18181b' },
  { label: 'Blanco', hex: '#ffffff', border: true },
  { label: 'Multicolor', hex: '#2563eb', isMulti: true },
  { label: 'Gris', hex: '#9ca3af' },
  { label: 'Marrón', hex: '#6b4c43' },
  { label: 'Beige', hex: '#c7bd9d' },
  { label: 'Rojo', hex: '#b91c1c' },
  { label: 'Rosa', hex: '#fbcfe8' },
  { label: 'Naranja', hex: '#fb923c' },
  { label: 'Amarillo', hex: '#fde047' },
  { label: 'Crema', hex: '#fef9c3', border: true },
  { label: 'Verde', hex: '#4ade80' },
  { label: 'Azul marino', hex: '#1e3a5f' },
  { label: 'Violeta', hex: '#9333ea' },
  { label: 'Dorado', hex: '#d4af37' },
  { label: 'Plateado', hex: '#e5e7eb', border: true },
];

export const ADAPTIVE_FILTER_PROFILES: AdaptiveFilterProfile[] = [
  {
    id: 'calzados',
    label: 'Calzados y zapatillas',
    description: 'Filtros especializados para calzado deportivo, urbano y formal',
    keywords: [
      'calzado', 'calzados', 'zapato', 'zapatos', 'zapatilla', 'zapatillas',
      'champion', 'championes', 'champión', 'tenis', 'bota', 'botas', 'botín',
      'sandalia', 'sandalias', 'nike', 'adidas', 'jordan', 'new balance',
      'vans', 'reebok', 'puma', 'under armour', 'running', 'mocasín',
    ],
    groups: [
      {
        id: 'genero',
        title: 'Género',
        type: 'checkbox',
        options: ['Hombre', 'Mujer', 'Niños', 'Niñas', 'Bebés', 'Unisex'],
      },
      {
        id: 'marcas',
        title: 'Marcas',
        type: 'checkbox',
        initialVisibleCount: 7,
        options: [
          'NIKE', 'New Balance', 'adidas', 'Under Armour', 'Vans', 'Reebok',
          'Project Cloud', 'Puma', 'Jordan', 'Converse', 'Skechers', 'Asics',
        ],
      },
      {
        id: 'modaWoz',
        title: 'Moda en Woz',
        type: 'checkbox',
        options: ['Marcas premium', 'Las mejores marcas', 'Edición limitada'],
      },
      {
        id: 'color',
        title: 'Color',
        type: 'color',
        colors: COMMON_COLOR_SWATCHES,
      },
      {
        id: 'tallaCalzado',
        title: 'Talla de calzado (PY / EU)',
        type: 'grid',
        options: ['34', '35', '36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46'],
      },
      {
        id: 'anchoCalzado',
        title: 'Ancho del calzado',
        type: 'checkbox',
        options: ['XX-Estrecho', 'X-Estrecho', 'Estrecho', 'Mediano', 'Ancho', 'Ancho X', 'Ancho XX'],
      },
      {
        id: 'materialExterior',
        title: 'Material exterior',
        type: 'checkbox',
        options: ['Cuero genuino', 'Malla transpirable', 'Lona', 'Sintético', 'Gamuza', 'Tejido knit'],
      },
      {
        id: 'usoCalzado',
        title: 'Tipo de uso',
        type: 'checkbox',
        options: ['Urbano / Casual', 'Running', 'Gimnasio', 'Fútbol', 'Trail / Trekking', 'Formal'],
      },
    ],
  },
  {
    id: 'iphone',
    label: 'iPhone y smartphones',
    description: 'Filtros técnicos de almacenamiento, modelo, batería y red',
    keywords: [
      'iphone', 'celular', 'celulares', 'smartphone', 'smartphones', 'samsung',
      'galaxy', 'xiaomi', 'redmi', 'motorola', 'apple', 'teléfono', 'telefono',
      'pro max', 'pixel', 'android', 'ios',
    ],
    groups: [
      {
        id: 'modeloSmartphone',
        title: 'Modelo',
        type: 'checkbox',
        initialVisibleCount: 6,
        options: [
          'iPhone 16 Pro Max', 'iPhone 16 Pro', 'iPhone 16', 'iPhone 15 Pro Max',
          'iPhone 15', 'iPhone 14', 'iPhone 13', 'Samsung S24 Ultra', 'Xiaomi 14',
        ],
      },
      {
        id: 'almacenamiento',
        title: 'Almacenamiento interno',
        type: 'grid',
        options: ['64 GB', '128 GB', '256 GB', '512 GB', '1 TB'],
      },
      {
        id: 'ram',
        title: 'Memoria RAM',
        type: 'grid',
        options: ['4 GB', '6 GB', '8 GB', '12 GB', '16 GB'],
      },
      {
        id: 'color',
        title: 'Color',
        type: 'color',
        colors: [
          { label: 'Titanio negro', hex: '#1c1c1e' },
          { label: 'Titanio natural', hex: '#a6a29a' },
          { label: 'Titanio desierto', hex: '#d4be9e' },
          { label: 'Blanco', hex: '#f8fafc', border: true },
          { label: 'Azul marino', hex: '#1e3a5f' },
          { label: 'Rosa', hex: '#f9a8d4' },
          { label: 'Verde', hex: '#86efac' },
        ],
      },
      {
        id: 'bateria',
        title: 'Estado de batería',
        type: 'checkbox',
        options: ['100% (Nuevo sellado)', '95% a 99%', '90% a 94%', '85% a 89%'],
      },
      {
        id: 'redSim',
        title: 'Red y conectividad SIM',
        type: 'checkbox',
        options: ['5G liberado', 'eSIM + Nano SIM', 'Dual SIM físico', 'Libre de fábrica'],
      },
      {
        id: 'incluyeCaja',
        title: 'Incluye en caja',
        type: 'checkbox',
        options: ['Caja sellada original', 'Cable USB-C original', 'Cargador original', 'Garantía oficial'],
      },
    ],
  },
  {
    id: 'cases',
    label: 'Cases, fundas y accesorios',
    description: 'Filtros por compatibilidad, protección MagSafe y materiales',
    keywords: [
      'case', 'cases', 'funda', 'fundas', 'estuche', 'estuches', 'carcasa',
      'magsafe', 'protector', 'vidrio templado', 'cover', 'bumper', 'airpods',
    ],
    groups: [
      {
        id: 'compatibilidad',
        title: 'Compatibilidad de modelo',
        type: 'checkbox',
        initialVisibleCount: 6,
        options: [
          'iPhone 16 Series', 'iPhone 15 Series', 'iPhone 14 Series',
          'iPhone 13 Series', 'Samsung Galaxy S24 / S23', 'Xiaomi Redmi', 'AirPods',
        ],
      },
      {
        id: 'materialCase',
        title: 'Material',
        type: 'checkbox',
        options: [
          'Silicona líquida', 'Policarbonato rígido', 'Cuero sintético',
          'Fibra de carbono', 'TPU transparente anti-amarilleo', 'Kevlar',
        ],
      },
      {
        id: 'proteccionCase',
        title: 'Protección y funciones',
        type: 'checkbox',
        options: [
          'Compatible con MagSafe', 'Antigolpes grado militar', 'Con soporte (Kickstand)',
          'Con tarjetero magnético', 'Borde elevado para cámara', 'Resistente al agua',
        ],
      },
      {
        id: 'color',
        title: 'Color',
        type: 'color',
        colors: COMMON_COLOR_SWATCHES.slice(0, 12),
      },
      {
        id: 'acabadoCase',
        title: 'Acabado',
        type: 'checkbox',
        options: ['Mate suave', 'Transparente cristal', 'Brillante', 'Texturizado antideslizante'],
      },
    ],
  },
  {
    id: 'lentes',
    label: 'Lentes y Smartglass',
    description: 'Filtros para lentes inteligentes, de sol y protección visual',
    keywords: [
      'lente', 'lentes', 'smartglass', 'gafa', 'gafas', 'anteojo', 'anteojos',
      'ray-ban', 'polarizado', 'sol', 'óptico', 'optico', 'uv400', 'armazón',
    ],
    groups: [
      {
        id: 'tipoLente',
        title: 'Tipo de lente',
        type: 'checkbox',
        attributeKey: 'tipoLente',
        options: [
          'Lentes inteligentes (Smartglass)', 'Lentes de sol', 'Filtro luz azul',
          'Deportivos', 'Ópticos / Receta', 'Lectura',
        ],
      },
      {
        id: 'funciones',
        title: 'Funciones inteligentes',
        type: 'checkbox',
        attributeKey: 'funciones',
        options: [
          'Audio direccional Bluetooth', 'Micrófono manos libres', 'Control táctil',
          'Asistente de voz', 'Cámara integrada',
        ],
      },
      {
        id: 'proteccion',
        title: 'Protección y cristal',
        type: 'checkbox',
        attributeKey: 'proteccion',
        options: ['Protección UV400', 'Polarizados', 'Fotocromáticos', 'Antirreflejo', 'Cristales intercambiables'],
      },
      {
        id: 'forma',
        title: 'Forma del armazón',
        type: 'checkbox',
        attributeKey: 'forma',
        options: ['Wayfarer', 'Cuadrado', 'Aviador', 'Redondo', 'Cat-Eye', 'Rectangular', 'Deportivo'],
      },
      {
        id: 'materialArmazon',
        title: 'Material del armazón',
        type: 'checkbox',
        attributeKey: 'materialArmazon',
        options: ['TR90 flexible', 'Acetato', 'Titanio', 'Metal liviano', 'Fibra de carbono'],
      },
      {
        id: 'color',
        title: 'Color del armazón',
        type: 'color',
        colors: [
          { label: 'Negro', hex: '#18181b' },
          { label: 'Marrón', hex: '#6b4c43' },
          { label: 'Dorado', hex: '#d4af37' },
          { label: 'Plateado', hex: '#d1d5db' },
          { label: 'Blanco', hex: '#ffffff', border: true },
          { label: 'Azul marino', hex: '#1e3a5f' },
          { label: 'Verde', hex: '#22c55e' },
        ],
      },
      {
        id: 'genero',
        title: 'Género',
        type: 'checkbox',
        attributeKey: 'genero',
        options: ['Unisex', 'Hombre', 'Mujer'],
      },
    ],
  },
  {
    id: 'ropa',
    label: 'Ropa e indumentaria',
    description: 'Filtros por tallas, género, telas, calce y temporada',
    keywords: [
      'ropa', 'remera', 'remeras', 'camisa', 'camisas', 'pantalón', 'pantalon',
      'jean', 'jeans', 'vestido', 'campera', 'buzo', 'hoodie', 'short',
      'moda', 'indumentaria', 'abrigo', 'pollera', 'chomba', 'deportiva',
    ],
    groups: [
      {
        id: 'genero',
        title: 'Género',
        type: 'checkbox',
        options: ['Mujer', 'Hombre', 'Niños', 'Niñas', 'Unisex'],
      },
      {
        id: 'tallaRopa',
        title: 'Talla',
        type: 'grid',
        options: ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'],
      },
      {
        id: 'color',
        title: 'Color',
        type: 'color',
        colors: COMMON_COLOR_SWATCHES,
      },
      {
        id: 'marcasRopa',
        title: 'Marcas',
        type: 'checkbox',
        initialVisibleCount: 6,
        options: ['Zara', 'Nike', 'Adidas', 'Tommy Hilfiger', 'Levi\'s', 'Lacoste', 'H&M', 'Under Armour'],
      },
      {
        id: 'materialTela',
        title: 'Material / Tela',
        type: 'checkbox',
        options: ['Algodón 100%', 'Lino', 'Denim / Mezclilla', 'Poliéster deportivo', 'Lana', 'Seda'],
      },
      {
        id: 'calce',
        title: 'Calce / Corte',
        type: 'checkbox',
        options: ['Regular fit', 'Slim fit', 'Oversize', 'Relaxed'],
      },
      {
        id: 'temporada',
        title: 'Temporada',
        type: 'checkbox',
        options: ['Verano', 'Invierno', 'Media estación', 'Todo el año'],
      },
    ],
  },
  {
    id: 'electronica',
    label: 'Electrónica y tecnología',
    description: 'Filtros de conectividad, marcas, alimentación y garantía técnica',
    keywords: [
      'electrónica', 'electronica', 'tecnología', 'tecnologia', 'auricular', 'auriculares',
      'parlante', 'bluetooth', 'notebook', 'laptop', 'monitor', 'teclado', 'mouse',
      'tablet', 'cámara', 'camara', 'consola', 'smartwatch', 'reloj', 'proyector', 'tv', 'gamer',
    ],
    groups: [
      {
        id: 'marcasTech',
        title: 'Marcas',
        type: 'checkbox',
        initialVisibleCount: 6,
        options: ['Smartglass', 'Apple', 'Samsung', 'Sony', 'JBL', 'Logitech', 'Xiaomi', 'Lenovo', 'HP', 'LG'],
      },
      {
        id: 'conectividad',
        title: 'Conectividad',
        type: 'checkbox',
        attributeKey: 'conectividad',
        options: ['Bluetooth 5.3', 'Wi-Fi 6', 'USB-C', 'HDMI', 'NFC', 'Inalámbrico 2.4 GHz'],
      },
      {
        id: 'alimentacion',
        title: 'Alimentación / Voltaje',
        type: 'checkbox',
        attributeKey: 'alimentacion',
        options: ['Batería recargable USB-C', '220V (Paraguay)', 'Bivolt 110V–220V', 'Solar'],
      },
      {
        id: 'resistencia',
        title: 'Resistencia y certificación',
        type: 'checkbox',
        options: ['IP68 sumergible', 'IPX5 salpicaduras', 'Resistente a golpes'],
      },
      {
        id: 'garantiaTech',
        title: 'Garantía técnica',
        type: 'checkbox',
        options: ['6 meses', '12 meses oficial', '24 meses extendida'],
      },
      {
        id: 'color',
        title: 'Color',
        type: 'color',
        colors: COMMON_COLOR_SWATCHES.slice(0, 8),
      },
    ],
  },
  {
    id: 'electrodomesticos',
    label: 'Electrodomésticos',
    description: 'Filtros de eficiencia energética, tecnología Inverter, voltaje y capacidad',
    keywords: [
      'electrodoméstico', 'electrodomésticos', 'electrodomestico', 'electrodomesticos',
      'heladera', 'lavarropas', 'microondas', 'aire acondicionado', 'split', 'licuadora',
      'freidora', 'airfryer', 'cafetera', 'aspiradora', 'horno', 'ventilador', 'freezer',
    ],
    groups: [
      {
        id: 'marcasElectro',
        title: 'Marcas',
        type: 'checkbox',
        initialVisibleCount: 6,
        options: ['Tokyo', 'Midas', 'LG', 'Samsung', 'Whirlpool', 'Philips', 'Oster', 'Electrolux', 'Consul', 'Jam'],
      },
      {
        id: 'eficiencia',
        title: 'Eficiencia energética',
        type: 'checkbox',
        options: ['Clase A+++', 'Clase A++', 'Clase A+', 'Clase A'],
      },
      {
        id: 'tecnologiaElectro',
        title: 'Tecnología',
        type: 'checkbox',
        options: ['Inverter (bajo consumo)', 'Smart Wi-Fi', 'Digital táctil', 'Automático'],
      },
      {
        id: 'voltaje',
        title: 'Voltaje',
        type: 'checkbox',
        options: ['220V 50Hz (Paraguay)', 'Bivolt 110V–220V'],
      },
      {
        id: 'capacidad',
        title: 'Capacidad',
        type: 'checkbox',
        options: ['Compacto / Personal', 'Familiar mediano', 'Alta capacidad / Industrial'],
      },
      {
        id: 'color',
        title: 'Terminación / Color',
        type: 'color',
        colors: [
          { label: 'Plateado', hex: '#d1d5db' },
          { label: 'Negro', hex: '#18181b' },
          { label: 'Blanco', hex: '#ffffff', border: true },
          { label: 'Gris', hex: '#6b7280' },
        ],
      },
    ],
  },
  {
    id: 'construccion',
    label: 'Construcción y ferretería',
    description: 'Filtros para herramientas eléctricas, materiales de obra y marcas profesionales',
    keywords: [
      'construcción', 'construccion', 'ferretería', 'ferreteria', 'herramienta', 'herramientas',
      'taladro', 'amoladora', 'pintura', 'cemento', 'cerámica', 'ceramica', 'porcelanato',
      'piso', 'sierra', 'martillo', 'caño', 'plomería', 'obra', 'bosch', 'makita', 'dewalt',
    ],
    groups: [
      {
        id: 'marcasConstruccion',
        title: 'Marcas',
        type: 'checkbox',
        initialVisibleCount: 6,
        options: ['Bosch', 'Makita', 'DeWalt', 'Stanley', 'Tramontina', 'Black+Decker', 'Sika', 'Alba', 'Suvinil'],
      },
      {
        id: 'alimentacionObra',
        title: 'Alimentación',
        type: 'checkbox',
        options: ['Inalámbrico a batería (18V/20V)', 'Eléctrico 220V', 'Manual', 'A combustión'],
      },
      {
        id: 'nivelUso',
        title: 'Nivel de uso',
        type: 'checkbox',
        options: ['Profesional / Industrial', 'Hogar / Bricolaje', 'Obra pesada'],
      },
      {
        id: 'materialObra',
        title: 'Tipo de material',
        type: 'checkbox',
        options: ['Acero inoxidable', 'Porcelanato', 'Hierro forjado', 'PVC reforzado', 'Impermeabilizante'],
      },
      {
        id: 'presentacion',
        title: 'Presentación',
        type: 'checkbox',
        options: ['Unidad individual', 'Kit / Maletín completo', 'Caja mayorista', 'Por m² o litro'],
      },
    ],
  },
  {
    id: 'hogar',
    label: 'Hogar e iluminación',
    description: 'Filtros por ambiente, estilo decorativo, materiales e iluminación LED',
    keywords: [
      'hogar', 'casa', 'lámpara', 'lampara', 'lámparas', 'lamparas', 'iluminación', 'iluminacion',
      'mueble', 'muebles', 'silla', 'mesa', 'sofá', 'sofa', 'decoración', 'decoracion',
      'colchón', 'colchon', 'jardín', 'jardin', 'cortina', 'nórdica', 'nordica', 'minimalista', 'led',
    ],
    groups: [
      {
        id: 'ambiente',
        title: 'Ambiente',
        type: 'checkbox',
        attributeKey: 'ambiente',
        options: ['Living / Sala', 'Dormitorio', 'Escritorio / Oficina', 'Comedor', 'Cocina', 'Exterior / Jardín'],
      },
      {
        id: 'estilo',
        title: 'Estilo de diseño',
        type: 'checkbox',
        attributeKey: 'estilo',
        options: ['Minimalista', 'Nórdico / Escandinavo', 'Moderno', 'Industrial', 'Rústico'],
      },
      {
        id: 'material',
        title: 'Material principal',
        type: 'checkbox',
        attributeKey: 'material',
        options: ['Metal negro mate', 'Vidrio opalino', 'Aluminio', 'Madera natural', 'Tela / Lino', 'Cerámica'],
      },
      {
        id: 'iluminacion',
        title: 'Iluminación y consumo',
        type: 'checkbox',
        attributeKey: 'iluminacion',
        options: ['LED cálida (3000K)', 'LED neutra (4000K)', 'Regulable táctil (Dimmable)', 'Bajo consumo A+'],
      },
      {
        id: 'color',
        title: 'Color',
        type: 'color',
        colors: [
          { label: 'Negro', hex: '#18181b' },
          { label: 'Blanco', hex: '#ffffff', border: true },
          { label: 'Crema', hex: '#fef9c3', border: true },
          { label: 'Beige', hex: '#d6c7a9' },
          { label: 'Marrón', hex: '#7c5338' },
          { label: 'Gris', hex: '#9ca3af' },
          { label: 'Dorado', hex: '#d4af37' },
          { label: 'Verde', hex: '#65a30d' },
        ],
      },
    ],
  },
];

export const QUICK_SEARCH_DOMAINS = [
  { label: 'Todos', query: '' },
  { label: 'Calzados', query: 'calzados' },
  { label: 'iPhone', query: 'iPhone' },
  { label: 'Cases', query: 'cases' },
  { label: 'Lentes / Smartglass', query: 'lentes' },
  { label: 'Ropa', query: 'ropa' },
  { label: 'Electrónica', query: 'electrónica' },
  { label: 'Electrodomésticos', query: 'electrodomésticos' },
  { label: 'Construcción', query: 'construcción' },
  { label: 'Hogar e iluminación', query: 'lámpara' },
];

export function detectFilterProfile(
  query: string,
  category?: string
): AdaptiveFilterProfile | null {
  const haystack = `${query || ''} ${category || ''}`.toLowerCase().trim();
  if (!haystack || haystack === 'todos') return null;

  for (const profile of ADAPTIVE_FILTER_PROFILES) {
    if (profile.keywords.some((kw) => haystack.includes(kw))) {
      return profile;
    }
  }
  return null;
}

export function countActiveFilters(state: MarketplaceFilterState): number {
  let count = 0;
  if (state.dealsOnly) count++;
  if (state.offerDay) count++;
  if (state.clearance) count++;
  if (state.freeShipping) count++;
  if (state.deliveryToday) count++;
  if (state.deliveryTomorrow) count++;
  count += state.shippers.length;
  count += state.conditions.length;
  if (state.minPrice > 0 || state.maxPrice < MAX_PRICE_CEILING) count++;
  if (state.minRating !== null) count++;
  if (state.verifiedSellerOnly) count++;
  if (state.codAvailable) count++;
  if (state.wozPayInstallments) count++;
  if (state.withVideoOnly) count++;
  if (state.inStockOnly) count++;
  Object.values(state.dynamicSelections).forEach((arr) => {
    count += arr.length;
  });
  return count;
}

export function applyMarketplaceFilters(
  allProducts: Product[],
  state: MarketplaceFilterState,
  query: string,
  category?: string
): Product[] {
  const normalizedQuery = query.trim().toLowerCase();
  const normalizedCat = category && category !== 'Todos' ? category.trim().toLowerCase() : '';

  return allProducts.filter((product) => {
    // Search query matching
    if (normalizedQuery) {
      const searchable = [
        product.name,
        product.description,
        product.category,
        product.vendorName || '',
        product.brand || '',
        ...(product.tags || []),
      ]
        .join(' ')
        .toLowerCase();

      if (!searchable.includes(normalizedQuery)) {
        return false;
      }
    }

    // Category dropdown matching
    if (normalizedCat) {
      const catHaystack = `${product.category} ${(product.tags || []).join(' ')}`.toLowerCase();
      if (!catHaystack.includes(normalizedCat)) {
        return false;
      }
    }

    // Fixed filters
    if (state.dealsOnly && !(product.discount && product.discount > 0)) return false;
    if (state.offerDay && !(product.discount && product.discount > 0)) return false;
    if (state.clearance && !(product.discount && product.discount >= 15)) return false;

    if (state.freeShipping && product.freeShipping === false) return false;
    if (state.deliveryToday && !product.sameDayDelivery) return false;
    if (state.deliveryTomorrow && !product.nextDayDelivery && !product.sameDayDelivery) return false;

    if (state.shippers.length > 0) {
      const shippingStr = (product.shippingMethod || '').toLowerCase();
      const matchesShipper = state.shippers.some((s) => shippingStr.includes(s.toLowerCase()));
      if (!matchesShipper) return false;
    }

    if (state.conditions.length > 0) {
      const cond = product.condition || 'new';
      if (!state.conditions.includes(cond)) return false;
    }

    if (product.price < state.minPrice) return false;
    if (state.maxPrice < MAX_PRICE_CEILING && product.price > state.maxPrice) return false;

    if (state.minRating !== null) {
      const r = product.rating ?? 4.8;
      if (r < state.minRating) return false;
    }

    if (state.withVideoOnly && (!product.videos || product.videos.length === 0)) return false;
    if (state.inStockOnly && product.stock <= 0) return false;

    // Dynamic selections matching (color, brand, attributes, or tags/description fallback)
    for (const [groupId, selectedValues] of Object.entries(state.dynamicSelections)) {
      if (!selectedValues || selectedValues.length === 0) continue;

      if (groupId === 'color') {
        const prodColors = (product.colors || []).map((c) => c.toLowerCase());
        const matchesColor = selectedValues.some((sel) =>
          prodColors.some((pc) => pc.includes(sel.toLowerCase()) || sel.toLowerCase().includes(pc))
        );
        if (!matchesColor) return false;
        continue;
      }

      if (groupId.startsWith('marcas')) {
        const prodBrand = (product.brand || product.name).toLowerCase();
        const matchesBrand = selectedValues.some((sel) => prodBrand.includes(sel.toLowerCase()));
        if (!matchesBrand) return false;
        continue;
      }

      const attrValues = product.attributes?.[groupId];
      if (attrValues && attrValues.length > 0) {
        const matchesAttr = selectedValues.some((sel) =>
          attrValues.some((av) => av.toLowerCase() === sel.toLowerCase())
        );
        if (!matchesAttr) return false;
      } else {
        const fallbackText = `${product.name} ${product.description} ${(product.tags || []).join(' ')}`.toLowerCase();
        const matchesFallback = selectedValues.some((sel) => fallbackText.includes(sel.toLowerCase()));
        if (!matchesFallback) return false;
      }
    }

    return true;
  });
}
