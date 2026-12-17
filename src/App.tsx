/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BirthdayOverlay } from './components/BirthdayOverlay';
import {
  BellIcon,
  CardIcon,
  CoffeeCupIcon,
  GoogleDotsIcon,
  ImpulsoProStamp,
  InstagramIcon,
  MenuReceiptIcon,
  MessageIcon,
  StarIcon,
  TakeawayBagIcon,
  WifiIcon,
} from './components/Icons';
import { MiniGamesOverlay } from './components/MiniGamesOverlay';
import {
  OrderTrackingOverlay,
  getOverallStatus,
  getProgressStep,
} from './components/OrderTrackingOverlay';
import { PaymentSheet } from './components/PaymentSheet';
import { PhotoFrameOverlay } from './components/PhotoFrameOverlay';
import { ReelsOverlay } from './components/ReelsOverlay';
import {
  CATEGORIES,
  DAILY_OFFERS,
  MENU_ITEMS,
  REEL_ITEMS,
  VENUE,
  formatMoney,
  parseTableFromUrl,
} from './data/menu';
import { DIETA, LANGS, PRIV_LABEL, T, type LangCode } from './data/translations';
import type {
  ActiveOrder,
  CartLine,
  CategoryId,
  DailyOffer,
  FrameStyleId,
  GameRecords,
  LoyaltyCard,
  MenuItem,
  MiniGameId,
  SavedReceipt,
  ThemeMode,
} from './types';

const LS_THEME = 'impulso-tema';
const LS_LANG = 'impulso-lang';
const LS_FID = 'impulso-fid';
const LS_RECEIPT = 'impulso-recibo';
const LS_RECORDS = 'impulso-records';

const CATEGORY_ORDER: CategoryId[] = [
  'cervezas',
  'refrescos',
  'vinos',
  'burgers',
  'pizzas',
  'entrantes',
  'compartir',
];

