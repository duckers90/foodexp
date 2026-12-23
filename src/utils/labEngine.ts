import { EXPERIMENTS, OBE_GOALS } from '../data/experiments';
import {
  ExperimentDefinition,
  ExperimentRecord,
  ExperimentStep,
  LabStorageState,
  MistakeEntry,
  ObeGoalId,
  StepAttemptState,
} from '../types/lab';

export const POINTS_PER_STEP = 25;

/**
 * Calculate points earned for a single step based on how many wrong attempts occurred before getting it right.
 * 0 wrong tries -> 25 pts (100%)
 * 1 wrong try   -> 15 pts (60%)
 * 2 wrong tries -> 10 pts (40%)
 * 3+ wrong tries -> 5 pts (20%)
 */
export function calculateStepScore(wrongAttemptsCount: number): number {
  if (wrongAttemptsCount <= 0) return 25;
  if (wrongAttemptsCount === 1) return 15;
  if (wrongAttemptsCount === 2) return 10;
  return 5;
}

/**
 * Calculate total experiment score (0-100) from step attempts.
 */
export function calculateExperimentScore(steps: StepAttemptState[]): number {
  const sum = steps.reduce((acc, s) => acc + (s.solved ? s.score : 0), 0);
  return Math.min(100, Math.max(0, sum));
}

/**
 * Merge a newly completed experiment run into the persistent record table.
 */
export function mergeExperimentRecord(
  existing: ExperimentRecord | undefined,
  experiment: ExperimentDefinition,
  attempts: Record<string, StepAttemptState>,
  nowIso: string = new Date().toISOString()
): ExperimentRecord {
  const stepList = experiment.steps.map(
    (s) =>
      attempts[s.id] ?? {
        stepId: s.id,
        wrongOptionIds: [],
        solved: false,
        score: 0,
      }
  );
  const latestScore = calculateExperimentScore(stepList);
  const firstTrySteps = stepList.filter((s) => s.solved && s.wrongOptionIds.length === 0).length;
  const stepScores: Record<string, number> = {};
  for (const s of stepList) {
    const prevStepScore = existing?.stepScores[s.stepId] ?? 0;
    stepScores[s.stepId] = Math.max(prevStepScore, s.score);
  }

  return {
    experimentId: experiment.id,
    bestScore: Math.max(existing?.bestScore ?? 0, latestScore),
    latestScore,
    attemptsCount: (existing?.attemptsCount ?? 0) + 1,
    firstTrySteps: Math.max(existing?.firstTrySteps ?? 0, firstTrySteps),
    totalSteps: experiment.steps.length,
    completed: stepList.every((s) => s.solved),
    lastCompletedAt: nowIso,
    stepScores,
  };
}

/**
 * Record a mistake entry into the persistent mistake notebook.
 * Deduplicates by experimentId + stepId + wrongOptionId and increments wrongCount.
 */
export function recordMistakeEntry(
  existingMistakes: MistakeEntry[],
  experiment: ExperimentDefinition,
  step: ExperimentStep,
  wrongOptionId: string,
  nowIso: string = new Date().toISOString()
): MistakeEntry[] {
  const wrongOpt = step.options.find((o) => o.id === wrongOptionId);
  const correctOpt = step.options.find((o) => o.isCorrect);
  if (!wrongOpt || !correctOpt || wrongOpt.isCorrect) {
    return existingMistakes;
  }

  const id = `${experiment.id}-${step.id}-${wrongOptionId}`;
  const foundIndex = existingMistakes.findIndex((m) => m.id === id);

  if (foundIndex >= 0) {
    const updated = [...existingMistakes];
    updated[foundIndex] = {
      ...updated[foundIndex],
      wrongCount: updated[foundIndex].wrongCount + 1,
      mastered: false,
      lastOccurredAt: nowIso,
    };
    return updated;
  }

  const entry: MistakeEntry = {
    id,
    experimentId: experiment.id,
    experimentCode: experiment.code,
    experimentTitle: experiment.title,
    stepId: step.id,
    stepNumber: step.stepNumber,
    stepTitle: step.title,
    category: step.category,
    categoryLabel: step.categoryLabel,
    obeGoal: step.obeGoal,
    question: step.question,
    wrongOptionId: wrongOpt.id,
    wrongOptionLabel: wrongOpt.label,
    correctOptionLabel: correctOpt.label,
    explanation: wrongOpt.feedback,
    principleNote: step.principleNote,
    wrongCount: 1,
    mastered: false,
    lastOccurredAt: nowIso,
  };

  return [entry, ...existingMistakes];
}

