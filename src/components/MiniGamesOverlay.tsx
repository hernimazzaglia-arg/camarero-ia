import { useCallback, useEffect, useRef, useState } from 'react';
import { T, type LangCode } from '../data/translations';
import type { GameRecords, MiniGameId, ThemeMode } from '../types';

interface MiniGamesOverlayProps {
  open: boolean;
  lang: LangCode;
  theme: ThemeMode;
  records: GameRecords;
  onSaveRecord: (game: MiniGameId, score: number, name: string) => void;
  onClose: () => void;
}

const MEM_EMOJIS = ['🍺', '🍔', '🍕', '🍟', '🌮', '🍸', '☕', '🥗'];

function SnakeBoard({
  theme,
  round,
  onScore,
  onGameOver,
}: {
  theme: ThemeMode;
  round: number;
  onScore: (s: number) => void;
  onGameOver: (s: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dirRef = useRef<{ x: number; y: number }>({ x: 1, y: 0 });
  const nextDirRef = useRef<{ x: number; y: number }>({ x: 1, y: 0 });

  const setDir = useCallback((x: number, y: number) => {
    const cur = dirRef.current;
    if (cur.x === -x && cur.y === -y) return;
    nextDirRef.current = { x, y };
  }, []);

  useEffect(() => {
    const cols = 15;
    const rows = 15;
    const cell = 20;
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let snake = [
      { x: 7, y: 7 },
      { x: 6, y: 7 },
      { x: 5, y: 7 },
    ];
    dirRef.current = { x: 1, y: 0 };
    nextDirRef.current = { x: 1, y: 0 };
    let score = 0;
    let alive = true;

    const placeFood = () => {
      let pt = { x: 10, y: 7 };
      for (let i = 0; i < 100; i++) {
        const cand = { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows) };
        if (!snake.some((s) => s.x === cand.x && s.y === cand.y)) {
          pt = cand;
          break;
        }
      }
      return pt;
    };
    let food = placeFood();
    onScore(0);

    const isLight = theme === 'claro';
    const bg = isLight ? '#eef0f5' : '#111318';
    const grid = isLight ? '#e2e6ef' : '#171a22';
    const headCol = isLight ? '#0e7490' : '#a5f3fc';
    const bodyCol = isLight ? '#0891b2' : '#22d3ee';
    const foodCol = isLight ? '#be185d' : '#f472b6';

    const draw = () => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, cols * cell, rows * cell);
      ctx.fillStyle = grid;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          ctx.fillRect(c * cell + 1, r * cell + 1, cell - 2, cell - 2);
        }
      }
      ctx.fillStyle = foodCol;
      ctx.beginPath();
      ctx.roundRect(food.x * cell + 2, food.y * cell + 2, cell - 4, cell - 4, 6);
      ctx.fill();
      snake.forEach((seg, idx) => {
        ctx.fillStyle = idx === 0 ? headCol : bodyCol;
        ctx.beginPath();
        ctx.roundRect(seg.x * cell + 1, seg.y * cell + 1, cell - 2, cell - 2, 5);
        ctx.fill();
      });
    };

    const step = () => {
      if (!alive) return;
      dirRef.current = nextDirRef.current;
      const head = { x: snake[0].x + dirRef.current.x, y: snake[0].y + dirRef.current.y };
      if (
        head.x < 0 ||
        head.y < 0 ||
        head.x >= cols ||
        head.y >= rows ||
        snake.some((s) => s.x === head.x && s.y === head.y)
      ) {
        alive = false;
        clearInterval(timer);
        onGameOver(score);
        return;
      }
      snake = [head, ...snake];
      if (head.x === food.x && head.y === food.y) {
        score += 10;
        onScore(score);
        food = placeFood();
      } else {
        snake.pop();
      }
      draw();
    };

    draw();
    const timer = window.setInterval(step, 145);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') { e.preventDefault(); setDir(0, -1); }
      if (e.key === 'ArrowDown') { e.preventDefault(); setDir(0, 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); setDir(-1, 0); }
      if (e.key === 'ArrowRight') { e.preventDefault(); setDir(1, 0); }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearInterval(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [theme, round, onScore, onGameOver, setDir]);

  return (
    <div>
      <canvas ref={canvasRef} width={300} height={300} className="jg-canvas" aria-label="Serpiente" />
      <div className="jg-pad cruz">
        <button type="button" className="arr" aria-label="Arriba" onClick={() => setDir(0, -1)}>▲</button>
        <button type="button" className="izq" aria-label="Izquierda" onClick={() => setDir(-1, 0)}>◀</button>
        <button type="button" className="aba" aria-label="Abajo" onClick={() => setDir(0, 1)}>▼</button>
        <button type="button" className="der" aria-label="Derecha" onClick={() => setDir(1, 0)}>▶</button>
      </div>
    </div>
  );
}

