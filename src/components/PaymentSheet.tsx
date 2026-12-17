import { useMemo, useState } from 'react';
import { VENUE, formatMoney } from '../data/menu';
import { T, type LangCode } from '../data/translations';
import type { ActiveOrder } from '../types';
import { CardIcon, CashIcon } from './Icons';

interface PaymentSheetProps {
  open: boolean;
  lang: LangCode;
  order: ActiveOrder | null;
  onClose: () => void;
  onRequestBill: (method: 'tarjeta' | 'efectivo') => void;
  onPayMobile: (baseAmount: number, tipAmount: number, paidLineIds: string[]) => void;
}

export function PaymentSheet({
  open,
  lang,
  order,
  onClose,
  onRequestBill,
  onPayMobile,
}: PaymentSheetProps) {
  const [mode, setMode] = useState<'todo' | 'partes' | 'lineas'>('todo');
  const [people, setPeople] = useState(2);
  const [selectedLines, setSelectedLines] = useState<string[]>([]);
  const [tipPct, setTipPct] = useState<0 | 5 | 10>(0);
  const tr = T[lang] || T.es;

  const totalMesa = useMemo(
    () => (order ? order.lineas.reduce((s, l) => s + l.price * l.qty, 0) : 0),
    [order],
  );
  const paidSoFar = order ? order.pagado : 0;
  const remaining = Math.max(0, Math.round((totalMesa - paidSoFar) * 100) / 100);
  const showMobilePay = remaining > 0.005;

  const baseToPay = useMemo(() => {
    if (!order || !showMobilePay) return 0;
    if (mode === 'todo') return remaining;
    if (mode === 'partes') return Math.round((remaining / Math.max(2, people)) * 100) / 100;
    return order.lineas
      .filter((l) => !l.pagada && selectedLines.includes(l.lineId))
      .reduce((s, l) => s + l.price * l.qty, 0);
  }, [order, showMobilePay, mode, remaining, people, selectedLines]);

  const tipAmount = Math.round(baseToPay * (tipPct / 100) * 100) / 100;
  const finalAmount = Math.round((baseToPay + tipAmount) * 100) / 100;

  if (!open) return null;

  const toggleLine = (lineId: string) => {
    setSelectedLines((prev) =>
      prev.includes(lineId) ? prev.filter((id) => id !== lineId) : [...prev, lineId],
    );
  };

  return (
    <div
      className="ov"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pago-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet">
        <h2 id="pago-title">{tr.pagoTit}</h2>
        <p>{tr.pagoTxt}</p>
        {totalMesa > 0 && (
          <div className="pago-tot">
            {tr.llevas} {formatMoney(totalMesa)}
          </div>
        )}

        <div className="pago-g">
          <button type="button" onClick={() => onRequestBill('tarjeta')}>
            <CardIcon size={30} color="#22d3ee" />
            <span>{tr.tarjeta}</span>
          </button>
          <button type="button" onClick={() => onRequestBill('efectivo')}>
            <CashIcon />
            <span>{tr.efectivo}</span>
          </button>
        </div>

        {showMobilePay && order && (
          <div className="pago-movil">
            <p className="pm-t">{tr.pmTit}</p>
            {paidSoFar > 0 && (
              <p className="pm-falta">
                {String(tr.dvFalta)
                  .replace('{a}', formatMoney(paidSoFar))
                  .replace('{b}', formatMoney(remaining))}
              </p>
            )}

            <div className="pm-prop" role="group">
              <button type="button" aria-pressed={mode === 'todo'} onClick={() => setMode('todo')}>
                {tr.dvTodo}
              </button>
              <button
                type="button"
                aria-pressed={mode === 'partes'}
                onClick={() => setMode('partes')}
              >
                {tr.dvPartes}
              </button>
              <button
                type="button"
                aria-pressed={mode === 'lineas'}
                onClick={() => setMode('lineas')}
              >
                {tr.dvMio}
              </button>
            </div>

            {mode === 'partes' && (
              <div className="pm-partes">
                <button
                  type="button"
                  aria-label="−"
                  onClick={() => setPeople((n) => Math.max(2, n - 1))}
                >
                  −
                </button>
                <span>
                  <b>{people}</b> {tr.dvPersonas}
                </span>
                <button
                  type="button"
                  aria-label="+"
                  onClick={() => setPeople((n) => Math.min(20, n + 1))}
                >
                  +
                </button>
              </div>
            )}

            {mode === 'lineas' && (
              <div className="pm-lineas">
                {order.lineas.map((line) => (
                  <label key={line.lineId} className={line.pagada ? 'opacity-55' : ''}>
                    <input
                      type="checkbox"
                      disabled={line.pagada}
                      checked={Boolean(line.pagada) || selectedLines.includes(line.lineId)}
                      onChange={() => toggleLine(line.lineId)}
                    />
                    <span>
                      {line.qty}× {line.name} {line.pagada ? `(${tr.dvPagado})` : ''}
                    </span>
                    <em>{formatMoney(line.price * line.qty)}</em>
                  </label>
                ))}
              </div>
            )}

            <p className="pm-importe">
              {baseToPay > 0
                ? String(mode === 'partes' ? tr.dvCada : tr.dvPagaras).replace(
                    '{p}',
                    formatMoney(finalAmount),
                  )
                : tr.dvElige}
            </p>

            <div className="pm-prop" role="group">
              <button type="button" aria-pressed={tipPct === 0} onClick={() => setTipPct(0)}>
                {tr.pmSin}
              </button>
              <button type="button" aria-pressed={tipPct === 5} onClick={() => setTipPct(5)}>
                +5 %
              </button>
              <button type="button" aria-pressed={tipPct === 10} onClick={() => setTipPct(10)}>
                +10 %
              </button>
            </div>

            <button
              type="button"
              className="b2 pri"
              disabled={baseToPay <= 0}
              onClick={() => {
                const ids =
                  mode === 'todo'
                    ? order.lineas.map((l) => l.lineId)
                    : mode === 'lineas'
                      ? selectedLines
                      : [];
                onPayMobile(baseToPay, tipAmount, ids);
                setSelectedLines([]);
              }}
            >
              {tr.pmPagar}
            </button>

            <p className="pm-n pm-q">
              {String(tr.pmQuien).replace('{bar}', VENUE.nombreLocal)}
            </p>
            <p className="pm-n">{tr.pmNota}</p>
          </div>
        )}

        <button type="button" className="b2 sec mt-2.5" onClick={onClose}>
          {tr.cancelar}
        </button>
      </div>
    </div>
  );
}
