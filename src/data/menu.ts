import type { CategoryId, DailyOffer, MenuItem } from '../types';

export const VENUE = {
  nombreLocal: 'Bakano',
  insta: 'bakano',
  fraseFoto: 'Gracias por visitarnos!!',
  colorFoto: 'neon' as const,
  wifiRed: 'DEMO-Invitados',
  wifiClave: 'NFCBAR2026',
  webUrl: 'https://www.instagram.com/bakano/',
  googleUrl: 'https://www.google.com/maps/search/?api=1&query=Restaurante+Bot%C3%ADn+Madrid',
  fidPagadas: 9,
  fidTotal: 10,
  fidCondiciones: [
    'Cada visita suma 1 cuando se paga la cuenta de tu mesa (con tu tarjeta abierta en el móvil).',
    'Con 9 visitas, el próximo café es gratis. Díselo a la camarera.',
    'Una visita por día: nunca dos el mismo día ni con menos de 12 horas de diferencia.',
    'El local puede cambiar o terminar el programa avisando en esta página.',
  ],
};

export const CATEGORIES: Record<CategoryId, string> = {
  cervezas: 'Cervezas',
  refrescos: 'Refrescos',
  vinos: 'Vinos y cócteles',
  burgers: 'Hamburguesas',
  pizzas: 'Pizzas',
  entrantes: 'Entrantes',
  compartir: 'Para compartir',
};