const SHAPES = [
  [[1, 1, 1, 1]],
  [[1, 1], [1, 1]],
  [[0, 1, 0], [1, 1, 1]],
  [[1, 0, 0], [1, 1, 1]],
  [[0, 0, 1], [1, 1, 1]],
  [[0, 1, 1], [1, 1, 0]],
  [[1, 1, 0], [0, 1, 1]],
];
const SHAPE_COLORS = ['#22d3ee', '#e8b923', '#a78bfa', '#f97316', '#38bdf8', '#22c55e', '#f472b6'];

function BlocksBoard({
  theme,
  round,
  onScore,
  onGameOver,
}: {
  theme: ThemeMode;
  round: number;
  onScore: (s: number) => void;
  onGameOver: (s: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const actionRef = useRef<(cmd: 'left' | 'right' | 'down' | 'rot') => void>(() => {});

  useEffect(() => {
    const cols = 10;
    const rows = 16;
    const cell = 22;
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const board: (string | null)[][] = Array.from({ length: rows }, () => Array(cols).fill(null));
    let score = 0;
    let alive = true;
    onScore(0);

    const spawn = () => {
      const idx = Math.floor(Math.random() * SHAPES.length);
      const shape = SHAPES[idx].map((r) => [...r]);
      return { shape, color: SHAPE_COLORS[idx], x: Math.floor((cols - shape[0].length) / 2), y: 0 };
    };
    let piece = spawn();

    const collides = (sh: number[][], ox: number, oy: number) => {
      for (let r = 0; r < sh.length; r++) {
        for (let c = 0; c < sh[r].length; c++) {
          if (!sh[r][c]) continue;
          const nx = ox + c;
          const ny = oy + r;
          if (nx < 0 || nx >= cols || ny >= rows) return true;
          if (ny >= 0 && board[ny][nx]) return true;
        }
      }
      return false;
    };

    const isLight = theme === 'claro';
    const bg = isLight ? '#eef0f5' : '#111318';
    const grid = isLight ? '#e2e6ef' : '#171a22';

    const draw = () => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, cols * cell, rows * cell);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          ctx.fillStyle = board[r][c] || grid;
          ctx.fillRect(c * cell + 1, r * cell + 1, cell - 2, cell - 2);
        }
      }
      ctx.fillStyle = piece.color;
      piece.shape.forEach((row, r) =>
        row.forEach((v, c) => {
          if (v) ctx.fillRect((piece.x + c) * cell + 1, (piece.y + r) * cell + 1, cell - 2, cell - 2);
        }),
      );
    };

    const lock = () => {
      piece.shape.forEach((row, r) =>
        row.forEach((v, c) => {
          if (v && piece.y + r >= 0) board[piece.y + r][piece.x + c] = piece.color;
        }),
      );
      let cleared = 0;
      for (let r = rows - 1; r >= 0; r--) {
        if (board[r].every(Boolean)) {
          board.splice(r, 1);
          board.unshift(Array(cols).fill(null));
          cleared++;
          r++;
        }
      }
      if (cleared) {
        score += cleared * 100;
        onScore(score);
      }
      piece = spawn();
      if (collides(piece.shape, piece.x, piece.y)) {
        alive = false;
        clearInterval(timer);
        onGameOver(score);
      }
    };

    const runCmd = (cmd: 'left' | 'right' | 'down' | 'rot') => {
      if (!alive) return;
      if (cmd === 'left' && !collides(piece.shape, piece.x - 1, piece.y)) piece.x--;
      if (cmd === 'right' && !collides(piece.shape, piece.x + 1, piece.y)) piece.x++;
      if (cmd === 'down') {
        if (!collides(piece.shape, piece.x, piece.y + 1)) piece.y++;
        else lock();
      }
      if (cmd === 'rot') {
        const rotated = piece.shape[0].map((_, i) => piece.shape.map((row) => row[i]).reverse());
        if (!collides(rotated, piece.x, piece.y)) piece.shape = rotated;
      }
      draw();
    };
    actionRef.current = runCmd;

    draw();
    const timer = window.setInterval(() => runCmd('down'), 480);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); runCmd('left'); }
      if (e.key === 'ArrowRight') { e.preventDefault(); runCmd('right'); }
      if (e.key === 'ArrowDown') { e.preventDefault(); runCmd('down'); }
      if (e.key === 'ArrowUp' || e.key === ' ') { e.preventDefault(); runCmd('rot'); }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearInterval(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [theme, round, onScore, onGameOver]);

  return (
    <div>
      <canvas ref={canvasRef} width={220} height={352} className="jg-canvas" aria-label="Bloques" />
      <div className="jg-pad">
        <button type="button" aria-label="Izquierda" onClick={() => actionRef.current('left')}>◀</button>
        <button type="button" aria-label="Girar" onClick={() => actionRef.current('rot')}>↻</button>
        <button type="button" aria-label="Bajar" onClick={() => actionRef.current('down')}>▼</button>
        <button type="button" aria-label="Derecha" onClick={() => actionRef.current('right')}>▶</button>
      </div>
    </div>
  );
}

