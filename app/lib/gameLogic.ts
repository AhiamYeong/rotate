import { ALL_SEEDS } from './shapes';
import { OPERATIONS, applyOperation, type Operation, type ShapeState } from './operations';
import { bfs, type BFSResult } from './bfs';

export interface GameState {
  seedName: string;
  startState: ShapeState;
  targetState: ShapeState;
  currentState: ShapeState;
  appliedOps: Operation[];
  bestPath: BFSResult;
  clicksRemaining: number;
  submitted: boolean;
  isCorrect: boolean | null;
  // ── 애니메이션용 누적 CSS 각도 ──────────────────────────────────────────────
  // isDiamond 토글만으로는 45°→0°→45°→0° 를 반복해 매번 방향이 바뀌어 보인다.
  // R45는 항상 +45°, L45는 항상 -45°로 누적해 단방향 회전처럼 보이게 한다.
  // H/V-Flip은 isDiamond를 바꾸지 않으므로 cssAngle도 그대로 유지.
  currentCssAngle: number;
  startCssAngle: number; // 리셋 기준점
}

const MAX_CLICKS = 20;
const SHUFFLE_MIN = 3;
const SHUFFLE_MAX = 5;

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ─── 콘솔 디버깅 출력 ────────────────────────────────────────────────────────

function printGrid(state: ShapeState, label: string) {
  const g = state.grid;
  const mode = state.isDiamond ? '◆ diamond' : '■ square';
  console.log(`%c${label} [${mode}]`, 'font-weight:bold;color:#7c3aed');

  if (!state.isDiamond) {
    // Square: 데이터 행 순서 그대로 4×4
    // (r0: 접두사로 브라우저 콘솔의 동일 줄 자동 축약 방지)
    for (let r = 0; r < 4; r++) {
      const row = g.slice(r * 4, r * 4 + 4).map(v => (v ? '██' : '░░')).join(' ');
      console.log(`  r${r}: ${row}`);
    }
  } else {
    // Diamond: CSS rotate(45°CW) 기준
    //   시각 세로 ∝ (c+r), 시각 가로 ∝ (c-r)
    //   TOP=(0,0), BOTTOM=(3,3), LEFT=(3,0), RIGHT=(0,3)
    const CELLS: Array<[number, number][]> = [
      [[0,0]],
      [[1,0],[0,1]],
      [[2,0],[1,1],[0,2]],
      [[3,0],[2,1],[1,2],[0,3]],
      [[3,1],[2,2],[1,3]],
      [[3,2],[2,3]],
      [[3,3]],
    ];
    const indent = ['      ','    ','  ','','  ','    ','      '];
    CELLS.forEach((row, i) => {
      const cells = row.map(([r, c]) => (g[r * 4 + c] ? '██' : '░░')).join(' ');
      console.log(`  ${indent[i]}${cells}`);
    });
  }
}

// ─── cssAngle 계산 헬퍼 ──────────────────────────────────────────────────────

// ops 배열을 처음부터 재생해 누적 cssAngle을 계산한다 (undo 처리에 사용).
function calcCssAngle(startAngle: number, ops: Operation[]): number {
  return ops.reduce((angle, op) => {
    if (op === 'R45') return angle + 45;
    if (op === 'L45') return angle - 45;
    return angle; // H/V-Flip은 angle 불변
  }, startAngle);
}

// ─── 게임 생성 ────────────────────────────────────────────────────────────────

export function generateGame(): GameState {
  const seed = ALL_SEEDS[randomInt(0, ALL_SEEDS.length - 1)];
  // 시작 상태: 항상 diamond(isDiamond=true) → startCssAngle = 45
  const startState: ShapeState = { grid: [...seed.grid], isDiamond: true };
  const startCssAngle = 45;

  // Shuffle trick: 3-5 번 랜덤 연산으로 목표 생성
  const shuffleCount = randomInt(SHUFFLE_MIN, SHUFFLE_MAX);
  let targetState: ShapeState = { ...startState, grid: [...startState.grid] };
  const shuffleOps: Operation[] = [];
  for (let i = 0; i < shuffleCount; i++) {
    const op = OPERATIONS[randomInt(0, OPERATIONS.length - 1)];
    shuffleOps.push(op);
    targetState = applyOperation(targetState, op);
  }

  // 시작 = 목표인 경우 재생성
  if (JSON.stringify(startState) === JSON.stringify(targetState)) {
    return generateGame();
  }

  const bestPath = bfs(startState, targetState);

  console.groupCollapsed(
    `🎲 New Game — seed: ${seed.name} | shuffle: [${shuffleOps.join(', ')}] | best: ${bestPath.path.length}번 [${bestPath.path.join(', ')}]`
  );
  printGrid(startState, '전 (START)');
  printGrid(targetState, '후 (TARGET)');
  console.groupEnd();

  return {
    seedName: seed.name,
    startState,
    targetState,
    currentState: { ...startState, grid: [...startState.grid] },
    appliedOps: [],
    bestPath,
    clicksRemaining: MAX_CLICKS,
    submitted: false,
    isCorrect: null,
    startCssAngle,
    currentCssAngle: startCssAngle,
  };
}

// ─── 연산 적용 ────────────────────────────────────────────────────────────────

export function applyOp(state: GameState, op: Operation): GameState {
  if (state.clicksRemaining <= 0 || state.submitted) return state;

  const nextState = applyOperation(state.currentState, op);

  // R45: +45°, L45: -45°, H/V-Flip: cssAngle 유지
  const nextCssAngle =
    op === 'R45' ? state.currentCssAngle + 45 :
    op === 'L45' ? state.currentCssAngle - 45 :
    state.currentCssAngle;

  console.group(`🔧 Op: ${op}  (cssAngle: ${state.currentCssAngle} → ${nextCssAngle})`);
  printGrid(state.currentState, 'before');
  printGrid(nextState, 'after');
  console.groupEnd();

  return {
    ...state,
    currentState: nextState,
    appliedOps: [...state.appliedOps, op],
    clicksRemaining: state.clicksRemaining - 1,
    currentCssAngle: nextCssAngle,
  };
}

// ─── 하나 지움 ────────────────────────────────────────────────────────────────

export function undoLastOp(state: GameState): GameState {
  if (state.appliedOps.length === 0 || state.submitted) return state;
  const newOps = state.appliedOps.slice(0, -1);

  // 처음부터 replay
  let current: ShapeState = { ...state.startState, grid: [...state.startState.grid] };
  for (const op of newOps) {
    current = applyOperation(current, op);
  }

  // cssAngle도 replay로 재계산
  const newCssAngle = calcCssAngle(state.startCssAngle, newOps);

  return {
    ...state,
    currentState: current,
    appliedOps: newOps,
    clicksRemaining: state.clicksRemaining + 1,
    currentCssAngle: newCssAngle,
  };
}

// ─── 전체 초기화 ──────────────────────────────────────────────────────────────

export function resetOps(state: GameState): GameState {
  return {
    ...state,
    currentState: { ...state.startState, grid: [...state.startState.grid] },
    appliedOps: [],
    clicksRemaining: MAX_CLICKS,
    submitted: false,
    isCorrect: null,
    currentCssAngle: state.startCssAngle, // 시작 각도로 복귀
  };
}

// ─── 답안 제출 ────────────────────────────────────────────────────────────────

export function submitAnswer(state: GameState): GameState {
  const { currentState, targetState } = state;
  const isCorrect =
    currentState.grid.join('') === targetState.grid.join('') &&
    currentState.isDiamond === targetState.isDiamond;
  return { ...state, submitted: true, isCorrect };
}
