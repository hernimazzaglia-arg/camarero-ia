import { useCallback, useEffect, useRef, useState } from 'react';
import { VENUE } from '../data/menu';
import { T, type LangCode } from '../data/translations';
import type { FrameStyleId } from '../types';

interface PhotoFrameOverlayProps {
  open: boolean;
  lang: LangCode;
  celebrant: string;
  initialStyle?: FrameStyleId;
  onClose: () => void;
  onToast: (msg: string) => void;
}

const BASE_STYLES: FrameStyleId[] = ['neon', 'placa', 'polaroid', 'galeria', 'revista', 'cine'];

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource | null,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  if (!img) {
    ctx.clearRect(x, y, w, h);
    return;
  }
  const source = img as HTMLCanvasElement | HTMLImageElement | HTMLVideoElement;
  const iw =
    'videoWidth' in source && source.videoWidth
      ? source.videoWidth
      : 'naturalWidth' in source && source.naturalWidth
        ? source.naturalWidth
        : source.width || w;
  const ih =
    'videoHeight' in source && source.videoHeight
      ? source.videoHeight
      : 'naturalHeight' in source && source.naturalHeight
        ? source.naturalHeight
        : source.height || h;
  const scale = Math.max(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  ctx.restore();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWordmark(
  ctx: CanvasRenderingContext2D,
  logo: HTMLImageElement | null,
  cx: number,
  baselineY: number,
  height: number,
  color: string,
) {
  if (logo && logo.complete && logo.naturalWidth > 0) {
    const width = Math.round((logo.naturalWidth / logo.naturalHeight) * height);
    const off = document.createElement('canvas');
    off.width = width;
    off.height = height;
    const octx = off.getContext('2d');
    if (octx) {
      octx.drawImage(logo, 0, 0, width, height);
      octx.globalCompositeOperation = 'source-in';
      octx.fillStyle = color;
      octx.fillRect(0, 0, width, height);
      ctx.drawImage(off, Math.round(cx - width / 2), Math.round(baselineY - height * 0.85));
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      return;
    }
  }
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.font = `900 ${Math.round(height * 1.15)}px "Source Sans 3", "Outfit", sans-serif`;
  ctx.fillText('bakano', cx, baselineY);
}

function renderFrame(
  ctx: CanvasRenderingContext2D,
  style: FrameStyleId,
  img: CanvasImageSource | null,
  logo: HTMLImageElement | null,
  lang: LangCode,
  celebrant: string,
  tr: Record<string, string>,
) {
  const W = 1080;
  const H = 1350;
  ctx.clearRect(0, 0, W, H);
  const locale = lang === 'zh' ? 'zh-CN' : lang;
  const dateStr = new Date().toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const bar = VENUE.nombreLocal;
  const insta = `@${VENUE.insta}`;
  const frase = celebrant
    ? String(tr.cuMarco || '¡Feliz cumple, {n}!').replace('{n}', celebrant)
    : VENUE.fraseFoto;

  if (style === 'polaroid') {
    ctx.fillStyle = '#f6f3ec';
    ctx.fillRect(0, 0, W, H);
    drawCover(ctx, img, 64, 68, W - 128, 980);
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 4;
    ctx.strokeRect(64, 68, W - 128, 980);
    drawWordmark(ctx, logo, W / 2, 1148, 60, '#1f2937');
    ctx.fillStyle = '#4b5563';
    ctx.font = '600 30px "Outfit", sans-serif';
    ctx.fillText(frase, W / 2, 1206);
    ctx.fillStyle = '#6b7280';
    ctx.font = '700 24px "Outfit", sans-serif';
    ctx.fillText(`${insta} · ${dateStr}`, W / 2, 1272);
    return;
  }

  if (style === 'galeria') {
    ctx.fillStyle = '#fafaf9';
    ctx.fillRect(0, 0, W, H);
    drawCover(ctx, img, 96, 110, W - 192, 920);
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 3;
    ctx.strokeRect(84, 98, W - 168, 944);
    drawWordmark(ctx, logo, W / 2, 1140, 56, '#111827');
    ctx.fillStyle = '#52525b';
    ctx.font = '500 italic 28px "Playfair Display", Georgia, serif';
    ctx.fillText(frase, W / 2, 1196);
    ctx.font = '600 22px "Outfit", sans-serif';
    ctx.fillText(`${insta}   |   ${dateStr.toUpperCase()}`, W / 2, 1258);
    return;
  }

  if (style === 'cine') {
    drawCover(ctx, img, 0, 170, W, H - 340);
    ctx.fillStyle = '#050507';
    ctx.fillRect(0, 0, W, 170);
    ctx.fillRect(0, H - 170, W, 170);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.textAlign = 'center';
    ctx.font = '700 26px "Outfit", sans-serif';
    ctx.fillText(String(tr.fmPresenta || '{i} presenta').replace('{i}', insta).toUpperCase(), W / 2, 102);
    drawWordmark(ctx, logo, W / 2, H - 78, 64, '#ffffff');
    ctx.fillStyle = '#fde68a';
    ctx.font = '500 italic 28px "Playfair Display", Georgia, serif';
    ctx.fillText(frase, W / 2, H - 36);
    return;
  }

  // Full-bleed photo base
  drawCover(ctx, img, 0, 0, W, H);
  const grad = ctx.createLinearGradient(0, 820, 0, H);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.78)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 820, W, H - 820);

  if (style === 'revista') {
    const topGrad = ctx.createLinearGradient(0, 0, 0, 320);
    topGrad.addColorStop(0, 'rgba(0,0,0,0.68)');
    topGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, W, 320);
    drawWordmark(ctx, logo, W / 2, 172, 116, '#ffffff');
    ctx.font = '700 26px "Outfit", sans-serif';
    ctx.fillText(`${tr.fmEdicion || 'EDICIÓN ESPECIAL'} · ${dateStr}`.toUpperCase(), W / 2, 224);
    ctx.textAlign = 'left';
    ctx.font = '700 italic 48px "Playfair Display", Georgia, serif';
    ctx.fillText(frase, 64, 1200);
    ctx.font = '800 30px "Outfit", sans-serif';
    ctx.fillStyle = '#22d3ee';
    ctx.fillText(insta, 64, 1262);
    return;
  }

  if (style === 'placa') {
    const px = 110;
    const py = 1040;
    const pw = W - 220;
    const ph = 225;
    const bronze = ctx.createLinearGradient(px, py, px + pw, py + ph);
    bronze.addColorStop(0, '#5c3a1c');
    bronze.addColorStop(0.25, '#c48a4f');
    bronze.addColorStop(0.5, '#f2c98f');
    bronze.addColorStop(0.75, '#8a5a2b');
    bronze.addColorStop(1, '#4e3016');
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 24;
    roundRect(ctx, px, py, pw, ph, 22);
    ctx.fillStyle = bronze;
    ctx.fill();
    ctx.restore();
    roundRect(ctx, px + 14, py + 14, pw - 28, ph - 28, 14);
    ctx.strokeStyle = 'rgba(42,22,8,0.55)';
    ctx.lineWidth = 4;
    ctx.stroke();
    drawWordmark(ctx, logo, W / 2, py + 98, 62, '#241205');
    ctx.font = '700 28px "Outfit", sans-serif';
    ctx.fillText(frase, W / 2, py + 148);
    ctx.font = '700 22px "Outfit", sans-serif';
    ctx.fillText(`${insta} · ${dateStr}`, W / 2, py + 190);
    return;
  }

  if (style === 'cumple') {
    const border = ctx.createLinearGradient(0, 0, W, H);
    border.addColorStop(0, '#f472b6');
    border.addColorStop(0.5, '#fbbf24');
    border.addColorStop(1, '#db2777');
    ctx.strokeStyle = border;
    ctx.lineWidth = 24;
    roundRect(ctx, 28, 28, W - 56, H - 56, 40);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = '72px sans-serif';
    ctx.fillText('🎂', W / 2, 140);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 66px "Outfit", sans-serif';
    ctx.fillText(frase, W / 2, 1140);
    ctx.fillStyle = '#fde68a';
    ctx.font = '800 36px "Outfit", sans-serif';
    ctx.fillText(`${bar} · ${insta}`, W / 2, 1208);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = '600 26px "Outfit", sans-serif';
    ctx.fillText(dateStr, W / 2, 1260);
    return;
  }

  // Default: neon
  const neon = ctx.createLinearGradient(0, 0, W, H);
  neon.addColorStop(0, '#22d3ee');
  neon.addColorStop(1, '#818cf8');
  ctx.save();
  ctx.shadowColor = '#22d3ee';
  ctx.shadowBlur = 24;
  ctx.strokeStyle = neon;
  ctx.lineWidth = 10;
  roundRect(ctx, 38, 38, W - 76, H - 76, 36);
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'center';
  drawWordmark(ctx, logo, W / 2, 1138, 74, '#ffffff');
  ctx.fillStyle = '#22d3ee';
  ctx.font = '700 34px "Outfit", sans-serif';
  ctx.fillText(frase, W / 2, 1198);
  ctx.fillStyle = 'rgba(244,246,251,0.88)';
  ctx.font = '700 26px "Outfit", sans-serif';
  ctx.fillText(`${insta} · ${dateStr}`, W / 2, 1254);
}