function MemoryBoard({
  round,
  onScore,
  onGameOver,
}: {
  round: number;
  onScore: (s: number) => void;
  onGameOver: (s: number) => void;
}) {
  const [deck, setDeck] = useState<string[]>([]);
  const [openIdx, setOpenIdx] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const lockRef = useRef(false);

  useEffect(() => {
    const cards = [...MEM_EMOJIS, ...MEM_EMOJIS].sort(() => Math.random() - 0.5);
    setDeck(cards);
    setOpenIdx([]);
    setMatched([]);
    setMoves(0);
    lockRef.current = false;
    onScore(0);
  }, [round, onScore]);

  const flip = (idx: number) => {
    if (lockRef.current || openIdx.includes(idx) || matched.includes(idx)) return;
    const next = [...openIdx, idx];
    setOpenIdx(next);
    if (next.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const [a, b] = next;
      if (deck[a] === deck[b]) {
        const nextMatched = [...matched, a, b];
        setMatched(nextMatched);
        setOpenIdx([]);
        const pts = Math.max(20, nextMatched.length * 60 - nextMoves * 5);
        onScore(pts);
        if (nextMatched.length === deck.length) {
          onGameOver(pts);
        }
      } else {
        lockRef.current = true;
        window.setTimeout(() => {
          setOpenIdx([]);
          lockRef.current = false;
        }, 620);
      }
    }
  };

  return (
    <div className="jg-mem">
      {deck.map((emoji, idx) => {
        const isMatched = matched.includes(idx);
        const isOpen = openIdx.includes(idx);
        return (
          <button
            key={`${round}-${idx}`}
            type="button"
            className={isMatched ? 'ok' : isOpen ? 'on' : ''}
            aria-label={isOpen || isMatched ? emoji : `Carta ${idx + 1}`}
            onClick={() => flip(idx)}
          >
            <span>{emoji}</span>
          </button>
        );
      })}
    </div>
  );
}