export function toggleMistakeMastered(mistakes: MistakeEntry[], mistakeId: string): MistakeEntry[] {
  return mistakes.map((m) => (m.id === mistakeId ? { ...m, mastered: !m.mastered } : m));
}

export interface OverallSummary {
  completedCount: number;
  totalExperiments: number;
  averageBestScore: number;
  totalBestPoints: number;
  maxTotalPoints: number;
  totalMistakeEvents: number;
  unmasteredMistakeCount: number;
  firstTryRate: number;
  obeAttainment: Record<ObeGoalId, { earned: number; possible: number; percent: number }>;
}

/**
 * Compute aggregate analytics and OBE 4-goal attainment across all 8 experiments.
 */
export function computeOverallSummary(
  records: Record<number, ExperimentRecord>,
  mistakes: MistakeEntry[],
  experiments: ExperimentDefinition[] = EXPERIMENTS
): OverallSummary {
  const completedRecords = experiments
    .map((exp) => records[exp.id])
    .filter((r): r is ExperimentRecord => Boolean(r && r.completed));

  const totalBestPoints = completedRecords.reduce((sum, r) => sum + r.bestScore, 0);
  const averageBestScore =
    completedRecords.length > 0 ? Math.round(totalBestPoints / completedRecords.length) : 0;

  const totalCompletedSteps = completedRecords.reduce((sum, r) => sum + r.totalSteps, 0);
  const totalFirstTrySteps = completedRecords.reduce((sum, r) => sum + r.firstTrySteps, 0);
  const firstTryRate =
    totalCompletedSteps > 0 ? Math.round((totalFirstTrySteps / totalCompletedSteps) * 100) : 0;

  const obeAttainment: Record<ObeGoalId, { earned: number; possible: number; percent: number }> = {
    G1: { earned: 0, possible: 0, percent: 0 },
    G2: { earned: 0, possible: 0, percent: 0 },
    G3: { earned: 0, possible: 0, percent: 0 },
    G4: { earned: 0, possible: 0, percent: 0 },
  };

  for (const exp of experiments) {
    const rec = records[exp.id];
    for (const step of exp.steps) {
      obeAttainment[step.obeGoal].possible += POINTS_PER_STEP;
      if (rec?.stepScores[step.id]) {
        obeAttainment[step.obeGoal].earned += rec.stepScores[step.id];
      }
    }
  }

  (['G1', 'G2', 'G3', 'G4'] as ObeGoalId[]).forEach((g) => {
    const item = obeAttainment[g];
    item.percent = item.possible > 0 ? Math.round((item.earned / item.possible) * 100) : 0;
  });

  return {
    completedCount: completedRecords.length,
    totalExperiments: experiments.length,
    averageBestScore,
    totalBestPoints,
    maxTotalPoints: experiments.length * 100,
    totalMistakeEvents: mistakes.reduce((sum, m) => sum + m.wrongCount, 0),
    unmasteredMistakeCount: mistakes.filter((m) => !m.mastered).length,
    firstTryRate,
    obeAttainment,
  };
}

/**
 * Generate a UTF-8 BOM CSV report for student grade submission & mistake summary.
 */
export function buildCsvReport(state: LabStorageState, experiments: ExperimentDefinition[] = EXPERIMENTS): string {
  const summary = computeOverallSummary(state.records, state.mistakes, experiments);
  const escapeCsv = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines: string[] = [];
  lines.push(['《食品化学实验》虚拟实验成绩与错题报告（东莞理工学院教改原型）'].map(escapeCsv).join(','));
  lines.push(
    [
      '学生姓名',
      state.profile.name || '未填写',
      '学号',
      state.profile.studentId || '未填写',
      '班级',
      state.profile.className || '未填写',
    ]
      .map(escapeCsv)
      .join(',')
  );
  lines.push(
    [
      '已完成实验',
      `${summary.completedCount}/${summary.totalExperiments}`,
      '已完成平均分',
      summary.averageBestScore,
      '一次通过率',
      `${summary.firstTryRate}%`,
      '未掌握错题数',
      summary.unmasteredMistakeCount,
    ]
      .map(escapeCsv)
      .join(',')
  );
  lines.push('');
  lines.push(['项目编号', '实验名称', '能力层级', '完成状态', '最高得分', '最近得分', '一次通过步骤', '练习次数'].map(escapeCsv).join(','));

  for (const exp of experiments) {
    const rec = state.records[exp.id];
    lines.push(
      [
        exp.code,
        exp.title,
        exp.tierLabel,
        rec?.completed ? '已完成' : '未完成',
        rec ? rec.bestScore : 0,
        rec ? rec.latestScore : 0,
        rec ? `${rec.firstTrySteps}/${rec.totalSteps}` : `0/${exp.steps.length}`,
        rec ? rec.attemptsCount : 0,
      ]
        .map(escapeCsv)
        .join(',')
    );
  }

  lines.push('');
  lines.push(['OBE 课程目标达成度', '已获分值', '总分值', '达成率'].map(escapeCsv).join(','));
  (['G1', 'G2', 'G3', 'G4'] as ObeGoalId[]).forEach((g) => {
    const item = summary.obeAttainment[g];
    lines.push([OBE_GOALS[g].title, item.earned, item.possible, `${item.percent}%`].map(escapeCsv).join(','));
  });

  lines.push('');
  lines.push(['错题分析明细：项目', '步骤', '错题类型', '错误操作选项', '正确操作选项', '出错次数', '掌握状态'].map(escapeCsv).join(','));
  for (const m of state.mistakes) {
    lines.push(
      [
        `${m.experimentCode} ${m.experimentTitle}`,
        `步骤 ${m.stepNumber} ${m.stepTitle}`,
        m.categoryLabel,
        m.wrongOptionLabel,
        m.correctOptionLabel,
        m.wrongCount,
        m.mastered ? '已掌握' : '待复习',
      ]
        .map(escapeCsv)
        .join(',')
    );
  }

  return '\uFEFF' + lines.join('\n');
}