export function PhotoFrameOverlay({
  open,
  lang,
  celebrant,
  initialStyle,
  onClose,
  onToast,
}: PhotoFrameOverlayProps) {
  const tr = T[lang] || T.es;
  const styles: FrameStyleId[] = celebrant ? ['cumple', ...BASE_STYLES] : BASE_STYLES;
  const [style, setStyle] = useState<FrameStyleId>(initialStyle || (celebrant ? 'cumple' : 'neon'));
  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  const [camReady, setCamReady] = useState(false);
  const [camError, setCamError] = useState(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const capturedSourceRef = useRef<CanvasImageSource | null>(null);
  const blobRef = useRef<Blob | null>(null);
  const logoRef = useRef<HTMLImageElement | null>(null);
  const [logoLoaded, setLogoLoaded] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      logoRef.current = img;
      setLogoLoaded(true);
    };
    img.src = '/assets/bakano-wordmark.png';
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCamReady(false);
  }, []);

  const compose = useCallback(
    (source: CanvasImageSource, targetStyle: FrameStyleId) => {
      const cv = document.createElement('canvas');
      cv.width = 1080;
      cv.height = 1350;
      const ctx = cv.getContext('2d');
      if (!ctx) return;
      renderFrame(ctx, targetStyle, source, logoRef.current, lang, celebrant, tr);
      cv.toBlob(
        (blob) => {
          if (!blob) return;
          blobRef.current = blob;
          setResultUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return URL.createObjectURL(blob);
          });
        },
        'image/jpeg',
        0.92,
      );
    },
    [lang, celebrant, tr],
  );

  const startCamera = useCallback(async () => {
    stopCamera();
    setCamError(false);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('no-camera');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 1080 }, height: { ideal: 1350 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCamReady(true);
    } catch {
      setCamError(true);
      setCamReady(false);
    }
  }, [facing, stopCamera]);

  useEffect(() => {
    if (!open) {
      stopCamera();
      return;
    }
    const next = initialStyle || (celebrant ? 'cumple' : 'neon');
    setStyle(next);
    capturedSourceRef.current = null;
    setResultUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    void startCamera();
    return () => {
      stopCamera();
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, initialStyle, celebrant, onClose, startCamera, stopCamera]);

  useEffect(() => {
    if (!open) return;
    if (capturedSourceRef.current && resultUrl) {
      compose(capturedSourceRef.current, style);
      return;
    }
    const cv = overlayCanvasRef.current;
    if (!cv) return;
    cv.width = 1080;
    cv.height = 1350;
    const ctx = cv.getContext('2d');
    if (ctx) renderFrame(ctx, style, null, logoRef.current, lang, celebrant, tr);
  }, [open, style, lang, celebrant, tr, resultUrl, compose, logoLoaded]);

  if (!open) return null;

  const handleCapture = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const snap = document.createElement('canvas');
    snap.width = v.videoWidth;
    snap.height = v.videoHeight;
    const ctx = snap.getContext('2d');
    if (!ctx) return;
    if (facing === 'user') {
      ctx.translate(snap.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(v, 0, 0);
    capturedSourceRef.current = snap;
    stopCamera();
    compose(snap, style);
  };

  const handleGallery = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      capturedSourceRef.current = img;
      stopCamera();
      compose(img, style);
      URL.revokeObjectURL(url);
    };
    img.src = url;
    e.target.value = '';
  };

  const fileName = `bakano-${new Date().toISOString().slice(0, 10)}.jpg`;

  const handleDownload = () => {
    if (!resultUrl) return;
    const a = document.createElement('a');
    a.href = resultUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    onToast(tr.fmGuardar);
  };

  const handleShare = async () => {
    if (!blobRef.current) return;
    const file = new File([blobRef.current], fileName, { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: VENUE.nombreLocal });
        return;
      } catch {
        return;
      }
    }
    handleDownload();
  };

  const handleRetake = () => {
    capturedSourceRef.current = null;
    blobRef.current = null;
    setResultUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    void startCamera();
  };

  const styleLabels = (tr.fmEstilos || {}) as Record<string, string>;

  return (
    <div className="xp" role="dialog" aria-modal="true" aria-label={tr.fmBtn}>
      <div className="xp-cab">
        <b>📸 {tr.fmBtn}</b>
        <button type="button" className="xp-x" onClick={onClose}>
          ✕ {tr.cerrar2}
        </button>
      </div>

      <div className="fm-vista">
        {!resultUrl ? (
          <>
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className={facing === 'user' ? 'fm-mirror' : ''}
            />
            <canvas ref={overlayCanvasRef} aria-hidden="true" />
            {camError && <p className="fm-aviso">{tr.fmSinCam}</p>}
          </>
        ) : (
          <img src={resultUrl} alt={VENUE.nombreLocal} />
        )}
      </div>

      <div className="fm-est" role="radiogroup" aria-label={tr.fmEstilo}>
        {styles.map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={s === style}
            onClick={() => setStyle(s)}
          >
            {s === 'cumple' ? '🎂 Cumple' : styleLabels[s] || s}
          </button>
        ))}
      </div>

      {!resultUrl ? (
        <div className="fm-bt">
          <label className="fm-s">
            <span aria-hidden="true">🖼️</span>
            <input type="file" accept="image/*" hidden onChange={handleGallery} />
            <small>{tr.fmGal}</small>
          </label>
          <button
            type="button"
            className="fm-disp"
            aria-label={tr.fmDisp}
            disabled={!camReady}
            onClick={handleCapture}
          />
          <button
            type="button"
            className="fm-s"
            onClick={() => setFacing((f) => (f === 'user' ? 'environment' : 'user'))}
          >
            <span aria-hidden="true">🔄</span>
            <small>{tr.fmGira}</small>
          </button>
        </div>
      ) : (
        <div className="fm-bt">
          <button type="button" className="fm-s" onClick={handleRetake}>
            <span aria-hidden="true">↺</span>
            <small>{tr.fmOtra}</small>
          </button>
          <button type="button" className="fm-comp" onClick={handleShare}>
            {tr.fmComp}
          </button>
          <button type="button" className="fm-s" onClick={handleDownload}>
            <span aria-hidden="true">⬇</span>
            <small>{tr.fmGuardar}</small>
          </button>
        </div>
      )}
    </div>
  );
}
