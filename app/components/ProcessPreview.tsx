'use client';

import { RotateCcw, RotateCw, FlipHorizontal, FlipVertical } from 'lucide-react';
import type { Operation } from '../lib/operations';

const SLOT_COUNT = 8;

const OP_ICONS: Record<Operation, React.ElementType> = {
  'L45': RotateCcw,
  'R45': RotateCw,
  'H-Flip': FlipHorizontal,
  'V-Flip': FlipVertical,
};

const OP_COLORS: Record<Operation, string> = {
  'L45': 'bg-violet-100 text-violet-700 border-violet-300',
  'R45': 'bg-indigo-100 text-indigo-700 border-indigo-300',
  'H-Flip': 'bg-sky-100 text-sky-700 border-sky-300',
  'V-Flip': 'bg-cyan-100 text-cyan-700 border-cyan-300',
};

interface ProcessPreviewProps {
  ops: Operation[];
  bestPath?: Operation[];
  submitted?: boolean;
}

export default function ProcessPreview({ ops, bestPath, submitted }: ProcessPreviewProps) {
  return (
    <div className="flex flex-col gap-3">
      {/* User's path */}
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">내 풀이 과정</p>
        <div className="grid grid-cols-4 gap-2">
          {Array.from({ length: SLOT_COUNT }, (_, i) => {
            const op = ops[i];
            if (op) {
              const Icon = OP_ICONS[op];
              return (
                <div
                  key={i}
                  className={`flex flex-col items-center justify-center rounded-lg border-2 py-2 px-1 text-xs font-medium ${OP_COLORS[op]}`}
                >
                  <Icon size={16} />
                  <span className="mt-0.5 text-[10px] leading-tight text-center">{op}</span>
                </div>
              );
            }
            return (
              <div
                key={i}
                className="flex items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 py-2 text-slate-300 text-xs"
              >
                {i + 1}
              </div>
            );
          })}
        </div>
      </div>

      {/* Best path (shown after submit) */}
      {submitted && bestPath && (
        <div>
          <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-2">
            최단 경로 ({bestPath.length}번)
          </p>
          <div className="grid grid-cols-4 gap-2">
            {bestPath.map((op, i) => {
              const Icon = OP_ICONS[op];
              return (
                <div
                  key={i}
                  className={`flex flex-col items-center justify-center rounded-lg border-2 py-2 px-1 text-xs font-medium ${OP_COLORS[op]}`}
                >
                  <Icon size={16} />
                  <span className="mt-0.5 text-[10px] leading-tight text-center">{op}</span>
                </div>
              );
            })}
            {Array.from({ length: Math.max(0, 4 - bestPath.length) }, (_, i) => (
              <div key={`empty-${i}`} className="rounded-lg border-2 border-dashed border-emerald-100 bg-emerald-50 py-2" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
