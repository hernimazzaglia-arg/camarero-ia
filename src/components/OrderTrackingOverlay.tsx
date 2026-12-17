import { T, type LangCode } from '../data/translations';
import type { ActiveOrder, GameRecords, OrderStatus } from '../types';

interface OrderTrackingOverlayProps {
  open: boolean;
  lang: LangCode;
  order: ActiveOrder | null;
  records: GameRecords;
  onClose: () => void;
  onOpenGames: () => void;
}

export function getOverallStatus(order: ActiveOrder): OrderStatus {
  if (order.lineas.every((l) => l.estado === 'servido')) return 'servido';
  if (order.lineas.some((l) => l.estado === 'listo')) return 'listo';
  if (order.lineas.some((l) => l.estado === 'preparando')) return 'preparando';
  return 'pendiente';
}

export function getProgressStep(status: OrderStatus): number {
  if (status === 'servido') return 4;
  if (status === 'listo') return 3;
  if (status === 'preparando') return 2;
  return 1;
}

export function OrderTrackingOverlay({
  open,
  lang,
  order,
  records,
  onClose,
  onOpenGames,
}: OrderTrackingOverlayProps) {
  const tr = T[lang] || T.es;
  if (!open || !order) return null;

  const overall = getOverallStatus(order);
  const step = getProgressStep(overall);
  const statusLabel =
    overall === 'servido'
      ? tr.s_servido
      : overall === 'listo'
        ? tr.s_listo
        : overall === 'preparando'
          ? tr.s_cocina
          : tr.s_recibido;

  const bestRecord = Object.values(records).sort((a, b) => (b?.puntos || 0) - (a?.puntos || 0))[0];

  return (
    <div className="ov full" role="dialog" aria-modal="true" aria-label={tr.sigue}>
      <div className="full-in">
        <div className="full-h">
          <button type="button" className="volver" aria-label="Volver" onClick={onClose}>
            ‹
          </button>
          <h2>{tr.sigue}</h2>
        </div>

        <div className={`seg-num ${overall === 'listo' ? 'listo' : ''}`}>
          <div className="n">
            <small>{tr.pedidoN}</small>
            <b>{order.numero}</b>
          </div>
          <div className="st">
            <b>{statusLabel}</b>
            <div className="barras" aria-hidden="true">
              {[1, 2, 3, 4].map((idx) => (
                <i
                  key={idx}
                  className={
                    idx < step ? 'ok' : idx === step ? (overall === 'listo' ? 'ya' : 'va') : ''
                  }
                />
              ))}
            </div>
            <div className="seg-et">
              <span>{tr.s_recibido}</span>
              <span>{tr.s_cocina}</span>
              <span>{tr.s_listo}</span>
            </div>
          </div>
        </div>

        <div className="seg-list">
          {order.lineas.map((line) => (
            <div className="sl" key={line.lineId}>
              <span>
                <strong className="text-[var(--cyan)]">{line.qty}×</strong> {line.name}
              </span>
              <span className={`est ${line.estado}`}>{tr[`e_${line.estado}`]}</span>
            </div>
          ))}
        </div>

        <button type="button" className="juega" onClick={onOpenGames}>
          <span className="ic" aria-hidden="true">🎮</span>
          <span className="tx">
            <b>{tr.juega}</b>
            <small>
              {bestRecord
                ? String(tr.recordHoy)
                    .replace('{p}', String(bestRecord.puntos))
                    .replace('{q}', bestRecord.nombre)
                : tr.sinRecord}
            </small>
          </span>
          <span aria-hidden="true" className="text-2xl text-[var(--juega-sub)]">
            ›
          </span>
        </button>

        <div className="turn">
          <span className="h">{tr.ahoraBar}</span>
          <em>{tr.preparando}</em>
          {overall !== 'listo' && overall !== 'servido' ? (
            <i className="p mio">{order.numero}</i>
          ) : (
            <i className="p">{order.numero + 1}</i>
          )}
          <em>{tr.listos}</em>
          {overall === 'listo' || overall === 'servido' ? (
            <i className="l mio">{order.numero}</i>
          ) : (
            <i className="l">{Math.max(1, order.numero - 1)}</i>
          )}
        </div>

        <p className="seg-pie">{tr.vibraNota}</p>
      </div>
    </div>
  );
}
