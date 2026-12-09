export interface Category {
  id: number;
  slug: string;
  name: string;
  group: "gemstones" | "jewellery";
  description: string;
  image_url: string;
  is_featured: boolean;
  product_count: number;
}

export interface GemstoneType {
  id: number;
  slug: string;
  name: string;
  webgi_material_key: string;
  hex_color: string;
  crystal_system: string;
  mohs_hardness: string;
  chemical_formula: string;
  origin: string;
  swatch_image: string;
}

export interface Material {
  id: number;
  slug: string;
  name: string;
  raw_key: string;
  purity: string;
  hex_color: string;
  price_surcharge: string;
  swatch_image: string;
}

export interface ProductImage {
  id: number;
  image_url: string;
  alt_text: string;
  credit: string;
  source_url: string;
  is_primary: boolean;
  sort_order: number;
}

export interface Product {
  id: number;
  sku: string;
  slug: string;
  name: string;
  category: Category;
  gemstone_type: GemstoneType | null;
  material: Material | null;
  short_description: string;
  price: string;
  compare_at_price: string | null;
  carat_weight: string;
  weight_grams: string;
  origin: string;
  cut_style: string;
  clarity_grade: string;
  certification: string;
  stock_quantity: number;
  is_featured: boolean;
  is_new_arrival: boolean;
  is_best_seller: boolean;
  supports_3d: boolean;
  model_3d_url: string | null;
  specifications: Record<string, string>;
  primary_image: string;
}

export interface ProductDetail extends Product {
  description: string;
  images: ProductImage[];
  related_products: Product[];
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface CartItem {
  id: number;
  product: Product;
  selected_gemstone: GemstoneType | null;
  selected_material: Material | null;
  ring_size: string;
  quantity: number;
  unit_price: string;
  line_total: string;
}

export interface Cart {
  id: number;
  session_key: string;
  items: CartItem[];
  subtotal: string;
  total_items: number;
  updated_at: string;
}

export interface WishlistItem {
  id: number;
  product: Product;
  created_at: string;
}

export interface OrderItem {
  id: number;
  product_id: number | null;
  product_name: string;
  gemstone_name: string;
  material_name: string;
  ring_size: string;
  quantity: number;
  unit_price: string;
}

export interface Order {
  id: number;
  order_number: string;
  full_name: string;
  email: string;
  phone: string;
  shipping_address: string;
  city: string;
  postal_code: string;
  country: string;
  payment_method: string;
  payment_status: string;
  order_status: string;
  subtotal: string;
  shipping_fee: string;
  total_amount: string;
  created_at: string;
  items: OrderItem[];
}

export interface Review {
  id: number;
  product: number | null;
  name: string;
  city: string;
  rating: number;
  review: string;
  image_url: string;
  created_at: string;
}

export interface ProductQueryParams {
  category?: string;
  group?: string;
  gemstone?: string;
  material?: string;
  min_price?: string;
  max_price?: string;
  featured?: boolean;
  new_arrival?: boolean;
  best_seller?: boolean;
  supports_3d?: boolean;
  q?: string;
  sort?: string;
  page?: number;
}