/* ---------------- Scientific Simulation Math Models for the 8 Virtual Labs ---------------- */

/** Exp 1: Titration curve for Eastroc beverage (citric acid titrated with 0.1 mol/L NaOH) */
export function simulateTitrationPh(naohVolumeMl: number, degassed: boolean): {
  ph: number;
  atEndpoint: boolean;
  overTitrated: boolean;
  citricAcidGPerL: number;
} {
  // Equivalence volume ~ 8.6 mL when degassed, ~ 9.8 mL when undegassed (dissolved CO2 bias)
  const eqVol = degassed ? 8.6 : 9.8;
  const v = Math.max(0, Math.min(14, naohVolumeMl));
  let ph: number;
  if (v < eqVol - 0.6) {
    ph = 3.15 + (v / eqVol) * 2.55;
  } else if (v <= eqVol + 0.6) {
    const ratio = (v - (eqVol - 0.6)) / 1.2;
    ph = 5.7 + ratio * 4.1;
  } else {
    ph = 9.8 + Math.min(2.1, (v - (eqVol + 0.6)) * 0.42);
  }
  const roundedPh = Number(ph.toFixed(2));
  const atEndpoint = roundedPh >= 8.05 && roundedPh <= 8.45;
  const overTitrated = roundedPh > 8.45;
  // Citric acid equivalent calculation (g/L)
  const citricAcidGPerL = Number(((v * 0.1 * 64.04) / 25).toFixed(2));
  return { ph: roundedPh, atEndpoint, overTitrated, citricAcidGPerL };
}

/** Exp 2: Enzymatic browning A420 kinetics by treatment and time (0-60 min) */
export type BrowningTreatment = 'blank' | 'vc' | 'citric' | 'nacl' | 'blanch';

export function simulateBrowningA420(treatment: BrowningTreatment, minutes: number): {
  a420: number;
  ph: number;
  lStar: number;
} {
  const t = Math.max(0, Math.min(60, minutes));
  const config: Record<BrowningTreatment, { rate: number; base: number; ph: number; lDrop: number }> = {
    blank: { rate: 0.0115, base: 0.08, ph: 5.8, lDrop: 26 },
    nacl: { rate: 0.0052, base: 0.08, ph: 5.7, lDrop: 12 },
    citric: { rate: 0.0031, base: 0.07, ph: 3.2, lDrop: 7 },
    vc: { rate: 0.0018, base: 0.07, ph: 3.9, lDrop: 4.5 },
    blanch: { rate: 0.0009, base: 0.08, ph: 5.6, lDrop: 2.5 },
  };
  const c = config[treatment];
  const a420 = Number((c.base + c.rate * t).toFixed(3));
  const lStar = Number((78 - (c.lDrop * t) / 60).toFixed(1));
  return { a420, ph: c.ph, lStar };
}

/** Exp 3: DNS standard curve and Dongguan sample reducing sugar values */
export type SugarSampleId = 'raw_rice' | 'cooked_rice' | 'daojiao_noodle' | 'sachima' | 'shilong_maltose';