export function MiniGamesOverlay({
  open,
  lang,
  theme,
  records,
  onSaveRecord,
  onClose,
}: MiniGamesOverlayProps) {
  const [game, setGame] = useState<MiniGameId>('serpiente');
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [finished, setFinished] = useState(false);
  const [nickname, setNickname] = useState('');
  const [savedRecord, setSavedRecord] = useState(false);
  const tr = T[lang] || T.es;

  const currentRec = records[game];
  const isNewRecord = finished && score > 0 && (!currentRec || score > currentRec.puntos) && !savedRecord;

  const handleSelectGame = (g: MiniGameId) => {
    setGame(g);
    setFinished(false);
    setSavedRecord(false);
    setScore(0);
    setRound((r) => r + 1);
  };

  const handleRestart = () => {
    setFinished(false);
    setSavedRecord(false);
    setScore(0);
    setRound((r) => r + 1);
  };

  const handleGameOver = useCallback((finalScore: number) => {
    setScore(finalScore);
    setFinished(true);
  }, []);

  if (!open) return null;

  return (
    <div className="ov full" role="dialog" aria-modal="true" aria-label={tr.juega}>
      <div className="full-in">
        <div className="full-h">
          <button type="button" className="volver" aria-label="Volver" onClick={onClose}>
            ‹
          </button>
          <div className="min-w-0 flex-1">
            <h2>{tr.juega}</h2>
            <small className="text-xs text-[var(--muted)]">
              {currentRec
                ? String(tr.recordHoy)
                    .replace('{p}', String(currentRec.puntos))
                    .replace('{q}', currentRec.nombre)
                : tr.sinRecord}
            </small>
          </div>
          <div className="jg-pts">
            <b>{score}</b>
            <small>PTS</small>
          </div>
        </div>

        <div className="jg-tabs">
          <button
            type="button"
            className={game === 'serpiente' ? 'on' : ''}
            onClick={() => handleSelectGame('serpiente')}
          >
            {tr.serpiente}
          </button>
          <button
            type="button"
            className={game === 'bloques' ? 'on' : ''}
            onClick={() => handleSelectGame('bloques')}
          >
            {tr.bloques}
          </button>
          <button
            type="button"
            className={game === 'memoria' ? 'on' : ''}
            onClick={() => handleSelectGame('memoria')}
          >
            {tr.memoria}
          </button>
        </div>

        <div className="my-2">
          {game === 'serpiente' && (
            <SnakeBoard theme={theme} round={round} onScore={setScore} onGameOver={handleGameOver} />
          )}
          {game === 'bloques' && (
            <BlocksBoard theme={theme} round={round} onScore={setScore} onGameOver={handleGameOver} />
          )}
          {game === 'memoria' && (
            <MemoryBoard round={round} onScore={setScore} onGameOver={handleGameOver} />
          )}
        </div>

        {finished && (
          <div className="jg-fin">
            <b>{String(tr.finPartida).replace('{p}', String(score))}</b>
            {isNewRecord && (
              <div>
                <p className="mb-1 text-sm text-[var(--cyan-ink)]">{tr.nuevoRecord}</p>
                <input
                  maxLength={16}
                  autoComplete="nickname"
                  placeholder={tr.cuNom}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                />
                <button
                  type="button"
                  className="b2 pri"
                  onClick={() => {
                    const clean = nickname.trim() || 'Anon';
                    onSaveRecord(game, score, clean);
                    setSavedRecord(true);
                  }}
                >
                  {tr.guardarRecord}
                </button>
              </div>
            )}
            <button type="button" className="b2 sec mt-2" onClick={handleRestart}>
              {tr.otraPartida}
            </button>
          </div>
        )}

        <p className="seg-pie">{tr.juegoNota}</p>
      </div>
    </div>
  );
}
