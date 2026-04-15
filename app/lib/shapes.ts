// 4x4 grid: index 0 = top-left, index 15 = bottom-right
// Row-major order: [row0col0, row0col1, row0col2, row0col3, row1col0, ...]

export type Grid = number[]; // 16-element array, values 0 or 1

export interface ShapeSeed {
  name: string;
  grid: Grid;
}

export const ALPHABET_SEEDS: ShapeSeed[] = [
  {
    name: 'F',
    grid: [1,1,1,0,
           1,1,0,0,
           1,0,0,0,
           1,0,0,0],
  },
  {
    name: 'L',
    grid: [1,0,0,0,
           1,0,0,0,
           1,0,0,0,
           1,1,1,0],
  },
  {
    name: 'J',
    grid: [0,0,1,0,
           0,0,1,0,
           0,0,1,0,
           0,1,1,0],
  },
  {
    name: 'P',
    grid: [1,1,0,0,
           1,1,0,0,
           1,0,0,0,
           1,0,0,0],
  },
  {
    name: 'Q',
    grid: [0,1,1,0,
           1,0,0,1,
           1,0,1,1,
           0,1,1,0],
  },
  {
    name: 'R',
    grid: [1,1,1,0,
           1,0,1,0,
           1,1,0,0,
           1,0,1,0],
  },
];

export const DOT_SEEDS: ShapeSeed[] = [
  {
    name: '계단형',
    grid: [1,0,0,0,
           1,1,0,0,
           0,1,1,0,
           0,0,1,1],
  },
  {
    name: '기역자',
    grid: [1,1,1,1,
           1,0,0,0,
           1,0,0,0,
           1,0,0,0],
  },
  {
    name: '화살표',
    grid: [0,1,0,0,
           1,1,1,0,
           0,1,0,0,
           0,1,0,0],
  },
  {
    name: '파편형',
    grid: [1,0,1,0,
           0,0,0,0,
           0,1,0,1,
           1,0,1,0],
  },
  {
    name: 'Z형',
    grid: [1,1,0,0,
           0,1,0,0,
           0,1,0,0,
           0,0,1,1],
  },
  {
    name: '코너형',
    grid: [1,1,1,1,
           1,0,0,0,
           1,0,1,1,
           1,0,0,1],
  },
  {
    name: '십자형',
    grid: [0,1,0,0,
           1,1,1,1,
           0,1,0,0,
           0,0,0,1],
  },
  {
    name: '대각형',
    grid: [1,0,0,1,
           0,1,0,0,
           0,0,1,0,
           1,0,0,1],
  },
];

export const ALL_SEEDS: ShapeSeed[] = [...ALPHABET_SEEDS, ...DOT_SEEDS];
