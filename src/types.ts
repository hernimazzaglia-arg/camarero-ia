export type ThemeMode = 'oscuro' | 'claro';

export type DietTag = 'sg' | 'sl' | 'vg' | 've' | 'pic' | 'sa';

export type CategoryId =
  | 'cervezas'
  | 'refrescos'
  | 'vinos'
  | 'burgers'
  | 'pizzas'
  | 'entrantes'
  | 'compartir';

export interface MenuItem {
  id: string;
  name: string;
  desc: string;
  cat: CategoryId;
  price: number;
  fav?: boolean;
  agotado?: boolean;
  dieta: DietTag[];
  destino: 'barra' | 'cocina';
  alergenos?: string[];
  reelImage?: string;
}

export interface DailyOffer {
  id: string;
  nombre: string;
  precio: number;
  texto: string;
  destino: 'barra' | 'cocina';
}

export interface CartLine {
  key: string;
  id: string;
  name: string;
  price: number;
  qty: number;
  destino: 'barra' | 'cocina';
}

export type OrderStatus = 'pendiente' | 'preparando' | 'listo' | 'servido';

export interface OrderLine {
  lineId: string;
  id: string;
  name: string;
  price: number;
  qty: number;
  destino: 'barra' | 'cocina';
  estado: OrderStatus;
  pagada?: boolean;
}

export interface ActiveOrder {
  numero: number;
  nombre: string;
  nota: string;
  createdAt: number;
  lineas: OrderLine[];
  pagado: number;
  propina: number;
}

export interface SavedReceipt {
  id: string;
  local: string;
  puesto: string;
  fecha: number;
  lineas: { name: string; qty: number; price: number }[];
  subtotal: number;
  propina: number;
  total: number;
  metodo: 'movil' | 'tarjeta' | 'efectivo';
}

export interface LoyaltyCard {
  nombre: string;
  telefono: string;
  visitas: number;
  createdAt: number;
  ultimaVisita: number | null;
}

export type FrameStyleId = 'placa' | 'polaroid' | 'neon' | 'galeria' | 'revista' | 'cine' | 'cumple';

export type MiniGameId = 'serpiente' | 'bloques' | 'memoria';

export interface GameRecords {
  serpiente?: { puntos: number; nombre: string };
  bloques?: { puntos: number; nombre: string };
  memoria?: { puntos: number; nombre: string };
}
