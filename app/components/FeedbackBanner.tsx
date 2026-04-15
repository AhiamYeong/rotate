'use client';

import { CheckCircle, XCircle } from 'lucide-react';

interface FeedbackBannerProps {
  isCorrect: boolean;
  userMoves: number;
  bestMoves: number;
}

export default function FeedbackBanner({ isCorrect, userMoves, bestMoves }: FeedbackBannerProps) {
  if (isCorrect) {
    const diff = userMoves - bestMoves;
    return (
      <div className="flex items-start gap-3 rounded-xl bg-emerald-50 border-2 border-emerald-300 p-4">
        <CheckCircle className="text-emerald-500 mt-0.5 shrink-0" size={22} />
        <div>
          <p className="font-bold text-emerald-700">정답!</p>
          <p className="text-sm text-emerald-600 mt-0.5">
            {userMoves}번 만에 완성했습니다.{' '}
            {diff === 0
              ? '최단 경로와 동일합니다. 완벽!'
              : `최단 경로보다 ${diff}번 많이 사용했습니다.`}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 rounded-xl bg-red-50 border-2 border-red-300 p-4">
      <XCircle className="text-red-500 mt-0.5 shrink-0" size={22} />
      <div>
        <p className="font-bold text-red-700">오답</p>
        <p className="text-sm text-red-600 mt-0.5">
          아직 목표 도형과 다릅니다. 아래 최단 경로를 참고하세요. (최소 {bestMoves}번)
        </p>
      </div>
    </div>
  );
}
