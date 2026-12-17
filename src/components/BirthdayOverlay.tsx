import { useEffect, useRef, useState } from 'react';
import { MENU_ITEMS, formatMoney } from '../data/menu';
import { T, type LangCode } from '../data/translations';
import type { MenuItem } from '../types';

interface BirthdayOverlayProps {
  open: boolean;
  lang: LangCode;
  celebrant: string;
  onClose: () => void;
  onCelebrate: (name: string, notifyStaff: boolean) => void;
  onOpenPhoto: () => void;
  onAdd: (item: MenuItem) => void;
}

const SUGGESTIONS = MENU_ITEMS.filter((i) => ['gin', 'cubata', 'copa', 'nachos'].includes(i.id));

export function BirthdayOverlay({
  open,
  lang,
  celebrant,
  onClose,
  onCelebrate,
  onOpenPhoto,
  onAdd,
}: BirthdayOverlayProps) {
  const [name, setName] = useState(celebrant);
  const [notifyStaff, setNotifyStaff] = useState(true);
  const [celebrating, setCelebrating] = useState(Boolean(celebrant));
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tr = T[lang] || T.es;

  useEffect(() => {
    if (open) {
      setName(celebrant);
      setCelebrating(Boolean(celebrant));
    }
  }, [open, celebrant]);

  useEffect(() => {
    if (!open || !celebrating) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const colors = ['#f472b6', '#fbbf24', '#22d3ee', '#a78bfa', '#34d399', '#fb7185'];
    const pieces = Array.from({ length: 75 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      w: 6 + Math.random() * 8,
      h: 10 + Math.random() * 10,
      vy: 1.8 + Math.random() * 3.2,
      vx: (Math.random() - 0.5) * 1.6,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.14,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    let raf = 0;
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y > canvas.height + 20) {
          p.y = -20;
          p.x = Math.random() * canvas.width;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [open, celebrating]);

  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return;
    setCelebrating(true);
    onCelebrate(clean, notifyStaff);
  };

  return (
    <div className="xp xp-cumple" role="dialog" aria-modal="true" aria-label={tr.cuBtn}>
      <div className="xp-cab">
        <b>🎂 {tr.cuBtn}</b>
        <button type="button" className="xp-x" onClick={onClose}>
          ✕ {tr.cerrar2}
        </button>
      </div>

      {celebrating && <canvas ref={canvasRef} className="cu-conf" aria-hidden="true" />}

      {!celebrating ? (
        <form className="cu-f" onSubmit={handleSubmit}>
          <h2>{tr.cuTit}</h2>
          <input
            className="cu-nom"
            maxLength={30}
            autoComplete="off"
            enterKeyHint="done"
            placeholder={tr.cuNom}
            aria-label={tr.cuNom}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <label className="cu-ck">
            <input
              type="checkbox"
              checked={notifyStaff}
              onChange={(e) => setNotifyStaff(e.target.checked)}
            />
            <span>{tr.cuAviso}</span>
          </label>
          <button type="submit" className="cu-ok">
            🎉 {tr.cuOk}
          </button>
        </form>
      ) : (
        <div className="cu-fiesta">
          <div className="cu-tarta" aria-hidden="true">🎂</div>
          <h2>{String(tr.cuFeliz).replace('{n}', celebrant || name)}</h2>
          <button
            type="button"
            className="cu-ok"
            onClick={() => {
              onClose();
              onOpenPhoto();
            }}
          >
            📸 {tr.cuFoto}
          </button>
          <h3 className="mt-4 text-lg font-extrabold">{tr.cuPedir}</h3>
          <div className="grid gap-2">
            {SUGGESTIONS.map((item) => (
              <div className="cu-li" key={item.id}>
                <b>{item.name}</b>
                <span>{formatMoney(item.price)}</span>
                <button
                  type="button"
                  aria-label={`${tr.anadir}: ${item.name}`}
                  onClick={() => onAdd(item)}
                >
                  +
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
