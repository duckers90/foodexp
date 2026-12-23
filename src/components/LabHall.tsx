import { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { EXPERIMENTS } from '../data/experiments';
import { ExperimentDefinition, ExperimentRecord, ExperimentTier } from '../types/lab';
import { OverallSummary } from '../utils/labEngine';

interface LabHallProps {
  records: Record<number, ExperimentRecord>;
  summary: OverallSummary;
  onStartExperiment: (experimentId: number) => void;
  onOpenAnalytics: () => void;
}

type TierFilter = 'all' | ExperimentTier;

export function LabHall({
  records,
  summary,
  onStartExperiment,
  onOpenAnalytics,
}: LabHallProps) {
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');

  const filteredExperiments: ExperimentDefinition[] =
    tierFilter === 'all'
      ? EXPERIMENTS
      : EXPERIMENTS.filter((exp) => exp.tier === tierFilter);

  const filterOptions: { id: TierFilter; label: string }[] = [
    { id: 'all', label: '全部实验（8）' },
    { id: 'basic', label: '基础验证（6）' },
    { id: 'comprehensive', label: '综合探究（1）' },
    { id: 'innovative', label: '创新应用（1）' },
  ];

  const nextRecommended =
    EXPERIMENTS.find((exp) => !records[exp.id]?.completed) ?? EXPERIMENTS[0];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8 sm:space-y-10">
      {/* Editorial Monograph Hero */}
      <section className="bg-white border border-[#C9C3B6] academic-double-rule">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-8 p-5 sm:p-10 space-y-4 sm:space-y-5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-sans text-[#0E4D45] tracking-[0.02em]">
              <span className="font-bold">东莞理工学院生命健康技术学院</span>
              <span aria-hidden="true" className="text-[#B8B1A2] hidden sm:inline">|</span>
              <span className="text-[#525654]">面向东莞食品企业产品教学改革体系</span>
            </div>

            <h1 className="font-serif text-[26px] sm:text-4xl font-bold tracking-[0.02em] text-[#1A1C1B] leading-[1.35]">
              <span>食品化学实验</span>
              <span aria-hidden="true" className="hidden sm:inline mx-2 text-[#8C867A] font-normal">·</span>
              <span className="block sm:inline whitespace-nowrap">八大虚拟仿真项目</span>
            </h1>

            <div className="editorial-rule-line max-w-md" aria-hidden="true" />

            <p className="font-serif text-base text-[#353937] max-w-2xl leading-[1.85]">
              依托东鹏特饮、徐福记、华美月饼、仙津豆奶、凤球唛番茄沙司及大岭山荔枝等真实产品载体，设置交互操作、关键步骤判定与错因解析，训练规范操作、数据分析与工程改良能力。
            </p>

            <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => onStartExperiment(nextRecommended.id)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] text-sm sm:text-base font-sans font-bold tracking-[0.03em] text-white bg-[#0E4D45] hover:bg-[#09352F] border border-[#0E4D45] transition-colors whitespace-nowrap focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#0E4D45]"
              >
                <span>
                  {summary.completedCount === 0
                    ? `开始 ${nextRecommended.code}`
                    : summary.completedCount < 8
                    ? `继续 ${nextRecommended.code}`
                    : '复习项目 01'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenAnalytics}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] text-sm sm:text-base font-sans font-bold tracking-[0.02em] text-[#1A1C1B] bg-[#F6F4EF] hover:bg-[#EBE7DD] border border-[#C9C3B6] transition-colors whitespace-nowrap focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#0E4D45]"
              >
                查看得分与错题分析
              </button>
            </div>
          </div>

          {/* Right Archival Ledger Grid */}
          <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[#D5CFC2] bg-[#FAF9F5] grid grid-cols-2">
            <div className="p-4 sm:p-6 border-r border-b border-[#D5CFC2] flex flex-col justify-between">
              <div className="text-xs sm:text-sm font-sans text-[#5A5E5C]">实验进度</div>
              <div className="mt-2 font-serif text-3xl sm:text-4xl font-bold tabular-nums text-[#1A1C1B]">
                {summary.completedCount}
                <span className="text-base sm:text-lg font-normal text-[#737775]"> / 8</span>
              </div>
            </div>
            <div className="p-4 sm:p-6 border-b border-[#D5CFC2] flex flex-col justify-between">
              <div className="text-xs sm:text-sm font-sans text-[#5A5E5C]">已完成均分</div>
              <div className="mt-2 font-serif text-3xl sm:text-4xl font-bold tabular-nums text-[#0E4D45]">
                {summary.completedCount > 0 ? summary.averageBestScore : '--'}
                <span className="text-sm font-sans font-normal text-[#737775] ml-1">分</span>
              </div>
            </div>
            <div className="p-4 sm:p-6 border-r border-[#D5CFC2] flex flex-col justify-between">
              <div className="text-xs sm:text-sm font-sans text-[#5A5E5C]">一次通过率</div>
              <div className="mt-2 font-serif text-3xl sm:text-4xl font-bold tabular-nums text-[#1A1C1B]">
                {summary.completedCount > 0 ? `${summary.firstTryRate}%` : '--'}
              </div>
            </div>
            <div className="p-4 sm:p-6 flex flex-col justify-between">
              <div className="text-xs sm:text-sm font-sans text-[#5A5E5C]">待复习错题</div>
              <div
                className={`mt-2 font-serif text-3xl sm:text-4xl font-bold tabular-nums ${
                  summary.unmasteredMistakeCount > 0 ? 'text-[#8C5214]' : 'text-[#1A1C1B]'
                }`}
              >
                {summary.unmasteredMistakeCount}
                <span className="text-sm font-sans font-normal text-[#737775] ml-1">题</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Section with Wrapping Underline Tabs on Mobile */}
      <section aria-labelledby="lab-list-heading" className="space-y-5 sm:space-y-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-[#C9C3B6] pb-3">
          <div>
            <h2 id="lab-list-heading" className="font-serif text-2xl font-bold text-[#1A1C1B] tracking-[0.02em]">
              实验项目目录
            </h2>
            <p className="font-sans text-sm text-[#525654] mt-1">
              共 32 学时三阶递进，点击项目进入交互实验台与步骤操作考核
            </p>
          </div>

          <div
            role="tablist"
            aria-label="实验层级筛选"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 md:-mb-[13px]"
          >
            {filterOptions.map((opt) => {
              const active = tierFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setTierFilter(opt.id)}
                  className={`py-2 md:pb-3 text-sm font-sans transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-[#0E4D45] border-[#0E4D45] font-bold'
                      : 'text-[#525654] border-transparent hover:text-[#1A1C1B] hover:border-[#B8B1A2]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Shared-Hairline Catalog Grid */}
        <div className="bg-[#CFC9BC] border border-[#CFC9BC] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px">
          {filteredExperiments.map((exp) => {
            const rec = records[exp.id];
            const isCompleted = Boolean(rec?.completed);
            return (
              <article
                key={exp.id}
                className="group bg-white p-5 sm:p-6 flex flex-col justify-between hover:bg-[#FCFBF8] transition-colors relative"
              >
                <span
                  aria-hidden="true"
                  className="block absolute top-0 left-0 right-0 h-[2px] bg-transparent group-hover:bg-[#0E4D45] transition-colors"
                />

                <div className="space-y-3.5">
                  <div className="flex items-baseline justify-between gap-2 pb-2.5 border-b border-[#EAE6DC]">
                    <span className="font-serif text-xl font-bold tabular-nums text-[#0E4D45] tracking-[0.04em]">
                      {String(exp.id).padStart(2, '0')}
                    </span>
                    <span className="font-sans text-xs text-[#5A5E5C] text-right">
                      {exp.tierLabel} · {exp.hours}
                    </span>
                  </div>

                  <h3 className="font-serif text-lg font-bold text-[#1A1C1B] leading-[1.45] group-hover:text-[#0E4D45] transition-colors">
                    {exp.title}
                  </h3>

                  <p className="font-sans text-sm text-[#353937] leading-relaxed">
                    <span className="font-bold text-[#1A1C1B]">载体：</span>
                    {exp.carrierSummary}
                  </p>

                  <p className="font-serif text-sm text-[#525654] line-clamp-3 leading-[1.75]">
                    {exp.principles}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#EAE6DC] flex items-center justify-between gap-3">
                  {isCompleted && rec ? (
                    <div className="flex items-center gap-1.5 text-sm font-sans text-[#0E4D45]">
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="font-serif tabular-nums font-bold">
                        最高 {rec.bestScore} 分
                      </span>
                    </div>
                  ) : (
                    <span className="font-sans text-xs sm:text-sm text-[#636765]">未完成 · 4 步实操</span>
                  )}

                  <button
                    type="button"
                    onClick={() => onStartExperiment(exp.id)}
                    aria-label={`${isCompleted ? '重新练习' : '进入实验'} ${exp.code} ${exp.title}`}
                    className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[42px] text-sm font-sans font-bold tracking-[0.02em] border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#0E4D45] ${
                      isCompleted
                        ? 'text-[#0E4D45] bg-[#F2F6F5] border-[#0E4D45]/40 hover:bg-[#0E4D45] hover:text-white'
                        : 'text-[#1A1C1B] bg-white border-[#1A1C1B] hover:bg-[#0E4D45] hover:border-[#0E4D45] hover:text-white'
                    }`}
                  >
                    {isCompleted ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>再次练习</span>
                      </>
                    ) : (
                      <>
                        <span>进入实验</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