function readJson<TVal>(key: string, fallback: TVal): TVal {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as TVal) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const table = useMemo(() => parseTableFromUrl(), []);

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const q = new URLSearchParams(window.location.search).get('tema');
      if (q === 'claro' || q === 'oscuro') return q;
      return localStorage.getItem(LS_THEME) === 'claro' ? 'claro' : 'oscuro';
    } catch {
      return 'oscuro';
    }
  });

  const [lang, setLang] = useState<LangCode>(() => {
    try {
      const saved = localStorage.getItem(LS_LANG) as LangCode | null;
      return saved && LANGS.includes(saved) ? saved : 'es';
    } catch {
      return 'es';
    }
  });

  const [wifiOpen, setWifiOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openCat, setOpenCat] = useState<CategoryId | ''>('');
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [kitchenNote, setKitchenNote] = useState('');

  const [countdown, setCountdown] = useState<number | null>(null);
  const [activeOrder, setActiveOrder] = useState<ActiveOrder | null>(null);
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [gamesOpen, setGamesOpen] = useState(false);
  const [readyAlertOpen, setReadyAlertOpen] = useState(false);

  const [reelsOpen, setReelsOpen] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);
  const [photoInitialStyle, setPhotoInitialStyle] = useState<FrameStyleId | undefined>(undefined);
  const [birthdayOpen, setBirthdayOpen] = useState(false);
  const [celebrant, setCelebrant] = useState('');

  const [confirmKind, setConfirmKind] = useState<'camarero' | 'envase' | 'borrarFid' | null>(null);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [feedbackStep, setFeedbackStep] = useState<'closed' | 'menu' | 'form' | 'done'>('closed');
  const [feedbackText, setFeedbackText] = useState('');
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);

  const [fidOpen, setFidOpen] = useState(false);
  const [fidCard, setFidCard] = useState<LoyaltyCard | null>(() => readJson<LoyaltyCard | null>(LS_FID, null));
  const [fidName, setFidName] = useState('');
  const [fidPhone, setFidPhone] = useState('');
  const [fidAccepted, setFidAccepted] = useState(false);
  const [fidShowCond, setFidShowCond] = useState(false);

  const [lastReceipt, setLastReceipt] = useState<SavedReceipt | null>(() =>
    readJson<SavedReceipt | null>(LS_RECEIPT, null),
  );
  const [records, setRecords] = useState<GameRecords>(() => readJson<GameRecords>(LS_RECORDS, {}));

  const [toastMsg, setToastMsg] = useState('');
  const toastTimerRef = useRef<number | null>(null);
  const orderTimersRef = useRef<number[]>([]);

  const tr = T[lang] || T.es;
  const dietLabels = DIETA[lang] || DIETA.es;
  const placeLabel = `${table.isBar ? tr.barra : tr.mesa} ${table.number}`;

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(''), 2800);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-tema', theme);
    if (theme === 'oscuro') root.classList.add('dark');
    else root.classList.remove('dark');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'claro' ? '#f3f5fa' : '#0b0c10');
    try {
      localStorage.setItem(LS_THEME, theme);
    } catch {
      // Ignore storage error
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = `${VENUE.nombreLocal} · ${placeLabel}`;
    try {
      localStorage.setItem(LS_LANG, lang);
    } catch {
      // Ignore storage error
    }
  }, [lang, placeLabel]);

  useEffect(() => {
    return () => {
      orderTimersRef.current.forEach((id) => window.clearTimeout(id));
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const addMenuItem = useCallback(
    (item: MenuItem) => {
      setCart((prev) => {
        const existing = prev.find((l) => l.key === item.id);
        if (existing) {
          return prev.map((l) => (l.key === item.id ? { ...l, qty: l.qty + 1 } : l));
        }
        return [
          ...prev,
          { key: item.id, id: item.id, name: item.name, price: item.price, qty: 1, destino: item.destino },
        ];
      });
    },
    [],
  );

  const addOffer = (offer: DailyOffer) => {
    const key = `of-${offer.id}`;
    setCart((prev) => {
      const existing = prev.find((l) => l.key === key);
      if (existing) {
        return prev.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l));
      }
      return [
        ...prev,
        { key, id: key, name: offer.nombre, price: offer.precio, qty: 1, destino: offer.destino },
      ];
    });
    setMenuOpen(true);
    showToast(`${offer.nombre} · ${tr.rlAnadido}`);
  };

  const decrementCartKey = useCallback((key: string) => {
    setCart((prev) =>
      prev
        .map((l) => (l.key === key ? { ...l, qty: l.qty - 1 } : l))
        .filter((l) => l.qty > 0),
    );
  }, []);

  const incrementCartKey = useCallback((key: string) => {
    setCart((prev) => prev.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l)));
  }, []);

  const cartTotal = useMemo(() => cart.reduce((sum, l) => sum + l.price * l.qty, 0), [cart]);

  const submitOrder = useCallback(() => {
    if (!cart.length) return;
    const batchTs = Date.now();
    const newLines = cart.map((l, idx) => ({
      lineId: `${batchTs}-${idx}`,
      id: l.id,
      name: l.name,
      price: l.price,
      qty: l.qty,
      destino: l.destino,
      estado: 'pendiente' as const,
      pagada: false,
    }));

    setActiveOrder((prev) => {
      const nextNum = prev ? prev.numero : 10 + ((batchTs % 40) + 1);
      return {
        numero: nextNum,
        nombre: customerName.trim() || prev?.nombre || '',
        nota: kitchenNote.trim(),
        createdAt: prev?.createdAt || batchTs,
        lineas: prev ? [...prev.lineas, ...newLines] : newLines,
        pagado: prev?.pagado || 0,
        propina: prev?.propina || 0,
      };
    });

    setCart([]);
    setKitchenNote('');
    setMenuOpen(false);
    showToast(tr.enviado);

    const lineIds = new Set(newLines.map((l) => l.lineId));
    const t1 = window.setTimeout(() => {
      setActiveOrder((prev) =>
        prev
          ? {
              ...prev,
              lineas: prev.lineas.map((l) => (lineIds.has(l.lineId) ? { ...l, estado: 'preparando' } : l)),
            }
          : prev,
      );
    }, 3500);
    const t2 = window.setTimeout(() => {
      setActiveOrder((prev) =>
        prev
          ? {
              ...prev,
              lineas: prev.lineas.map((l) => (lineIds.has(l.lineId) ? { ...l, estado: 'listo' } : l)),
            }
          : prev,
      );
      setReadyAlertOpen(true);
    }, 14000);
    orderTimersRef.current.push(t1, t2);
  }, [cart, customerName, kitchenNote, showToast, tr.enviado]);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      setCountdown(null);
      submitOrder();
      return;
    }
    const id = window.setTimeout(() => setCountdown((c) => (c === null ? null : c - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [countdown, submitOrder]);

  const handleStartOrder = () => {
    if (!cart.length) return;
    if (!customerName.trim()) {
      showToast(tr.needName);
      return;
    }
    setCountdown(5);
  };

  const handleAnotherRound = () => {
    if (!activeOrder) return;
    const drinks = activeOrder.lineas.filter((l) => l.destino === 'barra');
    if (!drinks.length) {
      showToast(tr.rondaNada);
      return;
    }
    setCart((prev) => {
      const next = [...prev];
      drinks.forEach((d) => {
        const found = next.find((x) => x.key === d.id);
        if (found) found.qty += d.qty;
        else next.push({ key: d.id, id: d.id, name: d.name, price: d.price, qty: d.qty, destino: 'barra' });
      });
      return next;
    });
    setMenuOpen(true);
    showToast(tr.rondaLista);
  };

  const handleCopyWifi = async () => {
    try {
      await navigator.clipboard.writeText(VENUE.wifiClave);
      showToast(tr.copiado);
    } catch {
      showToast(VENUE.wifiClave);
    }
  };

  const handleSaveLoyalty = () => {
    const cleanName = fidName.trim();
    const cleanPhone = fidPhone.trim();
    if (!cleanName || cleanPhone.length < 6) {
      showToast(tr.needName);
      return;
    }
    if (!fidAccepted) {
      setFidShowCond(true);
      showToast('Acepta las condiciones para continuar.');
      return;
    }
    const card: LoyaltyCard = {
      nombre: cleanName,
      telefono: cleanPhone,
      visitas: 1,
      createdAt: Date.now(),
      ultimaVisita: Date.now(),
    };
    setFidCard(card);
    try {
      localStorage.setItem(LS_FID, JSON.stringify(card));
    } catch {
      // Ignore
    }
    showToast('Tarjeta activada.');
  };

  const handleDeleteLoyalty = () => {
    setFidCard(null);
    setFidName('');
    setFidPhone('');
    setFidAccepted(false);
    setConfirmKind(null);
    try {
      localStorage.removeItem(LS_FID);
    } catch {
      // Ignore
    }
  };

  const handleMobilePay = (baseAmount: number, tipAmount: number, paidLineIds: string[]) => {
    if (!activeOrder) return;
    const totalMesa = activeOrder.lineas.reduce((s, l) => s + l.price * l.qty, 0);
    const nextPaid = Math.round((activeOrder.pagado + baseAmount) * 100) / 100;
    const nextTip = Math.round((activeOrder.propina + tipAmount) * 100) / 100;
    const fullyPaid = totalMesa - nextPaid < 0.01;

    if (fullyPaid) {
      const receipt: SavedReceipt = {
        id: String(activeOrder.numero),
        local: VENUE.nombreLocal,
        puesto: placeLabel,
        fecha: Date.now(),
        lineas: activeOrder.lineas.map((l) => ({ name: l.name, qty: l.qty, price: l.price })),
        subtotal: totalMesa,
        propina: nextTip,
        total: Math.round((totalMesa + nextTip) * 100) / 100,
        metodo: 'movil',
      };
      setLastReceipt(receipt);
      try {
        localStorage.setItem(LS_RECEIPT, JSON.stringify(receipt));
      } catch {
        // Ignore
      }
      if (fidCard) {
        const updated: LoyaltyCard = {
          ...fidCard,
          visitas: Math.min(VENUE.fidPagadas + 1, fidCard.visitas + 1),
          ultimaVisita: Date.now(),
        };
        setFidCard(updated);
        try {
          localStorage.setItem(LS_FID, JSON.stringify(updated));
        } catch {
          // Ignore
        }
      }
      setActiveOrder(null);
    } else {
      setActiveOrder({
        ...activeOrder,
        pagado: nextPaid,
        propina: nextTip,
        lineas: activeOrder.lineas.map((l) =>
          paidLineIds.includes(l.lineId) ? { ...l, pagada: true } : l,
        ),
      });
    }
    setPaymentOpen(false);
    showToast(tr.pagadoOk);
  };

  const handleRequestBill = (method: 'tarjeta' | 'efectivo') => {
    setPaymentOpen(false);
    showToast(`${tr.avisado} (${method === 'tarjeta' ? tr.tarjeta : tr.efectivo})`);
  };

  const handleSaveRecord = (game: MiniGameId, puntos: number, nombre: string) => {
    setRecords((prev) => {
      const next = { ...prev, [game]: { puntos, nombre } };
      try {
        localStorage.setItem(LS_RECORDS, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const receiptText = lastReceipt
    ? [
        `${lastReceipt.local} · ${lastReceipt.puesto}`,
        new Date(lastReceipt.fecha).toLocaleString(lang === 'zh' ? 'zh-CN' : lang),
        '---',
        ...lastReceipt.lineas.map(
          (l) => `${l.qty}x ${l.name} — ${formatMoney(l.price * l.qty)}`,
        ),
        '---',
        lastReceipt.propina > 0 ? `${tr.ctaProp}: ${formatMoney(lastReceipt.propina)}` : '',
        `${tr.ctaTotal}: ${formatMoney(lastReceipt.total)}`,
      ]
        .filter(Boolean)
        .join('\n')
    : '';

  const orderTotal = activeOrder
    ? activeOrder.lineas.reduce((s, l) => s + l.price * l.qty, 0)
    : 0;
  const orderHasDrinks = activeOrder ? activeOrder.lineas.some((l) => l.destino === 'barra') : false;
  const overallStatus = activeOrder ? getOverallStatus(activeOrder) : null;
  const progressStep = overallStatus ? getProgressStep(overallStatus) : 0;

  return (
    <>
      <div className="page">
        <div className="top-fila">
          <button
            type="button"
            className="tema-mini"
            aria-label={theme === 'oscuro' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            onClick={() => setTheme((t) => (t === 'oscuro' ? 'claro' : 'oscuro'))}
          >
            {theme === 'oscuro' ? '☀️' : '🌙'}
          </button>
          <div className="top" role="group" aria-label="Idioma">
            {LANGS.map((code) => (
              <button
                key={code}
                type="button"
                className={code === lang ? 'on' : ''}
                onClick={() => setLang(code)}
              >
                {T[code].n}
              </button>
            ))}
          </div>
        </div>

        <header className="page-header">
          <h1>
            <span className="sr-only">{VENUE.nombreLocal}</span>
            <span className="bakano-logo" aria-hidden="true" />
          </h1>
          <p>{placeLabel}</p>
        </header>

        <main className="lista">
          {activeOrder && overallStatus && (
            <button
              type="button"
              className={`sigue ${overallStatus === 'listo' ? 'listo' : ''}`}
              onClick={() => setTrackingOpen(true)}
            >
              <span className="num">
                <small>{tr.pedidoN}</small>
                <b>{activeOrder.numero}</b>
              </span>
              <span className="tx">
                <b>
                  {overallStatus === 'servido'
                    ? tr.s_servido
                    : overallStatus === 'listo'
                      ? tr.s_listo
                      : overallStatus === 'preparando'
                        ? tr.s_cocina
                        : tr.s_recibido}
                </b>
                <span className="barras" aria-hidden="true">
                  {[1, 2, 3, 4].map((idx) => (
                    <i
                      key={idx}
                      className={
                        idx < progressStep
                          ? 'ok'
                          : idx === progressStep
                            ? overallStatus === 'listo'
                              ? 'ya'
                              : 'va'
                            : ''
                      }
                    />
                  ))}
                </span>
                <small>{tr.sigueH}</small>
              </span>
              <span aria-hidden="true" className="text-2xl text-[var(--lilac-ink)]">
                ›
              </span>
            </button>
          )}

          <a className="btn" href={VENUE.webUrl} target="_blank" rel="noopener noreferrer">
            <span className="ico">
              <InstagramIcon />
            </span>
            <span className="tx">
              <b>{tr.web}</b>
              <small>{tr.webH}</small>
            </span>
          </a>

          <button
            type="button"
            className="btn"
            aria-expanded={wifiOpen}
            onClick={() => setWifiOpen((o) => !o)}
          >
            <span className="ico">
              <WifiIcon />
            </span>
            <span className="tx">
              <b>{tr.wifi}</b>
              <small>{tr.wifiH}</small>
            </span>
          </button>

          {wifiOpen && (
            <div className="caja">
              <div className="fila">
                <span>{tr.red}</span>
                <strong>{VENUE.wifiRed}</strong>
              </div>
              <div className="fila">
                <span>{tr.clave}</span>
                <strong>{VENUE.wifiClave}</strong>
              </div>
              <button type="button" className="b2 sec mt-2" onClick={handleCopyWifi}>
                {tr.copiar}
              </button>
            </div>
          )}

          <div className="ofertas">
            <h3>{tr.ofertas}</h3>
            {DAILY_OFFERS.map((offer) => (
              <button key={offer.id} type="button" className="of" onClick={() => addOffer(offer)}>
                <b>
                  {offer.nombre}
                  {offer.texto && <small>{offer.texto}</small>}
                </b>
                <span className="of-pr">{formatMoney(offer.precio)}</span>
                <span className="of-plus" aria-hidden="true">
                  +
                </span>
              </button>
            ))}
          </div>

          {celebrant && (
            <div className="cu-ban">
              <div className="cu-t">🎂 {String(tr.cuFeliz).replace('{n}', celebrant)}</div>
              <div className="cu-bs">
                <button
                  type="button"
                  onClick={() => {
                    setPhotoInitialStyle('cumple');
                    setPhotoOpen(true);
                  }}
                >
                  📸 {tr.cuFoto}
                </button>
                <button type="button" onClick={() => setBirthdayOpen(true)}>
                  🍰 {tr.cuPedir}
                </button>
                <button
                  type="button"
                  className="q"
                  aria-label={tr.cuQuitar}
                  onClick={() => setCelebrant('')}
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          <div className="modos">
            {REEL_ITEMS.length > 0 && (
              <button type="button" onClick={() => setReelsOpen(true)}>
                ▶ {tr.rlBtn}
                <small>{tr.rlSub}</small>
              </button>
            )}
            <button
              type="button"
              className="fm"
              onClick={() => {
                setPhotoInitialStyle(celebrant ? 'cumple' : VENUE.colorFoto);
                setPhotoOpen(true);
              }}
            >
              📸 {tr.fmBtn}
              <small>{tr.fmSub}</small>
            </button>
            {!celebrant && (
              <button type="button" className="cu" onClick={() => setBirthdayOpen(true)}>
                🎂 {tr.cuBtn}
                <small>{tr.cuSub}</small>
              </button>
            )}
          </div>

          <button
            type="button"
            className="btn destacado"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span className="ico">
              <MenuReceiptIcon />
            </span>
            <span className="tx">
              <b>{tr.pedir}</b>
              <small>{tr.pedirH}</small>
            </span>
          </button>

          {menuOpen && (
            <section aria-label={tr.pedir}>
              <div className="chips">
                {CATEGORY_ORDER.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={openCat === cat ? 'on' : ''}
                    onClick={() => setOpenCat((prev) => (prev === cat ? '' : cat))}
                  >
                    {CATEGORIES[cat]}
                  </button>
                ))}
              </div>

              <div>
                {CATEGORY_ORDER.map((cat) => {
                  const items = MENU_ITEMS.filter((i) => i.cat === cat);
                  const inCart = items.reduce(
                    (sum, i) => sum + cart.filter((l) => l.id === i.id).reduce((s, l) => s + l.qty, 0),
                    0,
                  );
                  const isOpen = openCat === cat;
                  return (
                    <div key={cat} className={`cat ${isOpen ? 'on' : ''}`}>
                      <button
                        type="button"
                        className="cat-t"
                        aria-expanded={isOpen}
                        onClick={() => setOpenCat(isOpen ? '' : cat)}
                      >
                        <span className="nm">{CATEGORIES[cat]}</span>
                        {inCart > 0 && <span className="en">{inCart}</span>}
                        <span className="ct">{items.length}</span>
                      </button>

                      {isOpen && (
                        <div className="cat-b">
                          {items.map((item) => {
                            const qty = cart
                              .filter((l) => l.id === item.id)
                              .reduce((s, l) => s + l.qty, 0);
                            const tags = item.dieta.map((d) => dietLabels[d] || d);
                            return (
                              <div className="it" key={item.id}>
                                <div className="info">
                                  <b>{item.name}</b>
                                  {item.desc && <small>{item.desc}</small>}
                                  {tags.length > 0 && <div className="etq">{tags.join(' · ')}</div>}
                                </div>
                                <span className="pr">{formatMoney(item.price)}</span>
                                <div className="qty">
                                  {qty > 0 && (
                                    <>
                                      <button
                                        type="button"
                                        aria-label={`− ${item.name}`}
                                        onClick={() => decrementCartKey(item.id)}
                                      >
                                        −
                                      </button>
                                      <b>{qty}</b>
                                    </>
                                  )}
                                  <button
                                    type="button"
                                    className="mas"
                                    aria-label={`+ ${item.name}`}
                                    onClick={() => addMenuItem(item)}
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {cart.length > 0 && (
                <div className="ticket">
                  <div className="sec-h mb-1">{tr.tuSeleccion}</div>
                  {cart.map((line) => (
                    <div className="tl" key={line.key}>
                      <div>
                        <strong>{line.name}</strong>
                      </div>
                      <span className="tabular-nums font-bold">
                        {formatMoney(line.price * line.qty)}
                      </span>
                      <div className="qty">
                        <button
                          type="button"
                          aria-label={`− ${line.name}`}
                          onClick={() => decrementCartKey(line.key)}
                        >
                          −
                        </button>
                        <b>{line.qty}</b>
                        <button
                          type="button"
                          className="mas"
                          aria-label={`+ ${line.name}`}
                          onClick={() => incrementCartKey(line.key)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                  <input
                    maxLength={24}
                    autoComplete="given-name"
                    enterKeyHint="done"
                    placeholder={tr.nombreP}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                  <textarea
                    maxLength={120}
                    placeholder={tr.notaP}
                    value={kitchenNote}
                    onChange={(e) => setKitchenNote(e.target.value)}
                  />
                  <div className="tot">
                    <span>{tr.total}</span>
                    <b>{formatMoney(cartTotal)}</b>
                  </div>
                  <button type="button" className="b2 pri" onClick={handleStartOrder}>
                    {tr.enviar}
                  </button>
                </div>
              )}
            </section>
          )}

          {activeOrder && (
            <section className="mio" aria-label={tr.tuPedido}>
              <div className="sec-h mb-1.5">{tr.tuPedido}</div>
              {activeOrder.lineas.map((line) => (
                <div className="ml" key={line.lineId}>
                  <span className="q">{line.qty}×</span>
                  <span>{line.name}</span>
                  <span className={`est ${line.estado}`}>{tr[`e_${line.estado}`]}</span>
                </div>
              ))}
              <div className="tot mb-0">
                <span>{tr.gastado}</span>
                <b>{formatMoney(orderTotal)}</b>
              </div>
              {orderHasDrinks && (
                <div className="mio-acts">
                  <button type="button" className="b2 ronda" onClick={handleAnotherRound}>
                    {tr.otraRonda}
                  </button>
                </div>
              )}
            </section>
          )}

          <button type="button" className="btn" onClick={() => setConfirmKind('camarero')}>
            <span className="ico">
              <BellIcon />
            </span>
            <span className="tx">
              <b>{tr.llamar}</b>
              <small>{tr.llamarH}</small>
            </span>
          </button>

          <button type="button" className="btn" onClick={() => setPaymentOpen(true)}>
            <span className="ico">
              <CardIcon />
            </span>
            <span className="tx">
              <b>{tr.cuenta}</b>
              <small>{tr.cuentaH}</small>
            </span>
          </button>

          <button type="button" className="btn" onClick={() => setConfirmKind('envase')}>
            <span className="ico">
              <TakeawayBagIcon />
            </span>
            <span className="tx">
              <b>{tr.envase}</b>
              <small>{tr.envaseH}</small>
            </span>
          </button>

          <button
            type="button"
            className="btn"
            aria-expanded={fidOpen}
            onClick={() => setFidOpen((o) => !o)}
          >
            <span className="ico">
              <CoffeeCupIcon />
            </span>
            <span className="tx">
              <b>
                <span>{tr.fid}</span>
                <span className="beta">BETA · 2027</span>
              </b>
              <small>{tr.fidCafe}</small>
            </span>
          </button>

          {fidOpen && (
            <div className="caja fid-box">
              {!fidCard ? (
                <div>
                  <input
                    type="text"
                    placeholder="Tu nombre"
                    maxLength={40}
                    autoComplete="name"
                    value={fidName}
                    onChange={(e) => setFidName(e.target.value)}
                  />
                  <input
                    type="tel"
                    placeholder="Tu móvil"
                    inputMode="tel"
                    maxLength={20}
                    autoComplete="tel"
                    value={fidPhone}
                    onChange={(e) => setFidPhone(e.target.value)}
                  />
                  <label className="fid-ck">
                    <input
                      type="checkbox"
                      checked={fidAccepted}
                      onChange={(e) => setFidAccepted(e.target.checked)}
                    />
                    <span>
                      Acepto las{' '}
                      <a
                        href="#condiciones"
                        onClick={(e) => {
                          e.preventDefault();
                          setFidShowCond((s) => !s);
                        }}
                      >
                        condiciones
                      </a>{' '}
                      y que el local guarde mi nombre y mi móvil para gestionar mi tarjeta de fidelidad.
                    </span>
                  </label>
                  {fidShowCond && (
                    <ul className="fid-cond">
                      {VENUE.fidCondiciones.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  )}
                  <button type="button" className="b2 pri" onClick={handleSaveLoyalty}>
                    Ver o crear mi tarjeta
                  </button>
                </div>
              ) : (
                <div>
                  <div className="fid-hola">Hola, {fidCard.nombre}</div>
                  <div className="fid-parte">
                    <h4>
                      ☕ Visitas
                      <em>
                        {Math.min(fidCard.visitas, VENUE.fidPagadas)} / {VENUE.fidPagadas}
                      </em>
                    </h4>
                    <div className="fid-dots">
                      {Array.from({ length: VENUE.fidTotal }, (_, i) => {
                        const isFree = i === VENUE.fidTotal - 1;
                        const active = i < fidCard.visitas;
                        return (
                          <i key={i} className={`${isFree ? 'free' : ''} ${active ? 'on' : ''}`}>
                            {isFree ? '☕' : active ? '✓' : i + 1}
                          </i>
                        );
                      })}
                    </div>
                    <div className="fid-msg">
                      {fidCard.visitas >= VENUE.fidPagadas
                        ? '¡Tu próximo café es gratis! Díselo a la camarera.'
                        : `Te faltan ${VENUE.fidPagadas - fidCard.visitas} visitas para tu café gratis.`}
                    </div>
                    <div className="fid-vinc">✓ Esta visita suma cuando se pague la cuenta.</div>
                  </div>
                  <details className="fid-cond2">
                    <summary>Condiciones</summary>
                    <ul>
                      {VENUE.fidCondiciones.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </details>
                  <div className="fid-pie">
                    <button
                      type="button"
                      className="b2 sec"
                      onClick={() => setFidCard(null)}
                    >
                      No soy yo
                    </button>
                    <button
                      type="button"
                      className="link-b"
                      onClick={() => setConfirmKind('borrarFid')}
                    >
                      Borrar mi tarjeta
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <button type="button" className="btn" onClick={() => setFeedbackStep('menu')}>
            <span className="ico">
              <StarIcon />
            </span>
            <span className="tx">
              <b>{tr.resQ}</b>
              <small>{tr.resQH}</small>
            </span>
          </button>
        </main>

        {lastReceipt && (
          <button type="button" className="cta-btn" onClick={() => setReceiptOpen(true)}>
            {tr.ctaBtn} · {new Date(lastReceipt.fecha).toLocaleDateString()} ·{' '}
            {formatMoney(lastReceipt.total)}
          </button>
        )}

        <p className="pie">
          <button type="button" onClick={() => setPrivacyOpen(true)}>
            {PRIV_LABEL[lang]}
          </button>
        </p>
      </div>

      <footer className="dl-pie">
        <ImpulsoProStamp />
      </footer>

      {/* Countdown sheet before sending order */}
      {countdown !== null && (
        <div className="ov" role="alertdialog" aria-modal="true" aria-label={tr.atrasT}>
          <div className="sheet text-center">
            <h2>{tr.atrasT}</h2>
            <div
              aria-live="assertive"
              className="my-2 text-7xl font-black leading-none tabular-nums text-[var(--cyan)]"
            >
              {countdown}
            </div>
            <p>{tr.atrasP}</p>
            <button type="button" className="b2 pri" onClick={() => setCountdown(null)}>
              {tr.modificar}
            </button>
          </div>
        </div>
      )}

      {/* Confirm dialog */}
      {confirmKind && (
        <div
          className="ov"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmKind(null);
          }}
        >
          <div className="sheet">
            <h2>
              {confirmKind === 'camarero'
                ? tr.askcamarero
                : confirmKind === 'envase'
                  ? tr.askenvase
                  : tr.askborrar}
            </h2>
            <p>
              {confirmKind === 'camarero'
                ? tr.askcamareroP
                : confirmKind === 'envase'
                  ? tr.askenvaseP
                  : tr.askborrarP}
            </p>
            <div className="acts">
              <button type="button" className="b2 sec" onClick={() => setConfirmKind(null)}>
                {tr.cancelar}
              </button>
              <button
                type="button"
                className="b2 pri"
                onClick={() => {
                  if (confirmKind === 'borrarFid') {
                    handleDeleteLoyalty();
                  } else {
                    setConfirmKind(null);
                    showToast(tr.avisado);
                  }
                }}
              >
                {tr.confirmar}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment sheet */}
      <PaymentSheet
        open={paymentOpen}
        lang={lang}
        order={activeOrder}
        onClose={() => setPaymentOpen(false)}
        onRequestBill={handleRequestBill}
        onPayMobile={handleMobilePay}
      />

      {/* Feedback / review sheet */}
      {feedbackStep !== 'closed' && (
        <div
          className="ov"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFeedbackStep('closed');
          }}
        >
          <div className="sheet">
            {feedbackStep === 'menu' && (
              <div>
                <h2>{tr.resQ}</h2>
                <div className="fb-opc">
                  <a
                    className="btn"
                    href={VENUE.googleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setFeedbackStep('closed')}
                  >
                    <span className="ico">
                      <GoogleDotsIcon />
                    </span>
                    <span className="tx">
                      <b>{tr.resGoogle}</b>
                      <small>{tr.resGoogleH}</small>
                    </span>
                  </a>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setFeedbackStep('form')}
                  >
                    <span className="ico">
                      <MessageIcon />
                    </span>
                    <span className="tx">
                      <b>{tr.resMal}</b>
                      <small>{tr.resMalH}</small>
                    </span>
                  </button>
                </div>
                <button
                  type="button"
                  className="b2 sec mt-2.5"
                  onClick={() => setFeedbackStep('closed')}
                >
                  {tr.ahoraNo}
                </button>
              </div>
            )}

            {feedbackStep === 'form' && (
              <div>
                <h2>{tr.msgTit}</h2>
                <p>{tr.msgTxt}</p>
                <textarea
                  maxLength={500}
                  rows={4}
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                />
                <button
                  type="button"
                  className="b2 pri mt-2.5"
                  onClick={() => {
                    if (!feedbackText.trim()) {
                      showToast(tr.msgVacio);
                      return;
                    }
                    setFeedbackText('');
                    setFeedbackStep('done');
                  }}
                >
                  {tr.fbEnviar}
                </button>
                <button
                  type="button"
                  className="b2 sec mt-2"
                  onClick={() => setFeedbackStep('menu')}
                >
                  {tr.cancelar}
                </button>
              </div>
            )}

            {feedbackStep === 'done' && (
              <div className="text-center">
                <h2>{tr.fbFinTit}</h2>
                <p>{tr.fbFinTxt}</p>
                <button
                  type="button"
                  className="b2 sec"
                  onClick={() => setFeedbackStep('closed')}
                >
                  OK
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Receipt modal */}
      {receiptOpen && lastReceipt && (
        <div
          className="ov"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setReceiptOpen(false);
          }}
        >
          <div className="sheet">
            <div className="cta-cab">
              <b>{tr.ctaTit}</b>
              <span>
                {lastReceipt.local} · {lastReceipt.puesto}
              </span>
            </div>
            <div>
              {lastReceipt.lineas.map((l, idx) => (
                <div className="cta-l" key={`${l.name}-${idx}`}>
                  <span className="q">{l.qty}×</span>
                  <span>{l.name}</span>
                  <span className="p">{formatMoney(l.price * l.qty)}</span>
                </div>
              ))}
            </div>
            {lastReceipt.propina > 0 && (
              <div className="cta-f">
                <span>{tr.ctaProp}</span>
                <span>{formatMoney(lastReceipt.propina)}</span>
              </div>
            )}
            <div className="cta-f tot">
              <span>{tr.ctaTotal}</span>
              <span>{formatMoney(lastReceipt.total)}</span>
            </div>
            <p className="cta-nota">{tr.ctaNota}</p>
            <div className="cta-acts">
              <button
                type="button"
                className="b2 pri"
                onClick={async () => {
                  if (navigator.share) {
                    try {
                      await navigator.share({ title: lastReceipt.local, text: receiptText });
                      return;
                    } catch {
                      return;
                    }
                  }
                  await navigator.clipboard.writeText(receiptText).catch(() => {});
                  showToast(tr.ctaCopiado);
                }}
              >
                {tr.ctaComp}
              </button>
              <button
                type="button"
                className="b2 sec"
                onClick={async () => {
                  await navigator.clipboard.writeText(receiptText).catch(() => {});
                  showToast(tr.ctaCopiado);
                }}
              >
                {tr.ctaCopia}
              </button>
            </div>
            <button type="button" className="b2 sec" onClick={() => setReceiptOpen(false)}>
              {tr.ctaCerrar}
            </button>
          </div>
        </div>
      )}

      {/* Privacy sheet */}
      {privacyOpen && (
        <div
          className="ov"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPrivacyOpen(false);
          }}
        >
          <div className="sheet">
            <h2>{PRIV_LABEL[lang]}</h2>
            <p>
              Tus preferencias de idioma, tema, tarjeta de fidelidad y comprobantes de esta mesa se
              guardan únicamente en este dispositivo. Puedes borrar tu tarjeta en cualquier momento
              desde la sección de fidelidad.
            </p>
            <button type="button" className="b2 sec" onClick={() => setPrivacyOpen(false)}>
              {tr.cerrar}
            </button>
          </div>
        </div>
      )}

      {/* Order ready fullscreen alert */}
      {readyAlertOpen && activeOrder && (
        <div className="listo-f" role="alertdialog" aria-modal="true" aria-label={tr.listoTit}>
          <div className="big">{activeOrder.numero}</div>
          <h2>{tr.listoTit}</h2>
          <p>{table.isBar ? tr.listoBarra : tr.listoMesa2}</p>
          <button type="button" className="b2 pri" onClick={() => setReadyAlertOpen(false)}>
            {tr.vale}
          </button>
        </div>
      )}

      {/* Full-screen overlays */}
      <ReelsOverlay
        open={reelsOpen}
        lang={lang}
        cart={cart}
        onClose={() => setReelsOpen(false)}
        onAdd={(item) => {
          addMenuItem(item);
          showToast(`${item.name} · ${tr.rlAnadido}`);
        }}
        onRemove={(id) => decrementCartKey(id)}
      />

      <PhotoFrameOverlay
        open={photoOpen}
        lang={lang}
        celebrant={celebrant}
        initialStyle={photoInitialStyle}
        onClose={() => setPhotoOpen(false)}
        onToast={showToast}
      />

      <BirthdayOverlay
        open={birthdayOpen}
        lang={lang}
        celebrant={celebrant}
        onClose={() => setBirthdayOpen(false)}
        onCelebrate={(name, notify) => {
          setCelebrant(name);
          if (notify) showToast(tr.cuAvisado);
        }}
        onOpenPhoto={() => {
          setPhotoInitialStyle('cumple');
          setPhotoOpen(true);
        }}
        onAdd={(item) => {
          addMenuItem(item);
          showToast(`${item.name} · ${tr.rlAnadido}`);
        }}
      />

      <OrderTrackingOverlay
        open={trackingOpen}
        lang={lang}
        order={activeOrder}
        records={records}
        onClose={() => setTrackingOpen(false)}
        onOpenGames={() => setGamesOpen(true)}
      />

      <MiniGamesOverlay
        open={gamesOpen}
        lang={lang}
        theme={theme}
        records={records}
        onSaveRecord={handleSaveRecord}
        onClose={() => setGamesOpen(false)}
      />

      {toastMsg && (
        <div className="toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </>
  );
}
