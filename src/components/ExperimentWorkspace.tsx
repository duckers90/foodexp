import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { OBE_GOALS } from '../data/experiments';
import { ExperimentDefinition, StepAttemptState } from '../types/lab';
import { calculateExperimentScore, calculateStepScore } from '../utils/labEngine';
import { LabApparatus } from './LabApparatus';

interface ExperimentWorkspaceProps {
  experiment: ExperimentDefinition;
  nextExperimentId: number | null;
  onBackToHall: () => void;
  onSelectExperiment: (experimentId: number) => void;
  onOpenAnalytics: () => void;
  onWrongChoice: (stepId: string, wrongOptionId: string) => void;
  onCompleteExperiment: (attempts: Record<string, StepAttemptState>) => void;
}

export function ExperimentWorkspace({
  experiment,
  nextExperimentId,
  onBackToHall,
  onSelectExperiment,
  onOpenAnalytics,
  onWrongChoice,
  onCompleteExperiment,
}: ExperimentWorkspaceProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [attempts, setAttempts] = useState<Record<string, StepAttemptState>>({});
  const [lastSelectedOptionId, setLastSelectedOptionId] = useState<string | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const [showSafetyInfo, setShowSafetyInfo] = useState(false);

  const currentStep = experiment.steps[stepIndex];
  const currentAttempt: StepAttemptState = attempts[currentStep.id] ?? {
    stepId: currentStep.id,
    wrongOptionIds: [],
    solved: false,
    score: 0,
  };

  const selectedOption = lastSelectedOptionId
    ? currentStep.options.find((o) => o.id === lastSelectedOptionId) ?? null
    : null;

  const handleOptionSelect = (optionId: string) => {
    if (currentAttempt.solved) return;
    const option = currentStep.options.find((o) => o.id === optionId);
    if (!option) return;

    setLastSelectedOptionId(optionId);

    if (option.isCorrect) {
      const earned = calculateStepScore(currentAttempt.wrongOptionIds.length);
      const updatedAttempt: StepAttemptState = {
        ...currentAttempt,
        solved: true,
        score: earned,
      };
      const nextAttempts = {
        ...attempts,
        [currentStep.id]: updatedAttempt,
      };
      setAttempts(nextAttempts);

      if (stepIndex === experiment.steps.length - 1) {
        onCompleteExperiment(nextAttempts);
      }
    } else {
      const alreadyWrong = currentAttempt.wrongOptionIds.includes(optionId);
      const updatedWrongIds = alreadyWrong
        ? currentAttempt.wrongOptionIds
        : [...currentAttempt.wrongOptionIds, optionId];
      setAttempts({
        ...attempts,
        [currentStep.id]: {
          ...currentAttempt,
          wrongOptionIds: updatedWrongIds,
        },
      });
      onWrongChoice(currentStep.id, optionId);
    }
  };

  const handleNextStep = () => {
    if (stepIndex < experiment.steps.length - 1) {
      setStepIndex((idx) => idx + 1);
      setLastSelectedOptionId(null);
    } else {
      setShowSummary(true);
    }
  };

  const handleRestart = () => {
    setStepIndex(0);
    setAttempts({});
    setLastSelectedOptionId(null);
    setShowSummary(false);
  };

  const runningScore = calculateExperimentScore(Object.values(attempts));
  const totalWrongThisRun = Object.values(attempts).reduce(
    (sum, a) => sum + a.wrongOptionIds.length,
    0
  );

  if (showSummary) {
    const firstTryCount = experiment.steps.filter(
      (s) => attempts[s.id]?.solved && attempts[s.id]?.wrongOptionIds.length === 0
    ).length;

    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="bg-white border border-[#C9C3B6] academic-double-rule p-5 sm:p-10 space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6 border-b border-[#D5CFC2]">
            <div className="space-y-1.5">
              <div className="text-xs sm:text-sm font-sans font-bold text-[#0E4D45] tracking-[0.04em]">
                {experiment.code} · {experiment.tierLabel} · 虚拟实操成绩单
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1A1C1B]">
                {experiment.title}
              </h1>
            </div>
            <div className="text-left sm:text-right">
              <div className="text-xs sm:text-sm font-sans text-[#636765]">本次实验得分</div>
              <div className="font-serif text-4xl font-bold tabular-nums text-[#0E4D45] leading-none mt-1">
                {runningScore}
                <span className="text-base font-normal text-[#7B7F7D]"> / 100</span>
              </div>
            </div>
          </div>

          {/* Crisp Hairline Ledger Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 bg-[#CFC9BC] border border-[#CFC9BC] gap-px">
            <div className="p-4 sm:p-5 bg-[#FAF9F5]">
              <div className="text-xs sm:text-sm font-sans text-[#636765]">一次通过步骤</div>
              <div className="mt-1.5 font-serif text-2xl font-bold tabular-nums text-[#1A1C1B]">
                {firstTryCount} / {experiment.steps.length}
              </div>
            </div>
            <div className="p-4 sm:p-5 bg-[#FAF9F5]">
              <div className="text-xs sm:text-sm font-sans text-[#636765]">本次误操作次数</div>
              <div
                className={`mt-1.5 font-serif text-2xl font-bold tabular-nums ${
                  totalWrongThisRun > 0 ? 'text-[#8C5214]' : 'text-[#0E4D45]'
                }`}
              >
                {totalWrongThisRun} 次
              </div>
            </div>
            <div className="p-4 sm:p-5 bg-[#FAF9F5]">
              <div className="text-xs sm:text-sm font-sans text-[#636765]">学习证据状态</div>
              <div className="mt-1.5 font-sans text-base font-bold text-[#0E4D45]">
                已存入成绩册
              </div>
            </div>
          </div>

          {/* Step-by-step review list */}
          <div className="space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#1A1C1B]">
              各步骤得分与原理回顾
            </h2>
            <div className="divide-y divide-[#DFDAD0] border-t border-b border-[#C9C3B6]">
              {experiment.steps.map((step) => {
                const st = attempts[step.id];
                const hadErrors = (st?.wrongOptionIds.length ?? 0) > 0;
                return (
                  <div
                    key={step.id}
                    className="py-4 bg-white flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-sans text-[#636765]">
                        <span className="font-serif font-bold text-[#1A1C1B]">
                          步骤 {step.stepNumber}
                        </span>
                        <span aria-hidden="true">|</span>
                        <span>{step.categoryLabel}</span>
                        <span aria-hidden="true">|</span>
                        <span>{OBE_GOALS[step.obeGoal].shortName}</span>
                      </div>
                      <div className="font-serif text-base font-bold text-[#1A1C1B]">
                        {step.title}
                      </div>
                      <p className="font-serif text-sm text-[#4F5451] leading-[1.75]">
                        {step.principleNote}
                      </p>
                    </div>
                    <div className="shrink-0 flex sm:flex-col items-center sm:items-end justify-between gap-1">
                      <span className="font-serif tabular-nums text-xl font-bold text-[#0E4D45]">
                        +{st?.score ?? 0} 分
                      </span>
                      <span
                        className={`text-xs font-sans font-bold ${
                          hadErrors ? 'text-[#8C5214]' : 'text-[#0E4D45]'
                        }`}
                      >
                        {hadErrors
                          ? `误选 ${st?.wrongOptionIds.length} 次（已入错题本）`
                          : '一次通过'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={onBackToHall}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[46px] text-sm font-sans font-bold text-[#1A1C1B] bg-[#F6F4EF] hover:bg-[#EBE7DD] border border-[#C9C3B6] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                返回实验大厅
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[46px] text-sm font-sans font-bold text-[#1A1C1B] bg-white hover:bg-[#F6F4EF] border border-[#C9C3B6] transition-colors"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                重新挑战
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={onOpenAnalytics}
                className="px-4 py-2.5 min-h-[46px] text-sm font-sans font-bold text-[#0E4D45] bg-[#F2F6F5] hover:bg-[#E2ECE9] border border-[#0E4D45]/40 transition-colors"
              >
                查看成绩与错题分析
              </button>
              {nextExperimentId !== null && (
                <button
                  type="button"
                  onClick={() => onSelectExperiment(nextExperimentId)}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 min-h-[46px] text-sm font-sans font-bold text-white bg-[#0E4D45] hover:bg-[#09352F] border border-[#0E4D45] transition-colors"
                >
                  <span>进入下一实验</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
      {/* Compact Academic Workspace Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3.5 pb-4 border-b border-[#C9C3B6]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-sans text-[#5A5E5C]">
            <button
              type="button"
              onClick={onBackToHall}
              className="inline-flex items-center gap-1 font-bold text-[#1A1C1B] hover:text-[#0E4D45] transition-colors min-h-[36px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>实验大厅</span>
            </button>
            <span aria-hidden="true" className="text-[#B8B1A2]">/</span>
            <span className="font-serif font-bold text-[#0E4D45]">{experiment.code}</span>
            <span aria-hidden="true" className="text-[#B8B1A2]">·</span>
            <span>{experiment.tierLabel}</span>
            <span aria-hidden="true" className="text-[#B8B1A2]">·</span>
            <span>{experiment.hours}</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1A1C1B] tracking-[0.02em] leading-snug">
            {experiment.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center justify-between md:justify-end gap-3 sm:gap-4">
          <div className="text-sm font-sans text-[#5A5E5C]">
            当前得分：
            <strong className="font-serif text-xl tabular-nums text-[#0E4D45] mx-0.5">
              {runningScore}
            </strong>
            <span className="font-serif tabular-nums">/ 100</span>
          </div>
          <button
            type="button"
            onClick={() => setShowSafetyInfo((v) => !v)}
            aria-expanded={showSafetyInfo}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] text-xs sm:text-sm font-sans font-bold text-[#1A1C1B] bg-white border border-[#C9C3B6] hover:border-[#0E4D45] transition-colors whitespace-nowrap"
          >
            <ShieldAlert className="w-4 h-4 text-[#8C5214]" aria-hidden="true" />
            <span>安全提示与载体信息</span>
            {showSafetyInfo ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Safety & Carrier Info Drawer */}
      {showSafetyInfo && (
        <section className="bg-[#FAF5EB] border border-[#D4C3A3] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-5 text-sm font-serif text-[#3A352A] leading-[1.75]">
          <div>
            <div className="font-sans font-bold text-[#1A1C1B] mb-1">东莞企业产品载体</div>
            <p>{experiment.products.join('、')}</p>
          </div>
          <div>
            <div className="font-sans font-bold text-[#7A440C] mb-1">实验安全操作红线</div>
            <p>{experiment.safetyNotice}</p>
            {experiment.allergenNotice && (
              <p className="mt-1.5 font-sans font-bold text-[#8E2424]">
                {experiment.allergenNotice}
              </p>
            )}
          </div>
          <div>
            <div className="font-sans font-bold text-[#1A1C1B] mb-1">课程目标与学习证据</div>
            <p>{experiment.evidence}</p>
          </div>
        </section>
      )}

      {/* 4-Step Architectural Hairline Stepper */}
      <nav
        aria-label="实验步骤进度"
        className="grid grid-cols-2 sm:grid-cols-4 bg-[#CFC9BC] border border-[#CFC9BC] gap-px"
      >
        {experiment.steps.map((s, idx) => {
          const st = attempts[s.id];
          const isCurrent = idx === stepIndex;
          const isSolved = Boolean(st?.solved);
          const isUnlocked = idx <= stepIndex || isSolved;
          return (
            <button
              key={s.id}
              type="button"
              disabled={!isUnlocked}
              onClick={() => {
                if (isUnlocked) {
                  setStepIndex(idx);
                  setLastSelectedOptionId(null);
                }
              }}
              className={`px-3.5 py-3 sm:px-4 sm:py-3.5 text-left transition-colors relative min-h-[68px] flex flex-col justify-start ${
                isCurrent
                  ? 'bg-[#0E4D45] text-white'
                  : isSolved
                  ? 'bg-[#F2F6F5] text-[#0E3A34] hover:bg-[#E7EFED]'
                  : 'bg-white text-[#8B8E8C] cursor-not-allowed'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-serif tabular-nums w-full">
                <span>步骤 {String(s.stepNumber).padStart(2, '0')}</span>
                {isSolved && (
                  <span className={isCurrent ? 'text-[#CBE0DC] font-bold' : 'text-[#0E4D45] font-bold'}>
                    +{st.score} 分
                  </span>
                )}
              </div>
              <div className="mt-1 text-xs sm:text-sm font-sans font-bold leading-snug">{s.title}</div>
            </button>
          );
        })}
      </nav>

      {/* Two-Zone Academic Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Zone (7 cols): Interactive Visual Lab Workbench */}
        <section
          aria-label="虚拟仿真实验操作台"
          className="lg:col-span-7 bg-white border border-[#C9C3B6] border-t-2 border-t-[#1A1C1B] p-4 sm:p-6 space-y-4"
        >
          <div className="flex items-start gap-2.5 p-3.5 bg-[#F6F4EF] border border-[#DDD7CB] text-xs sm:text-sm font-serif text-[#333735] leading-[1.7]">
            <Info className="w-4 h-4 text-[#0E4D45] shrink-0 mt-1" aria-hidden="true" />
            <div>
              <span className="font-sans font-bold text-[#1A1C1B]">实操引导：</span>
              {currentStep.interactiveHint}
            </div>
          </div>

          <LabApparatus experimentId={experiment.id} stepNumber={currentStep.stepNumber} />
        </section>

        {/* Right Zone (5 cols): Step Decision & Wrong-Answer Diagnostic Panel */}
        <section
          aria-label="实验操作判断与解析"
          className="lg:col-span-5 bg-white border border-[#C9C3B6] border-t-2 border-t-[#0E4D45] p-5 sm:p-6 space-y-4"
        >
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-sans text-[#5A5E5C]">
              <span className="font-serif tabular-nums">
                步骤 {currentStep.stepNumber} / {experiment.steps.length} ·{' '}
                <span className="font-sans">{currentStep.categoryLabel}</span>
              </span>
              <span className="font-bold text-[#0E4D45]">
                {OBE_GOALS[currentStep.obeGoal].shortName}
              </span>
            </div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#1A1C1B] leading-snug">
              {currentStep.title}
            </h2>
            <p className="font-serif text-sm text-[#4A4F4D] leading-[1.75]">
              {currentStep.taskPrompt}
            </p>
          </div>

          <div className="pt-4 border-t border-[#E2DDD2] space-y-3.5">
            <p className="font-sans text-base sm:text-lg font-bold text-[#1A1C1B] leading-[1.6]">
              {currentStep.question}
            </p>

            {/* 4 Candidate Operation Options — Crisp rectangular academic answer sheet */}
            <div className="divide-y divide-[#DDD7CB] border border-[#CFC9BC]">
              {currentStep.options.map((opt, i) => {
                const letter = ['A', 'B', 'C', 'D'][i];
                const isWrongTried = currentAttempt.wrongOptionIds.includes(opt.id);
                const isSolvedCorrect = currentAttempt.solved && opt.isCorrect;

                let btnClass =
                  'bg-white text-[#1F2220] hover:bg-[#FAF9F5]';
                if (isSolvedCorrect) {
                  btnClass = 'bg-[#F0F7F5] text-[#0A3D36] font-bold';
                } else if (isWrongTried) {
                  btnClass = 'bg-[#FDF4F3] text-[#7D221E]';
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleOptionSelect(opt.id)}
                    disabled={currentAttempt.solved}
                    className={`w-full text-left p-4 transition-colors flex items-start gap-3 min-h-[54px] focus-visible:outline-1 focus-visible:outline-inset focus-visible:outline-[#0E4D45] ${btnClass}`}
                  >
                    <span
                      className={`w-7 h-7 border text-xs sm:text-sm font-serif font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                        isSolvedCorrect
                          ? 'bg-[#0E4D45] border-[#0E4D45] text-white'
                          : isWrongTried
                          ? 'bg-[#9E2A25] border-[#9E2A25] text-white'
                          : 'bg-[#F6F4EF] border-[#B8B1A2] text-[#1A1C1B]'
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="font-serif text-sm sm:text-base leading-[1.65] flex-1">
                      {opt.label}
                    </span>
                    {isSolvedCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-[#0E4D45] shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    {isWrongTried && (
                      <XCircle className="w-5 h-5 text-[#9E2A25] shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Wrong-Answer Error Diagnostic */}
          {selectedOption && !selectedOption.isCorrect && (
            <div
              role="alert"
              className="p-4 bg-[#FDF4F3] border border-[#DFB5B2] text-sm font-serif text-[#5C1A17] space-y-2"
            >
              <div className="flex items-center gap-1.5 font-sans font-bold text-[#8E2420]">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>操作判定有误 · 已自动记入错题分析</span>
              </div>
              <p className="leading-[1.75]">{selectedOption.feedback}</p>
              <p className="text-xs sm:text-sm font-sans text-[#7D221E] font-bold leading-[1.6]">
                请重新评估实验台现象并选择正确操作（本步累计误选 {currentAttempt.wrongOptionIds.length} 次，当前最高可得{' '}
                <span className="font-serif tabular-nums">
                  {calculateStepScore(currentAttempt.wrongOptionIds.length)}
                </span>{' '}
                分）。
              </p>
            </div>
          )}

          {/* Success Feedback */}
          {currentAttempt.solved && (
            <div
              role="status"
              className="p-4 bg-[#F0F7F5] border border-[#A8CCC4] text-sm font-serif text-[#133833] space-y-2.5"
            >
              <div className="flex items-center gap-1.5 font-sans font-bold text-[#0E4D45]">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  操作正确 · 本步获得{' '}
                  <span className="font-serif tabular-nums">+{currentAttempt.score}</span> 分
                </span>
              </div>
              <p className="leading-[1.75]">
                {currentStep.options.find((o) => o.isCorrect)?.feedback}
              </p>
              <div className="pt-2.5 border-t border-[#C4DDD7] text-xs sm:text-sm text-[#194740] leading-[1.75]">
                <strong className="font-sans">核心原理笔记：</strong>
                {currentStep.principleNote}
              </div>

              <button
                type="button"
                onClick={handleNextStep}
                className="mt-2 w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] text-sm font-sans font-bold text-white bg-[#0E4D45] hover:bg-[#09352F] border border-[#0E4D45] transition-colors"
              >
                <span className="leading-snug">
                  {stepIndex < experiment.steps.length - 1
                    ? `进入步骤 ${stepIndex + 2}：${experiment.steps[stepIndex + 1].title}`
                    : '完成实验并生成得分报告'}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