export const DAILY_OFFERS: DailyOffer[] = [
  { id: '64252fb4', nombre: 'hamburguesa', precio: 12, texto: '', destino: 'cocina' },
  { id: '6fe45a32', nombre: 'cerveza negra', precio: 5, texto: 'ahumada', destino: 'barra' },
  { id: '5396e58d', nombre: 'papas fritas', precio: 8, texto: '', destino: 'cocina' },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'cana',
    name: 'Caña',
    desc: 'Cerveza de barril',
    cat: 'cervezas',
    price: 2.8,
    fav: true,
    dieta: [],
    destino: 'barra',
    reelImage: '/src/assets/images/reel_cana_1797471228908.jpg',
  },
  {
    id: 'ipa',
    name: 'IPA',
    desc: 'Artesana',
    cat: 'cervezas',
    price: 4.2,
    dieta: [],
    destino: 'barra',
    reelImage: '/src/assets/images/reel_ipa_1797471228250.jpg',
  },
  {
    id: 'tercio',
    name: 'Tercio',
    desc: 'Botella 33 cl',
    cat: 'cervezas',
    price: 3.5,
    dieta: [],
    destino: 'barra',
    reelImage: '/src/assets/images/reel_tercio_1797471231406.jpg',
  },
  {
    id: 'sin',
    name: 'Sin alcohol',
    desc: 'Cerveza 0,0',
    cat: 'cervezas',
    price: 3,
    dieta: ['sg'],
    destino: 'barra',
    reelImage: '/src/assets/images/reel_sin_alcohol_1797471230692.jpg',
  },
  {
    id: 'cola',
    name: 'Cola',
    desc: 'Lata 33 cl',
    cat: 'refrescos',
    price: 2.5,
    fav: true,
    dieta: ['vg'],
    destino: 'barra',
    reelImage: '/src/assets/images/reel_cola_1797471230470.jpg',
  },
  { id: 'zero', name: 'Cola Zero', desc: 'Lata 33 cl', cat: 'refrescos', price: 2.5, dieta: ['vg', 'sa'], destino: 'barra' },
  { id: 'agua', name: 'Agua', desc: '50 cl', cat: 'refrescos', price: 1.8, dieta: ['vg'], destino: 'barra' },
  { id: 'tonica', name: 'Tónica', desc: 'Botella 20 cl', cat: 'refrescos', price: 2.6, dieta: ['vg', 'sa'], destino: 'barra' },
  { id: 'zumo', name: 'Zumo de naranja', desc: 'Natural', cat: 'refrescos', price: 2.9, dieta: ['vg', 'sg'], destino: 'barra' },
  { id: 'copa', name: 'Copa de vino', desc: 'Tinto o blanco', cat: 'vinos', price: 3.4, dieta: [], destino: 'barra' },
  { id: 'verano', name: 'Tinto de verano', desc: 'Con limón', cat: 'vinos', price: 3.2, dieta: [], destino: 'barra' },
  { id: 'gin', name: 'Gin-tonic', desc: 'Premium', cat: 'vinos', price: 8.5, dieta: [], destino: 'barra' },
  { id: 'cubata', name: 'Cubata', desc: 'A elegir', cat: 'vinos', price: 7.5, dieta: [], destino: 'barra' },
  { id: 'classic', name: 'Classic', desc: 'Carne, lechuga, tomate', cat: 'burgers', price: 8.9, fav: true, dieta: [], destino: 'cocina' },
  { id: 'smash', name: 'Smash', desc: 'Doble smash y cheddar', cat: 'burgers', price: 9.5, fav: true, dieta: [], destino: 'cocina' },
  { id: 'bbq', name: 'BBQ', desc: 'Bacon y salsa BBQ', cat: 'burgers', price: 11.5, dieta: [], destino: 'cocina' },
  { id: 'veggie', name: 'Veggie', desc: 'Hamburguesa vegetal', cat: 'burgers', price: 9.9, dieta: ['ve'], destino: 'cocina' },
  { id: 'margarita', name: 'Margarita', desc: 'Tomate y mozzarella', cat: 'pizzas', price: 9.5, dieta: ['ve'], destino: 'cocina' },
  { id: 'cuatro', name: 'Cuatro quesos', desc: 'Mezcla de quesos', cat: 'pizzas', price: 11.9, dieta: ['ve'], destino: 'cocina' },
  { id: 'barbacoa', name: 'Barbacoa', desc: 'Carne y salsa BBQ', cat: 'pizzas', price: 12.5, dieta: [], destino: 'cocina' },
  { id: 'prosciutto', name: 'Prosciutto', desc: 'Jamón y rúcula', cat: 'pizzas', price: 12.9, dieta: [], destino: 'cocina' },
  { id: 'papas', name: 'Patatas bravas', desc: 'Ración', cat: 'entrantes', price: 4.5, fav: true, dieta: ['ve', 'pic'], destino: 'cocina' },
  { id: 'nachos', name: 'Nachos', desc: 'Con queso y guacamole', cat: 'entrantes', price: 6.9, dieta: ['ve', 'pic'], destino: 'cocina' },
  { id: 'croquetas', name: 'Croquetas', desc: 'Jamón, 6 uds.', cat: 'entrantes', price: 6.5, dieta: [], destino: 'cocina' },
  { id: 'alitas', name: 'Alitas', desc: 'BBQ, 8 uds.', cat: 'entrantes', price: 7.5, dieta: [], destino: 'cocina' },
  { id: 'tabla-quesos', name: 'Tabla de quesos', desc: 'Surtido', cat: 'compartir', price: 13.5, dieta: ['ve'], destino: 'cocina' },
  { id: 'tabla-iberica', name: 'Tabla ibérica', desc: 'Jamón y embutidos', cat: 'compartir', price: 15.9, dieta: [], destino: 'cocina' },
  { id: 'ensalada', name: 'Ensalada de la casa', desc: 'Para compartir', cat: 'compartir', price: 8.5, dieta: ['ve', 'vg'], destino: 'cocina' },
];

export const REEL_ITEMS = MENU_ITEMS.filter((item) => Boolean(item.reelImage));

/** Formats any price using `$` instead of `€` (e.g. `$ 12,00`, `$ 2,80`). */
export function formatMoney(value: number): string {
  const v = Math.round((Number(value) || 0) * 100) / 100;
  return `$ ${v.toFixed(2).replace('.', ',')}`;
}

export function parseTableFromUrl(): { isBar: boolean; number: number; code: string } {
  try {
    const q = new URLSearchParams(window.location.search);
    let raw = String(q.get('mesa') || '').toUpperCase();
    if (!raw) {
      const parts = window.location.pathname.replace(/\/+$/, '').split('/');
      const idx = parts.indexOf('m');
      if (idx >= 0 && parts[idx + 1]) {
        raw = decodeURIComponent(parts[idx + 1]).toUpperCase();
      }
    }
    const m = /^\s*([MB]?)\s*0*(\d{1,3})\s*$/.exec(raw);
    if (m && Number(m[2]) > 0) {
      const isBar = m[1] === 'B';
      const num = Number(m[2]);
      return { isBar, number: num, code: (isBar ? 'B' : 'M') + num };
    }
  } catch {
    // Fallback to MESA 1
  }
  return { isBar: false, number: 1, code: 'M1' };
}