export function simulateDnsSample(sampleId: SugarSampleId, dilutedProperly: boolean): {
  name: string;
  a540: number;
  reducingSugarPct: number;
  overRange: boolean;
} {
  const data: Record<SugarSampleId, { name: string; pct: number; rawA: number; dilA: number }> = {
    raw_rice: { name: '生大米粉（对照）', pct: 0.42, rawA: 0.142, dilA: 0.142 },
    cooked_rice: { name: '熟大米粉（对照）', pct: 1.18, rawA: 0.286, dilA: 0.286 },
    daojiao_noodle: { name: '道滘米粉', pct: 1.65, rawA: 0.348, dilA: 0.348 },
    sachima: { name: '徐福记沙琪玛', pct: 14.8, rawA: 1.24, dilA: 0.562 },
    shilong_maltose: { name: '石龙麦芽糖', pct: 46.2, rawA: 1.68, dilA: 0.694 },
  };
  const item = data[sampleId];
  const a540 = dilutedProperly ? item.dilA : item.rawA;
  return {
    name: item.name,
    a540,
    reducingSugarPct: item.pct,
    overRange: a540 > 0.85,
  };
}

/** Exp 4: Maillard reaction kinetics as function of pH (6.5/7.5/8.5), temp (80/90/100 C), time (10-40 min) */
export function simulateMaillard(ph: 6.5 | 7.5 | 8.5, tempC: 80 | 90 | 100, minutes: number): {
  a280: number;
  a420: number;
  freeAminoRemainPct: number;
} {
  const phFactor = ph === 6.5 ? 0.55 : ph === 7.5 ? 1.0 : 1.75;
  const tempFactor = tempC === 80 ? 0.52 : tempC === 90 ? 1.0 : 1.85;
  const timeFrac = Math.max(0, Math.min(40, minutes)) / 40;
  const intensity = phFactor * tempFactor;
  const a280 = Number((0.18 + Math.min(2.1, 0.95 * intensity * Math.pow(timeFrac, 0.72))).toFixed(3));
  const a420 = Number((0.03 + Math.min(1.45, 0.42 * intensity * Math.pow(timeFrac, 1.25))).toFixed(3));
  const freeAminoRemainPct = Number(Math.max(24, 100 - 22 * intensity * timeFrac).toFixed(1));
  return { a280, a420, freeAminoRemainPct };
}

/** Exp 5: Pectin acid extraction yield & gel firmness/WHC */
export function simulatePectin(extractPh: number, extractTempC: number, gelSugarPct: number, gelPh: number): {
  yieldPct: number;
  gelStrengthG: number;
  whcPct: number;
  gelFormed: boolean;
} {
  // Optimal acid extraction around pH 1.75, temp 88 C
  const phPenalty = Math.abs(extractPh - 1.75) * 4.8;
  const tempPenalty = Math.abs(extractTempC - 88) * 0.25;
  const yieldPct = Number(Math.max(3.2, Math.min(19.6, 18.8 - phPenalty - tempPenalty)).toFixed(1));

  // High-methoxyl pectin gels when sugar >= 55% and pH <= 3.5
  const gelFormed = gelSugarPct >= 55 && gelPh <= 3.5;
  const gelStrengthG = gelFormed
    ? Math.round(180 + (gelSugarPct - 55) * 14 + (3.5 - gelPh) * 95)
    : Math.round(28 + Math.max(0, gelSugarPct - 30) * 0.8);
  const whcPct = gelFormed
    ? Number(Math.min(96.4, 84.5 + (gelSugarPct - 55) * 0.85 + (3.5 - gelPh) * 4.5).toFixed(1))
    : Number((46.2 + (gelSugarPct - 30) * 0.3).toFixed(1));

  return { yieldPct, gelStrengthG, whcPct, gelFormed };
}

/** Exp 6: Soy protein solubility, emulsifying activity (A500), foaming by temp & pH */
export function simulateProteinFunctionality(tempC: 25 | 60 | 80 | 100, ph: 3.0 | 4.5 | 7.0 | 9.0): {
  solubilityPct: number;
  eaiA500: number;
  foamingPct: number;
} {
  const phSolubility: Record<number, number> = {
    3.0: 54,
    4.5: 14,
    7.0: 84,
    9.0: 91,
  };
  const tempModifier: Record<number, { sol: number; eai: number; foam: number }> = {
    25: { sol: 1.0, eai: 0.48, foam: 56 },
    60: { sol: 0.96, eai: 0.64, foam: 72 },
    80: { sol: 0.88, eai: 0.71, foam: 76 },
    100: { sol: 0.68, eai: 0.51, foam: 49 },
  };
  const mod = tempModifier[tempC];
  const baseSol = phSolubility[ph];
  const solubilityPct = Number((baseSol * mod.sol).toFixed(1));
  const phEaiFactor = ph === 4.5 ? 0.38 : ph === 3.0 ? 0.74 : 1.0;
  const eaiA500 = Number((mod.eai * phEaiFactor).toFixed(3));
  const foamingPct = Math.round(mod.foam * phEaiFactor);
  return { solubilityPct, eaiA500, foamingPct };
}

