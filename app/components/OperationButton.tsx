'use client';

import { RotateCcw, RotateCw, FlipHorizontal, FlipVertical } from 'lucide-react';
import type { Operation } from '../lib/operations';

interface OperationButtonProps {
  op: Operation;
  onClick: () => void;
  disabled?: boolean;
}

const OP_CONFIG: Record<Operation, { icon: React.ElementType; label: string; color: string }> = {
  'L45': { icon: RotateCcw, label: '왼쪽 45°', color: 'bg-violet-500 hover:bg-violet-600 active:bg-violet-700' },
  'R45': { icon: RotateCw,  label: '오른쪽 45°', color: 'bg-indigo-500 hover:bg-indigo-600 active:bg-indigo-700' },
  'H-Flip': { icon: FlipHorizontal, label: '좌우반전', color: 'bg-sky-500 hover:bg-sky-600 active:bg-sky-700' },
  'V-Flip': { icon: FlipVertical,   label: '상하반전', color: 'bg-cyan-500 hover:bg-cyan-600 active:bg-cyan-700' },
};

export default function OperationButton({ op, onClick, disabled }: OperationButtonProps) {
  const { icon: Icon, label, color } = OP_CONFIG[op];

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        flex flex-col items-center justify-center gap-1.5
        rounded-xl px-4 py-3 text-white font-medium text-sm
        shadow-md transition-all duration-100
        ${color}
        disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none
        active:scale-95
      `}
    >
      <Icon size={22} strokeWidth={2.5} />
      <span>{label}</span>
    </button>
  );
}
