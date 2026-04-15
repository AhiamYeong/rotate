'use client';

import { useState, useCallback, useEffect } from 'react';
import { RefreshCw, Undo2, RotateCcw, Send, Eye, EyeOff } from 'lucide-react';
import ShapeCanvas from '../components/ShapeCanvas';
import OperationButton from '../components/OperationButton';
import ProcessPreview from '../components/ProcessPreview';
import FeedbackBanner from '../components/FeedbackBanner';
import { OPERATIONS, rotateGridCCW } from '../lib/operations';
import {
  generateGame,
  applyOp,
  undoLastOp,
  resetOps,
  submitAnswer,
  type GameState,
} from '../lib/gameLogic';

export default function Home() {
  const [game, setGame] = useState<GameState | null>(null);
  const [easyMode, setEasyMode] = useState(false);

  useEffect(() => {
    setGame(generateGame());
  }, []);

  const handleNewGame = useCallback(() => {
    setGame(generateGame());
  }, []);

  const handleOp = useCallback(
    (op: Parameters<typeof applyOp>[1]) => {
      setGame((prev) => (prev ? applyOp(prev, op) : prev));
    },
    []
  );

  const handleUndo = useCallback(() => {
    setGame((prev) => (prev ? undoLastOp(prev) : prev));
  }, []);

  const handleReset = useCallback(() => {
    setGame((prev) => (prev ? resetOps(prev) : prev));
  }, []);

  const handleSubmit = useCallback(() => {
    setGame((prev) => (prev ? submitAnswer(prev) : prev));
  }, []);

  if (!game) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <p className="text-slate-400 text-lg">Loading…</p>
      </div>
    );
  }

  // Easy mode: show currentState for "전" canvas so user sees live changes
  const displayState = easyMode ? game.currentState : game.startState;
  const canOperate = !game.submitted && game.clicksRemaining > 0;

  // cssAngle로 ShapeCanvas를 표시할 때 데이터 이중 회전 버그 방지:
  // 데이터는 canonical 각도(isDiamond ? 45° : 0°) 기준으로 저장되어 있다.
  // cssAngle이 canonical과 다르면 그 차이만큼 그리드를 역회전시켜야
  // "animDisplayGrid @ cssAngle = grid @ canonical" 이 성립한다.
  const canonicalAngle = game.currentState.isDiamond ? 45 : 0;
  const extraDegrees = ((game.currentCssAngle - canonicalAngle) % 360 + 360) % 360;
  const animDisplayGrid = rotateGridCCW(game.currentState.grid, extraDegrees);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      {/* Header */}
      <div className="max-w-5xl mx-auto mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            Rotation Master
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            도형을 연산하여 목표 상태를 만들어보세요
          </p>
        </div>
        <button
          onClick={handleNewGame}
          className="flex items-center gap-2 rounded-xl bg-slate-700 hover:bg-slate-600 px-4 py-2.5 text-sm font-semibold transition-colors"
        >
          <RefreshCw size={16} />
          문제 생성
        </button>
      </div>

      {/* 2-column layout */}
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-[auto_1fr] gap-8">
        {/* LEFT: Shape Canvases */}
        <div className="flex flex-col gap-5 items-center">
          <ShapeCanvas
            // 쉬움 모드: 보정된 animDisplayGrid + cssAngle 조합으로
            // "데이터 이중 회전 없이 단방향 CSS 애니메이션" 을 구현한다.
            // 일반 모드: startState를 고정으로 표시 (애니메이션 불필요).
            grid={easyMode ? animDisplayGrid : displayState.grid}
            isDiamond={displayState.isDiamond}
            cssAngle={easyMode ? game.currentCssAngle : undefined}
            label={easyMode ? `현재 · ${game.seedName}` : `전 · ${game.seedName}`}
            variant="start"
          />

          <div className="text-slate-500 text-2xl select-none">↓</div>

          <ShapeCanvas
            grid={game.targetState.grid}
            isDiamond={game.targetState.isDiamond}
            label="후 (목표)"
            variant="target"
          />

          {/* Easy Mode Toggle */}
          <label className="flex items-center gap-2 cursor-pointer mt-1 select-none">
            <button
              type="button"
              onClick={() => setEasyMode((v) => !v)}
              className={`relative w-11 h-6 rounded-full transition-colors focus:outline-none ${
                easyMode ? 'bg-indigo-500' : 'bg-slate-600'
              }`}
              aria-pressed={easyMode}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  easyMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
            <span className="text-sm text-slate-300 flex items-center gap-1.5">
              {easyMode ? <Eye size={14} /> : <EyeOff size={14} />}
              쉬움 모드
            </span>
          </label>
        </div>

        {/* RIGHT: Control Panel */}
        <div className="flex flex-col gap-5">
          {/* Clicks Remaining */}
          <div className="flex items-center justify-between rounded-xl bg-slate-800 px-5 py-3.5">
            <span className="text-sm text-slate-400 font-medium">남은 클릭 횟수</span>
            <span
              className={`text-2xl font-extrabold tabular-nums ${
                game.clicksRemaining <= 5
                  ? 'text-red-400'
                  : game.clicksRemaining <= 10
                  ? 'text-amber-400'
                  : 'text-emerald-400'
              }`}
            >
              {game.clicksRemaining}
            </span>
          </div>

          {/* Operation Buttons (2×2) */}
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">
              연산
            </p>
            <div className="grid grid-cols-2 gap-3">
              {OPERATIONS.map((op) => (
                <OperationButton
                  key={op}
                  op={op}
                  onClick={() => handleOp(op)}
                  disabled={!canOperate}
                />
              ))}
            </div>
          </div>

          {/* Process Preview */}
          <div className="rounded-xl bg-slate-800 p-4">
            <ProcessPreview
              ops={game.appliedOps}
              bestPath={game.submitted ? game.bestPath.path : undefined}
              submitted={game.submitted}
            />
          </div>

          {/* Feedback Banner */}
          {game.submitted && game.isCorrect !== null && (
            <FeedbackBanner
              isCorrect={game.isCorrect}
              userMoves={game.appliedOps.length}
              bestMoves={game.bestPath.path.length}
            />
          )}

          {/* Control Buttons */}
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={handleUndo}
              disabled={game.appliedOps.length === 0 || game.submitted}
              className="flex items-center gap-2 rounded-xl bg-slate-700 hover:bg-slate-600 disabled:opacity-40 disabled:cursor-not-allowed px-4 py-2.5 text-sm font-semibold transition-colors"
            >
              <Undo2 size={15} />
              하나 지움
            </button>
            <button
              onClick={handleReset}
              className="flex items-center gap-2 rounded-xl bg-slate-700 hover:bg-slate-600 px-4 py-2.5 text-sm font-semibold transition-colors"
            >
              <RotateCcw size={15} />
              전체 초기화
            </button>
            <button
              onClick={game.submitted ? handleNewGame : handleSubmit}
              disabled={game.appliedOps.length === 0 && !game.submitted}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                game.submitted
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white'
              }`}
            >
              <Send size={15} />
              {game.submitted ? '다음 문제' : '답안 제출'}
            </button>
          </div>

          {/* Hint */}
          {!game.submitted && (
            <p className="text-xs text-slate-600">
              힌트: 최단 경로는{' '}
              <span className="font-bold text-slate-400">{game.bestPath.path.length}번</span>입니다.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