/** Exp 7: Fresh-cut fruit 0/2/4/6 day preservation metrics */
export interface PreservationFactors {
  coating: boolean;
  antiBrowning: boolean;
  peWrap: boolean;
  cold4C: boolean;
}

export function simulatePreservation(day: 0 | 2 | 4 | 6, factors: PreservationFactors): {
  weightLossPct: number;
  browningIndex: number;
  firmnessN: number;
  tssBrix: number;
  freshnessScore: number;
} {
  if (day === 0) {
    return { weightLossPct: 0.0, browningIndex: 12.0, firmnessN: 18.5, tssBrix: 15.2, freshnessScore: 100 };
  }
  const t = day / 6;
  const waterBarrier = (factors.coating ? 0.35 : 0) + (factors.peWrap ? 0.42 : 0) + (factors.cold4C ? 0.14 : 0);
  const weightLossPct = Number((12.4 * t * (1 - Math.min(0.86, waterBarrier))).toFixed(2));

  const brownBarrier =
    (factors.antiBrowning ? 0.44 : 0) +
    (factors.coating ? 0.2 : 0) +
    (factors.peWrap ? 0.1 : 0) +
    (factors.cold4C ? 0.18 : 0);
  const browningIndex = Number((12 + 54 * t * (1 - Math.min(0.84, brownBarrier))).toFixed(1));

  const firmBarrier = (factors.coating ? 0.3 : 0) + (factors.cold4C ? 0.42 : 0) + (factors.peWrap ? 0.12 : 0);
  const firmnessN = Number(Math.max(5.2, 18.5 - 9.8 * t * (1 - Math.min(0.76, firmBarrier))).toFixed(1));

  const tssDrop = 2.6 * t * (1 - (factors.cold4C ? 0.55 : 0) - (factors.coating ? 0.2 : 0));
  const tssBrix = Number((15.2 - tssDrop).toFixed(1));

  const freshnessScore = Math.max(
    18,
    Math.round(100 - weightLossPct * 3.1 - (browningIndex - 12) * 0.9 - (18.5 - firmnessN) * 2.4)
  );
  return { weightLossPct, browningIndex, firmnessN, tssBrix, freshnessScore };
}

/** Exp 8: Byproduct upcycling 0/5/10/15% trade-off simulation */
export type ByproductType = 'tomato_pomace' | 'lychee_pericarp' | 'sachima_crumbs';

export function simulateByproductFormulation(byproduct: ByproductType, additionPct: 0 | 5 | 10 | 15): {
  totalPhenolsMgPerG: number;
  dpphScavengingPct: number;
  hardnessN: number;
  colorDeltaE: number;
  overallAcceptability: number;
} {
  const baseByproduct: Record<ByproductType, { phenolSlope: number; dpphSlope: number; hardSlope: number; colorSlope: number }> = {
    tomato_pomace: { phenolSlope: 0.42, dpphSlope: 4.1, hardSlope: 1.85, colorSlope: 2.1 },
    lychee_pericarp: { phenolSlope: 0.85, dpphSlope: 5.4, hardSlope: 1.6, colorSlope: 2.6 },
    sachima_crumbs: { phenolSlope: 0.18, dpphSlope: 2.1, hardSlope: 1.15, colorSlope: 1.2 },
  };
  const cfg = baseByproduct[byproduct];
  const totalPhenolsMgPerG = Number((0.45 + cfg.phenolSlope * additionPct).toFixed(2));
  const dpphScavengingPct = Number(Math.min(92.5, 11.2 + cfg.dpphSlope * additionPct).toFixed(1));
  const hardnessN = Number((18.0 + cfg.hardSlope * additionPct).toFixed(1));
  const colorDeltaE = Number((cfg.colorSlope * additionPct).toFixed(1));

  // Sensory/overall acceptability peaks around 5-10%, drops sharply at 15% due to excess hardness & dark color
  const acceptMap: Record<number, number> = {
    0: 78,
    5: 88,
    10: 84,
    15: 65,
  };
  const overallAcceptability = acceptMap[additionPct] ?? 78;
  return { totalPhenolsMgPerG, dpphScavengingPct, hardnessN, colorDeltaE, overallAcceptability };
}
