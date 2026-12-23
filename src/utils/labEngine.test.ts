import test from 'node:test';
import assert from 'node:assert/strict';
import { EXPERIMENTS } from '../data/experiments';
import {
  buildCsvReport,
  calculateExperimentScore,
  calculateStepScore,
  computeOverallSummary,
  mergeExperimentRecord,
  recordMistakeEntry,
  simulateBrowningA420,
  simulateByproductFormulation,
  simulateDnsSample,
  simulateMaillard,
  simulatePectin,
  simulatePreservation,
  simulateProteinFunctionality,
  simulateTitrationPh,
  toggleMistakeMastered,
} from './labEngine';

test('dataset integrity: exactly 8 experiments with 4 steps and 1 correct option per step', () => {
  assert.equal(EXPERIMENTS.length, 8);
  for (const exp of EXPERIMENTS) {
    assert.equal(exp.steps.length, 4, `Experiment ${exp.id} must have 4 steps`);
    for (const step of exp.steps) {
      assert.equal(step.options.length, 4, `Step ${step.id} must have 4 options`);
      const correctCount = step.options.filter((o) => o.isCorrect).length;
      assert.equal(correctCount, 1, `Step ${step.id} must have exactly 1 correct option`);
    }
  }
});

test('scoring logic penalizes wrong tries and caps total at 100', () => {
  assert.equal(calculateStepScore(0), 25);
  assert.equal(calculateStepScore(1), 15);
  assert.equal(calculateStepScore(2), 10);
  assert.equal(calculateStepScore(3), 5);
  assert.equal(calculateStepScore(5), 5);

  const score = calculateExperimentScore([
    { stepId: 's1', wrongOptionIds: [], solved: true, score: 25 },
    { stepId: 's2', wrongOptionIds: ['a'], solved: true, score: 15 },
    { stepId: 's3', wrongOptionIds: [], solved: true, score: 25 },
    { stepId: 's4', wrongOptionIds: [], solved: true, score: 25 },
  ]);
  assert.equal(score, 90);
});

test('mistake recording deduplicates, increments wrongCount, and toggles mastery', () => {
  const exp1 = EXPERIMENTS[0];
  const step1 = exp1.steps[0];
  const wrongOpt = step1.options.find((o) => !o.isCorrect)!;

  let list = recordMistakeEntry([], exp1, step1, wrongOpt.id, '2026-12-23T08:00:00Z');
  assert.equal(list.length, 1);
  assert.equal(list[0].wrongCount, 1);
  assert.equal(list[0].mastered, false);

  // Toggle mastered
  list = toggleMistakeMastered(list, list[0].id);
  assert.equal(list[0].mastered, true);

  // Repeat same mistake -> increments count and resets mastered to false
  list = recordMistakeEntry(list, exp1, step1, wrongOpt.id, '2026-12-23T09:00:00Z');
  assert.equal(list.length, 1);
  assert.equal(list[0].wrongCount, 2);
  assert.equal(list[0].mastered, false);
});

