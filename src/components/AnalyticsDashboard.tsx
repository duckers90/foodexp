import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Printer,
  RotateCcw,
  AlertCircle,
  BookOpenCheck,
} from 'lucide-react';
import { EXPERIMENTS, OBE_GOALS } from '../data/experiments';
import { LabStorageState, ObeGoalId, StepCategory } from '../types/lab';
import { buildCsvReport, computeOverallSummary } from '../utils/labEngine';

interface AnalyticsDashboardProps {
  state: LabStorageState;
  onStartExperiment: (experimentId: number) => void;
  onToggleMastered: (mistakeId: string) => void;
  onOpenProfile: () => void;
}

export function AnalyticsDashboard({
  state,
  onStartExperiment,
  onToggleMastered,
  onOpenProfile,
}: AnalyticsDashboardProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | StepCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unmastered' | 'mastered'>('all');

  const summary = computeOverallSummary(state.records, state.mistakes, EXPERIMENTS);

  const filteredMistakes = state.mistakes.filter((m) => {
    if (categoryFilter !== 'all' && m.category !== categoryFilter) return false;
    if (statusFilter === 'unmastered' && m.mastered) return false;
    if (statusFilter === 'mastered' && !m.mastered) return false;
    return true;
  });

  const handleExportCsv = () => {
    const csv = buildCsvReport(state, EXPERIMENTS);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const namePart = state.profile.name ? `_${state.profile.name}` : '';
    link.href = url;
    link.download = `食品化学虚拟实验成绩与错题报告${namePart}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8 sm:space-y-9">
      {/* Header Strip */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b-2 border-[#0E4D45]">
        <div className="space-y-1.5">
          <p className="text-xs sm:text-sm font-sans font-bold text-[#0E4D45] tracking-[0.04em]">
            过程性学习证据 · 自动保存在本地浏览器
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1A1C1B]">
            学生实验得分与错题分析报告
          </h1>
          <p className="text-sm font-serif text-[#4A4F4D] leading-[1.7]">
            当前学生：
            <strong className="font-sans text-[#1A1C1B]">
              {state.profile.name || '未填写姓名'}
            </strong>
            {state.profile.studentId && ` · 学号 ${state.profile.studentId}`}
            {state.profile.className && ` · ${state.profile.className}`}
            <button
              type="button"
              onClick={onOpenProfile}
              className="no-print ml-3 font-sans text-xs sm:text-sm font-bold text-[#0E4D45] underline underline-offset-4 hover:text-[#09352F] min-h-[36px]"
            >
              编辑学生信息
            </button>
          </p>
        </div>

        <div className="no-print flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] text-sm font-sans font-bold text-white bg-[#0E4D45] hover:bg-[#09352F] border border-[#0E4D45] transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>导出 CSV 成绩单</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] text-sm font-sans font-bold text-[#1A1C1B] bg-white border border-[#1A1C1B] hover:bg-[#F6F4EF] transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>打印学习报告</span>
          </button>
        </div>
      </section>

      {/* 4 Summary KPIs — Shared hairline ledger */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-[#CFC9BC] border border-[#CFC9BC] gap-px">
        <div className="bg-white p-5 sm:p-6">
          <div className="text-xs sm:text-sm font-sans text-[#636765]">已完成实验项目</div>
          <div className="mt-2 font-serif text-3xl font-bold tabular-nums text-[#1A1C1B]">
            {summary.completedCount}
            <span className="text-base font-normal text-[#7B7F7D]"> / {summary.totalExperiments}</span>
          </div>
        </div>
        <div className="bg-white p-5 sm:p-6">
          <div className="text-xs sm:text-sm font-sans text-[#636765]">已完成项目均分</div>
          <div className="mt-2 font-serif text-3xl font-bold tabular-nums text-[#0E4D45]">
            {summary.completedCount > 0 ? summary.averageBestScore : '--'}
            <span className="text-sm font-sans font-normal text-[#7B7F7D] ml-1">分</span>
          </div>
        </div>
        <div className="bg-white p-5 sm:p-6">
          <div className="text-xs sm:text-sm font-sans text-[#636765]">步骤一次通过率</div>
          <div className="mt-2 font-serif text-3xl font-bold tabular-nums text-[#1A1C1B]">
            {summary.completedCount > 0 ? `${summary.firstTryRate}%` : '--'}
          </div>
        </div>
        <div className="bg-white p-5 sm:p-6">
          <div className="text-xs sm:text-sm font-sans text-[#636765]">累计误操作 / 待复习错题</div>
          <div className="mt-2 font-serif text-3xl font-bold tabular-nums text-[#8C5214]">
            {summary.totalMistakeEvents}
            <span className="text-xs sm:text-sm font-sans font-normal text-[#7B7F7D] ml-1.5">
              次（{summary.unmasteredMistakeCount} 题待复习）
            </span>
          </div>
        </div>
      </section>

      {/* OBE 4-Goal Attainment Section */}
      <section className="bg-white border border-[#C9C3B6] p-5 sm:p-6 space-y-5">
        <div className="border-b border-[#E2DDD2] pb-3">
          <h2 className="font-serif text-lg sm:text-xl font-bold text-[#1A1C1B]">
            OBE 四类课程目标达成度分析
          </h2>
          <p className="font-sans text-xs sm:text-sm text-[#636765] mt-1">
            依据 8 个项目 32 个操作判定步骤的实测得分自动归类统计
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 bg-[#DDD7CB] border border-[#DDD7CB] gap-px">
          {(['G1', 'G2', 'G3', 'G4'] as ObeGoalId[]).map((goalId) => {
            const goal = OBE_GOALS[goalId];
            const stat = summary.obeAttainment[goalId];
            return (
              <div key={goalId} className="p-5 bg-[#FAF9F5] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-serif text-base font-bold text-[#1A1C1B]">{goal.title}</span>
                  <span className="font-serif tabular-nums text-xs sm:text-sm text-[#5A5E5C] shrink-0">
                    {stat.earned}/{stat.possible} 分 ·{' '}
                    <strong className="text-lg text-[#0E4D45]">{stat.percent}%</strong>
                  </span>
                </div>
                <div className="h-2 bg-[#E0DBD0] overflow-hidden">
                  <div
                    className="h-full bg-[#0E4D45] transition-all duration-300"
                    style={{ width: `${stat.percent}%` }}
                  />
                </div>
                <p className="font-serif text-xs sm:text-sm text-[#5A5E5C] leading-[1.7]">
                  {goal.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 8-Experiment Score Table — Stacked ledger on mobile, three-line table on desktop */}
      <section className="bg-white border border-[#C9C3B6] p-5 sm:p-6 space-y-4">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-[#1A1C1B]">
          八大虚拟实验成绩明细表
        </h2>

        {/* Mobile Stacked Ledger */}
        <div className="md:hidden divide-y divide-[#CFC9BC] border-t-2 border-b-2 border-[#1A1C1B]">
          {EXPERIMENTS.map((exp) => {
            const rec = state.records[exp.id];
            return (
              <div key={exp.id} className="py-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="font-serif text-base font-bold text-[#1A1C1B] leading-snug">
                      <span className="text-[#0E4D45] mr-1.5 tabular-nums">
                        {String(exp.id).padStart(2, '0')}
                      </span>
                      {exp.title}
                    </div>
                    <div className="font-sans text-xs text-[#636765]">
                      {exp.tierLabel} · {exp.carrierSummary}
                    </div>
                  </div>
                  <span className="shrink-0 font-sans text-xs font-bold">
                    {rec?.completed ? (
                      <span className="inline-flex items-center gap-1 text-[#0E4D45]">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        已完成
                      </span>
                    ) : (
                      <span className="text-[#888C8A]">未完成</span>
                    )}
                  </span>
                </div>

                <div className="grid grid-cols-3 bg-[#E2DDD2] border border-[#E2DDD2] gap-px text-center">
                  <div className="bg-[#FAF9F5] p-2">
                    <div className="text-xs font-sans text-[#636765]">最高分</div>
                    <div className="font-serif text-base font-bold tabular-nums text-[#1A1C1B]">
                      {rec ? rec.bestScore : '--'}
                    </div>
                  </div>
                  <div className="bg-[#FAF9F5] p-2">
                    <div className="text-xs font-sans text-[#636765]">最近得分</div>
                    <div className="font-serif text-base tabular-nums text-[#5A5E5C]">
                      {rec ? rec.latestScore : '--'}
                    </div>
                  </div>
                  <div className="bg-[#FAF9F5] p-2">
                    <div className="text-xs font-sans text-[#636765]">一次通过</div>
                    <div className="font-serif text-base tabular-nums text-[#5A5E5C]">
                      {rec ? `${rec.firstTrySteps}/${rec.totalSteps}` : '--'}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onStartExperiment(exp.id)}
                  className="no-print w-full py-2.5 min-h-[42px] text-sm font-sans font-bold text-[#0E4D45] bg-[#F2F6F5] hover:bg-[#0E4D45] hover:text-white border border-[#0E4D45]/40 transition-colors"
                >
                  {rec?.completed ? `重新练习（已做 ${rec.attemptsCount} 次）` : '开始实验'}
                </button>
              </div>
            );
          })}
        </div>

        {/* Desktop Three-Line Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm min-w-[680px]">
            <thead>
              <tr className="border-t-2 border-b border-[#1A1C1B] text-[#1A1C1B] font-sans bg-[#FAF9F5]">
                <th className="py-3 px-3 font-bold">实验项目</th>
                <th className="py-3 px-3 font-bold">能力层级</th>
                <th className="py-3 px-3 font-bold">完成状态</th>
                <th className="py-3 px-3 font-bold text-right">最高分</th>
                <th className="py-3 px-3 font-bold text-right">最近得分</th>
                <th className="py-3 px-3 font-bold text-right">一次通过</th>
                <th className="no-print py-3 px-3 font-bold text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DDD2] border-b-2 border-[#1A1C1B]">
              {EXPERIMENTS.map((exp) => {
                const rec = state.records[exp.id];
                return (
                  <tr key={exp.id} className="hover:bg-[#FCFBF8]">
                    <td className="py-3.5 px-3">
                      <div className="font-serif font-bold text-[#1A1C1B]">
                        <span className="text-[#0E4D45] mr-2 tabular-nums">
                          {String(exp.id).padStart(2, '0')}
                        </span>
                        {exp.title}
                      </div>
                      <div className="font-sans text-xs text-[#636765] mt-0.5">
                        {exp.carrierSummary}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-sans text-[#4A4F4D] whitespace-nowrap">
                      {exp.tierLabel}
                    </td>
                    <td className="py-3.5 px-3 font-sans whitespace-nowrap">
                      {rec?.completed ? (
                        <span className="inline-flex items-center gap-1 text-[#0E4D45] font-bold">
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          已完成（{rec.attemptsCount} 次）
                        </span>
                      ) : (
                        <span className="text-[#888C8A]">未完成</span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-right font-serif tabular-nums font-bold text-[#1A1C1B]">
                      {rec ? rec.bestScore : '--'}
                    </td>
                    <td className="py-3.5 px-3 text-right font-serif tabular-nums text-[#5A5E5C]">
                      {rec ? rec.latestScore : '--'}
                    </td>
                    <td className="py-3.5 px-3 text-right font-serif tabular-nums text-[#5A5E5C]">
                      {rec ? `${rec.firstTrySteps}/${rec.totalSteps}` : '--'}
                    </td>
                    <td className="no-print py-3.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => onStartExperiment(exp.id)}
                        className="px-3.5 py-2 min-h-[40px] text-xs font-sans font-bold text-[#0E4D45] bg-[#F2F6F5] hover:bg-[#0E4D45] hover:text-white border border-[#0E4D45]/40 transition-colors whitespace-nowrap"
                      >
                        {rec?.completed ? '重新练习' : '开始实验'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Mistake Analysis Notebook */}
      <section className="bg-white border border-[#C9C3B6] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2DDD2]">
          <div>
            <h2 className="font-serif text-lg sm:text-xl font-bold text-[#1A1C1B]">
              错题分析与错因诊断本（共 <span className="tabular-nums">{state.mistakes.length}</span> 条）
            </h2>
            <p className="font-sans text-xs sm:text-sm text-[#636765] mt-1">
              系统自动记录每次误选操作，归类安全规范、实验操作、数据分析与原理工艺薄弱点
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <select
              aria-label="按错题类型筛选"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'all' | StepCategory)}
              className="px-3 py-2 min-h-[42px] text-sm font-sans bg-white border border-[#B8B1A2] text-[#1A1C1B] focus:outline-1 focus:outline-[#0E4D45]"
            >
              <option value="all">全部错题类型</option>
              <option value="safety">安全与前处理</option>
              <option value="operation">操作规范</option>
              <option value="analysis">测定与数据处理</option>
              <option value="mechanism">原理与工艺关联</option>
            </select>

            <select
              aria-label="按掌握状态筛选"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'unmastered' | 'mastered')}
              className="px-3 py-2 min-h-[42px] text-sm font-sans bg-white border border-[#B8B1A2] text-[#1A1C1B] focus:outline-1 focus:outline-[#0E4D45]"
            >
              <option value="all">全部状态</option>
              <option value="unmastered">待复习</option>
              <option value="mastered">已掌握</option>
            </select>
          </div>
        </div>

        {filteredMistakes.length === 0 ? (
          <div className="p-8 sm:p-10 bg-[#FAF9F5] border border-[#DDD7CB] text-center space-y-2">
            <BookOpenCheck className="w-8 h-8 text-[#0E4D45] mx-auto" aria-hidden="true" />
            <div className="font-serif text-base font-bold text-[#1A1C1B]">
              {state.mistakes.length === 0 ? '暂无错题记录' : '当前筛选条件下没有错题'}
            </div>
            <p className="font-serif text-sm text-[#5A5E5C] leading-[1.7]">
              {state.mistakes.length === 0
                ? '完成虚拟实验中的步骤判定后，若出现误操作，系统将自动在此生成错因分析与复习清单。'
                : '可切换上方筛选条件查看其他错题记录。'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#CFC9BC] border-t border-b border-[#CFC9BC]">
            {filteredMistakes.map((m) => (
              <article
                key={m.id}
                className={`py-5 space-y-3.5 ${m.mastered ? 'opacity-80' : ''}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-sans text-[#5A5E5C]">
                    <span className="font-serif font-bold text-[#0E4D45]">{m.experimentCode}</span>
                    <span className="font-serif font-bold text-[#1A1C1B]">{m.experimentTitle}</span>
                    <span aria-hidden="true">|</span>
                    <span>
                      步骤 {m.stepNumber} {m.stepTitle}
                    </span>
                    <span aria-hidden="true">|</span>
                    <span>{m.categoryLabel}</span>
                    <span aria-hidden="true">|</span>
                    <span className="font-serif font-bold text-[#8C5214]">
                      累计误选 {m.wrongCount} 次
                    </span>
                  </div>

                  <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleMastered(m.id)}
                      className={`px-3.5 py-2 min-h-[42px] text-xs sm:text-sm font-sans font-bold border transition-colors whitespace-nowrap ${
                        m.mastered
                          ? 'bg-[#F0F7F5] border-[#0E4D45]/40 text-[#0E4D45] hover:bg-[#E2ECE9]'
                          : 'bg-white border-[#1A1C1B] text-[#1A1C1B] hover:bg-[#0E4D45] hover:border-[#0E4D45] hover:text-white'
                      }`}
                    >
                      {m.mastered ? '已掌握（点击取消）' : '标记已掌握'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartExperiment(m.experimentId)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[42px] text-xs sm:text-sm font-sans font-bold text-[#0E4D45] bg-[#F2F6F5] hover:bg-[#E2ECE9] border border-[#0E4D45]/30 transition-colors whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>重做</span>
                    </button>
                  </div>
                </div>

                <div className="font-sans text-base font-bold text-[#1A1C1B] leading-[1.6]">{m.question}</div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm font-serif">
                  <div className="p-3.5 bg-[#FDF4F3] border border-[#E4BEBB] text-[#5C1A17] space-y-1.5">
                    <div className="font-sans font-bold text-[#8E2420] flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      你的误选操作
                    </div>
                    <p className="leading-[1.7]">{m.wrongOptionLabel}</p>
                  </div>
                  <div className="p-3.5 bg-[#F0F7F5] border border-[#B0D2C9] text-[#133833] space-y-1.5">
                    <div className="font-sans font-bold text-[#0E4D45] flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      规范正确操作
                    </div>
                    <p className="leading-[1.7]">{m.correctOptionLabel}</p>
                  </div>
                </div>

                <div className="font-serif text-sm text-[#3D4240] space-y-1.5 bg-[#FAF9F5] p-4 border border-[#E2DDD2] leading-[1.75]">
                  <p>
                    <strong className="font-sans text-[#1A1C1B]">错因诊断：</strong>
                    {m.explanation}
                  </p>
                  <p>
                    <strong className="font-sans text-[#1A1C1B]">原理要点：</strong>
                    {m.principleNote}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
