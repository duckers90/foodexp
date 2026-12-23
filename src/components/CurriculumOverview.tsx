import { ArrowRight } from 'lucide-react';
import { EXPERIMENTS, OBE_GOALS } from '../data/experiments';
import { ObeGoalId } from '../types/lab';

interface CurriculumOverviewProps {
  onStartExperiment: (experimentId: number) => void;
}

export function CurriculumOverview({ onStartExperiment }: CurriculumOverviewProps) {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8 sm:space-y-9">
      <section className="space-y-2.5 pb-6 border-b-2 border-[#0E4D45]">
        <p className="text-xs sm:text-sm font-sans font-bold text-[#0E4D45] tracking-[0.04em]">
          广东省本科教育教学改革研究项目 · F01 实验教学体系重构与实验项目更新
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1A1C1B] leading-[1.35]">
          “课程目标 — 东莞企业产品 — 实验项目 — 学习证据” OBE 映射体系
        </h1>
        <p className="font-serif text-sm sm:text-base text-[#4A4F4D] max-w-3xl leading-[1.8]">
          在不增加 32 学时总课时的前提下，将原 9 项分散验证实验整合更新为 6 项基础验证与原理分析、1 项综合探究和 1 项创新应用项目，形成从规范操作到解决复杂食品产业问题的三阶能力递进闭环。
        </p>
      </section>

      {/* 4 OBE Goals — Shared hairline grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 bg-[#CFC9BC] border border-[#CFC9BC] gap-px">
        {(['G1', 'G2', 'G3', 'G4'] as ObeGoalId[]).map((id) => {
          const g = OBE_GOALS[id];
          return (
            <div key={id} className="bg-white p-5 sm:p-6 space-y-2.5">
              <div className="font-serif text-base font-bold text-[#0E4D45] tracking-[0.05em]">
                {g.id}
              </div>
              <h2 className="font-serif text-base font-bold text-[#1A1C1B]">{g.title}</h2>
              <p className="font-serif text-sm text-[#4F5451] leading-[1.75]">{g.description}</p>
            </div>
          );
        })}
      </section>

      {/* Classic Three-Line OBE Matrix Table (desktop) + Stacked Cards (mobile) */}
      <section className="bg-white border border-[#C9C3B6] p-5 sm:p-6 space-y-4">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-[#1A1C1B]">
          八大实验项目完整 OBE 对应矩阵（32 学时）
        </h2>

        {/* Mobile Stacked Ledger */}
        <div className="md:hidden divide-y divide-[#CFC9BC] border-t-2 border-b-2 border-[#1A1C1B]">
          {EXPERIMENTS.map((exp) => (
            <article key={exp.id} className="py-5 space-y-3">
              <div className="space-y-1">
                <div className="font-serif text-xs font-bold text-[#0E4D45] tabular-nums">
                  {exp.code} · {exp.hours} · {exp.tierLabel}
                </div>
                <h3 className="font-serif text-lg font-bold text-[#1A1C1B] leading-snug">
                  {exp.title}
                </h3>
              </div>

              <div className="space-y-2 text-sm font-serif text-[#3D4240] leading-[1.7]">
                <p>
                  <strong className="font-sans text-[#1A1C1B]">企业产品载体：</strong>
                  {exp.products.join('、')}
                </p>
                <p>
                  <strong className="font-sans text-[#1A1C1B]">重点支撑目标：</strong>
                  {exp.obeGoals.map((g) => OBE_GOALS[g].shortName).join(' / ')}
                </p>
                <p>
                  <strong className="font-sans text-[#1A1C1B]">核心原理：</strong>
                  {exp.principles}
                </p>
                <p>
                  <strong className="font-sans text-[#1A1C1B]">学习证据：</strong>
                  {exp.evidence}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onStartExperiment(exp.id)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] text-sm font-sans font-bold text-[#0E4D45] bg-[#F2F6F5] hover:bg-[#0E4D45] hover:text-white border border-[#0E4D45]/40 transition-colors"
              >
                <span>进入虚拟仿真</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>

        {/* Desktop Three-Line Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm min-w-[820px]">
            <thead>
              <tr className="border-t-2 border-b border-[#1A1C1B] bg-[#FAF9F5] text-[#1A1C1B] font-sans">
                <th className="py-3 px-3 font-bold">实验项目与层级</th>
                <th className="py-3 px-3 font-bold">东莞 / 广东企业产品载体</th>
                <th className="py-3 px-3 font-bold">重点支撑目标</th>
                <th className="py-3 px-3 font-bold">核心检测与探究原理</th>
                <th className="py-3 px-3 font-bold">过程性学习证据</th>
                <th className="py-3 px-3 font-bold text-right">虚拟仿真</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DDD2] border-b-2 border-[#1A1C1B]">
              {EXPERIMENTS.map((exp) => (
                <tr key={exp.id} className="hover:bg-[#FCFBF8] align-top">
                  <td className="py-4 px-3">
                    <div className="font-serif text-xs font-bold text-[#0E4D45] tabular-nums">
                      {exp.code} · {exp.hours}
                    </div>
                    <div className="font-serif font-bold text-[#1A1C1B] mt-1">{exp.title}</div>
                    <div className="font-sans text-xs text-[#636765] mt-0.5">{exp.tierLabel}</div>
                  </td>
                  <td className="py-4 px-3 font-serif text-[#3D4240] leading-[1.7]">
                    {exp.products.join('、')}
                  </td>
                  <td className="py-4 px-3 font-sans text-xs font-bold text-[#1A1C1B] whitespace-nowrap">
                    {exp.obeGoals.map((g) => OBE_GOALS[g].shortName).join(' / ')}
                  </td>
                  <td className="py-4 px-3 font-serif text-[#4A4F4D] max-w-xs leading-[1.75]">
                    {exp.principles}
                  </td>
                  <td className="py-4 px-3 font-serif text-[#4A4F4D] max-w-xs leading-[1.75]">
                    {exp.evidence}
                  </td>
                  <td className="py-4 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => onStartExperiment(exp.id)}
                      className="inline-flex items-center gap-1 px-3.5 py-2 min-h-[40px] text-xs font-sans font-bold text-[#0E4D45] bg-[#F2F6F5] hover:bg-[#0E4D45] hover:text-white border border-[#0E4D45]/40 transition-colors whitespace-nowrap"
                    >
                      <span>进入</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
