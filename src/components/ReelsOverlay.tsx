import { useEffect, useRef, useState } from 'react';
import { CATEGORIES, REEL_ITEMS, formatMoney } from '../data/menu';
import { T, type LangCode } from '../data/translations';
import type { CartLine, MenuItem } from '../types';

interface ReelsOverlayProps {
  open: boolean;
  lang: LangCode;
  cart: CartLine[];
  onClose: () => void;
  onAdd: (item: MenuItem) => void;
  onRemove: (id: string) => void;
}

export function ReelsOverlay({ open, lang, cart, onClose, onAdd, onRemove }: ReelsOverlayProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const listRef = useRef<HTMLDivElement | null>(null);
  const tr = T[lang] || T.es;

  useEffect(() => {
    if (!open) return;
    setActiveIndex(0);
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    const container = listRef.current;
    if (container) container.scrollTop = 0;

    let observer: IntersectionObserver | null = null;
    if (container && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.intersectionRatio > 0.55) {
              const idx = Number((entry.target as HTMLElement).dataset.k || 0);
              setActiveIndex(idx);
            }
          });
        },
        { root: container, threshold: [0.55] },
      );
      container.querySelectorAll('.rl').forEach((el) => observer?.observe(el));
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      document.documentElement.style.overflow = prev;
      observer?.disconnect();
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const qtyOf = (id: string) => cart.filter((l) => l.id === id).reduce((s, l) => s + l.qty, 0);

  return (
    <div className="xp" role="dialog" aria-modal="true" aria-label={tr.rlBtn}>
      <div className="xp-cab">
        <b>▶ {tr.rlBtn}</b>
        <span className="xp-count">
          {activeIndex + 1} / {REEL_ITEMS.length}
        </span>
        <button type="button" className="xp-x" onClick={onClose}>
          ✕ {tr.cerrar2}
        </button>
      </div>

      <div className="reels-lista" ref={listRef}>
        {REEL_ITEMS.map((item, idx) => {
          const qty = qtyOf(item.id);
          const broken = failedImages[item.id];
          return (
            <section className="rl" key={item.id} data-k={idx}>
              {item.reelImage && !broken ? (
                <img
                  src={item.reelImage}
                  alt={item.name}
                  className="rl-img"
                  referrerPolicy="no-referrer"
                  onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
                />
              ) : (
                <div className="rl-img bg-gradient-to-br from-slate-900 via-cyan-950 to-indigo-950" />
              )}
              <div className="rl-g" />
              <div className="rl-i">
                <span className="ct">{CATEGORIES[item.cat]}</span>
                <h3>{item.name}</h3>
                {item.desc && <p>{item.desc}</p>}
                <div className="pr">{formatMoney(item.price)}</div>
              </div>
              <div className="rl-r">
                {qty > 0 && (
                  <button
                    type="button"
                    className="menos"
                    aria-label={`${tr.rlQuitado}: ${item.name}`}
                    onClick={() => onRemove(item.id)}
                  >
                    −
                  </button>
                )}
                <button
                  type="button"
                  className="add"
                  aria-label={`${tr.anadir}: ${item.name}`}
                  onClick={() => onAdd(item)}
                >
                  +
                  {qty > 0 && <span className="n">{qty}</span>}
                </button>
              </div>
              {idx === 0 && REEL_ITEMS.length > 1 && <div className="rl-pista">{tr.rlPista}</div>}
            </section>
          );
        })}
      </div>
    </div>
  );
}
