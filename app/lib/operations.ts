import type { Grid } from './shapes';

export type Operation = 'L45' | 'R45' | 'H-Flip' | 'V-Flip';

export const OPERATIONS: Operation[] = ['L45', 'R45', 'H-Flip', 'V-Flip'];

export const OPERATION_LABELS: Record<Operation, string> = {
  'L45': '왼쪽 45°',
  'R45': '오른쪽 45°',
  'H-Flip': '좌우반전',
  'V-Flip': '상하반전',
};

// ─── Shape State ─────────────────────────────────────────────────────────────
//
// 모든 상태는 (grid 데이터, isDiamond) 쌍으로 표현된다.
//   isDiamond=true  → CSS rotate(45deg)  → 화면에 ◆ 다이아몬드로 보임
//   isDiamond=false → CSS rotate(0deg)   → 화면에 □ 정사각형으로 보임
//
// 시각 각도 = (isDiamond ? 45° : 0°) + 데이터 내부 회전각
//
// R45/L45 로 8-상태 회전 사이클을 45° 씩 이동한다.
// H-Flip/V-Flip 로 mirror 2-상태를 토글한다.
// 총 8 × 2 = 16 개의 유니크한 상태.

export interface ShapeState {
  grid: Grid;
  isDiamond: boolean;
}

// ─── 기본 그리드 변환 함수 ────────────────────────────────────────────────────

function get(grid: Grid, r: number, c: number): number {
  return grid[r * 4 + c];
}
function set(grid: Grid, r: number, c: number, v: number): void {
  grid[r * 4 + c] = v;
}

// 데이터 90° CW 회전: new[r][c] = old[3-c][r]
export function rotate90CW(grid: Grid): Grid {
  const out = new Array(16).fill(0) as Grid;
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      set(out, r, c, get(grid, 3 - c, r));
  return out;
}

// 데이터 90° CCW 회전: new[r][c] = old[c][3-r]
export function rotate90CCW(grid: Grid): Grid {
  const out = new Array(16).fill(0) as Grid;
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      set(out, r, c, get(grid, c, 3 - r));
  return out;
}

// 데이터 기준 좌우 반전(열 미러): new[r][c] = old[r][3-c]
// square 모드에서 시각적 H-Flip과 일치한다.
export function hFlip(grid: Grid): Grid {
  const out = new Array(16).fill(0) as Grid;
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      set(out, r, c, get(grid, r, 3 - c));
  return out;
}

// 데이터 기준 상하 반전(행 미러): new[r][c] = old[3-r][c]
// square 모드에서 시각적 V-Flip과 일치한다.
export function vFlip(grid: Grid): Grid {
  const out = new Array(16).fill(0) as Grid;
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      set(out, r, c, get(grid, 3 - r, c));
  return out;
}

// 전치(transpose): new[r][c] = old[c][r]
//
// diamond 모드에서 시각적 V-Flip(상하반전)에 해당한다.
//
// 왜? CSS rotate(45°CW) 상태에서:
//   시각 y 좌표 ∝ (row - col)  → 상하는 row-col 의 부호로 결정된다.
//   시각 V-Flip = (row-col) 부호 뒤집기 = row-col → col-row
//   같은 시각 x(=row+col)를 유지하면서 row↔col 을 교환 → transpose
export function transpose(grid: Grid): Grid {
  const out = new Array(16).fill(0) as Grid;
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      set(out, r, c, get(grid, c, r)); // new[r][c] = old[c][r]
  return out;
}

// 반대각 반사(anti-diagonal): new[r][c] = old[3-c][3-r]
//
// diamond 모드에서 시각적 H-Flip(좌우반전)에 해당한다.
//
// 왜? CSS rotate(45°CW) 상태에서:
//   시각 x 좌표 ∝ (row + col)  → 좌우는 row+col 의 값으로 결정된다.
//   시각 H-Flip = (row+col) 를 (6 - row - col) 로 미러링
//   같은 시각 y(=row-col)를 유지하면서 풀면: (r,c) → (3-c, 3-r)
export function antiDiagonal(grid: Grid): Grid {
  const out = new Array(16).fill(0) as Grid;
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      set(out, r, c, get(grid, 3 - c, 3 - r)); // new[r][c] = old[3-c][3-r]
  return out;
}

