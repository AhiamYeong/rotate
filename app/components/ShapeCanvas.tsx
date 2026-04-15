'use client';

import type { Grid } from '../lib/shapes';

interface ShapeCanvasProps {
  grid: Grid;
  isDiamond: boolean;
  // cssAngle을 넘기면 isDiamond 기반 0°/45° 토글 대신 누적 각도로 회전한다.
  // 항상 같은 방향(R45=+45°, L45=-45°)으로 애니메이션되도록 gameLogic에서 계산해 전달.
  cssAngle?: number;
  label: string;
  variant?: 'start' | 'target' | 'current';
}

const CELL_SIZE = 36;
const GAP = 2;
const GRID_N = 4;
const INNER = GRID_N * CELL_SIZE + (GRID_N - 1) * GAP;
// Bounding box after 45° rotation
const CANVAS_SIZE = Math.ceil(INNER * Math.SQRT2) + 12;

const VARIANT_STYLES = {
  start: {
    bg: 'bg-slate-100',
    border: 'border-slate-300',
    label: 'text-slate-600',
    activeBg: '#475569',
    activeBorder: '#1e293b',
    inactiveBg: '#e2e8f0',
    inactiveBorder: '#cbd5e1',
  },
  target: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-300',
    label: 'text-emerald-700',
    activeBg: '#059669',
    activeBorder: '#064e3b',
    inactiveBg: '#d1fae5',
    inactiveBorder: '#a7f3d0',
  },
  current: {
    bg: 'bg-blue-50',
    border: 'border-blue-300',
    label: 'text-blue-700',
    activeBg: '#2563eb',
    activeBorder: '#1e3a8a',
    inactiveBg: '#dbeafe',
    inactiveBorder: '#bfdbfe',
  },
};

export default function ShapeCanvas({ grid, isDiamond, cssAngle, label, variant = 'start' }: ShapeCanvasProps) {
  const styles = VARIANT_STYLES[variant];

  // cssAngle が渡された場合はそれを使う（単方向アニメ用）。
  // 未指定の場合は isDiamond で 45° / 0° を決める（スタート・ターゲット表示用）。
  const angle = cssAngle !== undefined ? cssAngle : (isDiamond ? 45 : 0);

  const gridStyle: React.CSSProperties = {
    width: INNER,
    height: INNER,
    display: 'grid',
    gridTemplateColumns: `repeat(${GRID_N}, ${CELL_SIZE}px)`,
    gridTemplateRows: `repeat(${GRID_N}, ${CELL_SIZE}px)`,
    gap: GAP,
    transform: `rotate(${angle}deg)`,
    // cssAngle 사용 시: 누적 각도가 단방향으로 증가/감소하므로 transition이 올바른 방향으로 동작
    transition: 'transform 0.25s ease',
    flexShrink: 0,
  };

  // When square (isDiamond=false), CANVAS_SIZE would clip the corners; use INNER instead.
  const containerSize = isDiamond ? CANVAS_SIZE : INNER;

  return (
    <div className={`flex flex-col items-center gap-3 rounded-2xl border-2 ${styles.border} ${styles.bg} p-5 shadow-sm`}>
      <span className={`text-sm font-semibold uppercase tracking-widest ${styles.label}`}>
        {label}
      </span>
      <div
        style={{ width: CANVAS_SIZE, height: CANVAS_SIZE }}
        className="flex items-center justify-center"
      >
        <div style={{ ...gridStyle, width: INNER, height: INNER }}>
          {grid.map((cell, i) => {
            const active = cell === 1;
            return (
              <div
                key={i}
                style={{
                  width: CELL_SIZE,
                  height: CELL_SIZE,
                  backgroundColor: active ? styles.activeBg : styles.inactiveBg,
                  border: `2px solid ${active ? styles.activeBorder : styles.inactiveBorder}`,
                  borderRadius: 4,
                  transition: 'background-color 0.15s ease',
                }}
              />
            );
          })}
        </div>
      </div>
      {/* Visual indicator */}
      <span className="text-[10px] text-slate-400 font-mono">
        {isDiamond ? '◆ diamond' : '■ square'}
      </span>
    </div>
  );
}