test('merging experiment records keeps bestScore and computes OBE summary + CSV', () => {
  const exp1 = EXPERIMENTS[0];
  const firstRun = mergeExperimentRecord(
    undefined,
    exp1,
    {
      'exp1-s1': { stepId: 'exp1-s1', wrongOptionIds: ['a'], solved: true, score: 15 },
      'exp1-s2': { stepId: 'exp1-s2', wrongOptionIds: [], solved: true, score: 25 },
      'exp1-s3': { stepId: 'exp1-s3', wrongOptionIds: [], solved: true, score: 25 },
      'exp1-s4': { stepId: 'exp1-s4', wrongOptionIds: [], solved: true, score: 25 },
    },
    '2026-12-23T08:10:00Z'
  );
  assert.equal(firstRun.bestScore, 90);
  assert.equal(firstRun.firstTrySteps, 3);
  assert.equal(firstRun.completed, true);

  const secondRun = mergeExperimentRecord(
    firstRun,
    exp1,
    {
      'exp1-s1': { stepId: 'exp1-s1', wrongOptionIds: [], solved: true, score: 25 },
      'exp1-s2': { stepId: 'exp1-s2', wrongOptionIds: [], solved: true, score: 25 },
      'exp1-s3': { stepId: 'exp1-s3', wrongOptionIds: ['a'], solved: true, score: 15 },
      'exp1-s4': { stepId: 'exp1-s4', wrongOptionIds: ['a'], solved: true, score: 15 },
    },
    '2026-12-23T08:20:00Z'
  );
  assert.equal(secondRun.latestScore, 80);
  assert.equal(secondRun.bestScore, 90);
  assert.equal(secondRun.attemptsCount, 2);

  const summary = computeOverallSummary({ 1: secondRun }, []);
  assert.equal(summary.completedCount, 1);
  assert.equal(summary.averageBestScore, 90);
  assert.ok(summary.obeAttainment.G1.earned > 0);
  assert.ok(summary.obeAttainment.G2.earned > 0);

  const csv = buildCsvReport({
    profile: { name: '张三', studentId: '20240101', className: '食品2401' },
    records: { 1: secondRun },
    mistakes: [],
  });
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('张三'));
  assert.ok(csv.includes('饮料总酸与维生素 C 测定'));
});

test('all 8 scientific simulation formulas respond realistically to parameter changes', () => {
  // Exp 1: Titration reaches endpoint near 8.6 mL when degassed
  const tBefore = simulateTitrationPh(4.0, true);
  const tEnd = simulateTitrationPh(8.7, true);
  assert.ok(tEnd.ph > tBefore.ph);
  assert.equal(tEnd.atEndpoint, true);

  // Exp 2: Blanching and VC strongly suppress A420 browning vs blank
  const bBlank = simulateBrowningA420('blank', 60);
  const bBlanch = simulateBrowningA420('blanch', 60);
  assert.ok(bBlank.a420 > bBlanch.a420 * 3);

  // Exp 3: Maltose undiluted exceeds linear absorbance range 0.85
  assert.equal(simulateDnsSample('shilong_maltose', false).overRange, true);
  assert.equal(simulateDnsSample('shilong_maltose', true).overRange, false);

  // Exp 4: Higher pH and temp accelerate Maillard A420
  const mLow = simulateMaillard(6.5, 80, 30);
  const mHigh = simulateMaillard(8.5, 100, 30);
  assert.ok(mHigh.a420 > mLow.a420 * 4);

  // Exp 5: High-methoxyl pectin forms gel at 65% sugar & pH 3.0, fails at 30% sugar & pH 5.5
  assert.equal(simulatePectin(1.8, 88, 65, 3.0).gelFormed, true);
  assert.equal(simulatePectin(1.8, 88, 30, 5.5).gelFormed, false);

  // Exp 6: Soy protein solubility hits minimum at pI (pH 4.5)
  const pIso = simulateProteinFunctionality(25, 4.5);
  const pNeutral = simulateProteinFunctionality(25, 7.0);
  assert.ok(pIso.solubilityPct < pNeutral.solubilityPct / 4);

  // Exp 7: Composite preservation beats blank on day 6
  const pBlank = simulatePreservation(6, { coating: false, antiBrowning: false, peWrap: false, cold4C: false });
  const pComp = simulatePreservation(6, { coating: true, antiBrowning: true, peWrap: true, cold4C: true });
  assert.ok(pComp.freshnessScore > pBlank.freshnessScore + 30);
  assert.ok(pComp.weightLossPct < pBlank.weightLossPct / 3);

  // Exp 8: Byproduct 5% improves acceptability over 0%, 15% increases DPPH but drops acceptability
  const by0 = simulateByproductFormulation('tomato_pomace', 0);
  const by5 = simulateByproductFormulation('tomato_pomace', 5);
  const by15 = simulateByproductFormulation('tomato_pomace', 15);
  assert.ok(by15.dpphScavengingPct > by5.dpphScavengingPct);
  assert.ok(by5.overallAcceptability > by0.overallAcceptability);
  assert.ok(by15.overallAcceptability < by5.overallAcceptability);
});