// ─── 상태 수준 연산 ───────────────────────────────────────────────────────────
//
// 좌표계 정리 (CSS rotate(45°CW) 기준):
//   시각 가로(좌→우) ∝ (c - r)    ← "diamond column"
//   시각 세로(위→아래) ∝ (c + r)  ← "diamond row"
//   TOP=(0,0), BOTTOM=(3,3), LEFT=(3,0), RIGHT=(0,3)
//
// R45: 시각 +45°CW
//   square  → diamond : CSS 0°→45°, 데이터 그대로
//   diamond → square  : CSS 45°→90°, 데이터에 rotate90CW 적용
//     근거: rotate90CW(S) @ CSS0° === S @ CSS90°CW (직접 계산으로 확인)
//           45° → 90° = +45° ✓
//
// L45: 시각 -45°CCW
//   diamond → square  : CSS 45°→0°, 데이터 그대로
//   square  → diamond : CSS 0°→315°(=-45°), 데이터에 rotate90CCW 적용
//     근거: rotate90CCW(S) @ CSS45° === S @ CSS315° ✓
//
// H-Flip (좌우반전): 시각 가로축 (c-r) 부호 반전, (c+r) 유지
//   diamond: (r,c)→(c,r) = transpose
//   square : 열 미러 = hFlip
//
// V-Flip (상하반전): 시각 세로축 (c+r) 부호 반전(0↔6), (c-r) 유지
//   diamond: (r,c)→(3-c,3-r) = antiDiagonal
//   square : 행 미러 = vFlip

export function applyOperation(state: ShapeState, op: Operation): ShapeState {
  const { grid, isDiamond } = state;
  switch (op) {
    case 'R45':
      return isDiamond
        ? { grid: rotate90CW(grid), isDiamond: false }  // diamond→square: +45°CW
        : { grid, isDiamond: true };                     // square→diamond: +45°CW

    case 'L45':
      return isDiamond
        ? { grid, isDiamond: false }                     // diamond→square: -45°CCW
        : { grid: rotate90CCW(grid), isDiamond: true };  // square→diamond: -45°CCW

    case 'H-Flip':
      // CSS rotate(45°CW) 상태에서 좌↔우 = (c-r) 부호 반전, (c+r) 유지
      // → (r,c) → (c,r) = transpose
      // square 모드에서는 그냥 열 미러(hFlip)
      return { grid: isDiamond ? transpose(grid) : hFlip(grid), isDiamond };

    case 'V-Flip':
      // CSS rotate(45°CW) 상태에서 위↔아래 = (c+r) 부호 반전(0↔6), (c-r) 유지
      // → (r,c) → (3-c, 3-r) = antiDiagonal
      // square 모드에서는 그냥 행 미러(vFlip)
      return { grid: isDiamond ? antiDiagonal(grid) : vFlip(grid), isDiamond };
  }
}

export function stateToKey(state: ShapeState): string {
  return state.grid.join('') + (state.isDiamond ? '1' : '0');
}

// ─── 애니메이션 보정 헬퍼 ──────────────────────────────────────────────────────
//
// ShapeCanvas에 cssAngle을 전달할 때, 데이터는 canonical 각도(0° 또는 45°) 기준으로
// 저장되어 있으므로 cssAngle과 canonical의 차이만큼 그리드를 역회전시켜야 한다.
//
//   animDisplayGrid = rotateGridCCW(grid, extra)
//   visual = animDisplayGrid @ cssAngle = grid @ canonical ✓
//
// degrees는 항상 90의 배수(R45/L45 연산만 cssAngle을 변경하므로).
export function rotateGridCCW(grid: Grid, degrees: number): Grid {
  // 0, 1, 2, 3번 CCW 90° 회전으로 정규화
  const n = ((Math.round(degrees / 90)) % 4 + 4) % 4;
  let g: Grid = [...grid] as Grid;
  for (let i = 0; i < n; i++) g = rotate90CCW(g);
  return g;
}
