import { useEffect, useMemo, useState } from 'react';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { CurriculumOverview } from './components/CurriculumOverview';
import { ExperimentWorkspace } from './components/ExperimentWorkspace';
import { AppView, Header } from './components/Header';
import { LabHall } from './components/LabHall';
import { StudentProfileModal } from './components/StudentProfileModal';
import { EXPERIMENTS } from './data/experiments';
import { LabStorageState, StepAttemptState, StudentProfile } from './types/lab';
import {
  computeOverallSummary,
  mergeExperimentRecord,
  recordMistakeEntry,
  toggleMistakeMastered,
} from './utils/labEngine';
import {
  clearLabState,
  DEFAULT_STORAGE_STATE,
  loadLabState,
  saveLabState,
} from './utils/storage';

export default function App() {
  const [labState, setLabState] = useState<LabStorageState>(() => loadLabState());
  const [activeView, setActiveView] = useState<AppView>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'experiment';
    }
    return 'hall';
  });
  const [activeExperimentId, setActiveExperimentId] = useState<number>(1);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    saveLabState(labState);
  }, [labState]);

  const summary = useMemo(
    () => computeOverallSummary(labState.records, labState.mistakes, EXPERIMENTS),
    [labState.records, labState.mistakes]
  );

  const activeExperiment =
    EXPERIMENTS.find((e) => e.id === activeExperimentId) ?? EXPERIMENTS[0];

  const handleStartExperiment = (experimentId: number) => {
    setActiveExperimentId(experimentId);
    setActiveView('experiment');
    window.scrollTo(0, 0);
  };

  const handleWrongChoice = (stepId: string, wrongOptionId: string) => {
    const step = activeExperiment.steps.find((s) => s.id === stepId);
    if (!step) return;
    setLabState((prev) => ({
      ...prev,
      mistakes: recordMistakeEntry(prev.mistakes, activeExperiment, step, wrongOptionId),
    }));
  };

  const handleCompleteExperiment = (attempts: Record<string, StepAttemptState>) => {
    setLabState((prev) => ({
      ...prev,
      records: {
        ...prev.records,
        [activeExperiment.id]: mergeExperimentRecord(
          prev.records[activeExperiment.id],
          activeExperiment,
          attempts
        ),
      },
    }));
  };

  const handleToggleMastered = (mistakeId: string) => {
    setLabState((prev) => ({
      ...prev,
      mistakes: toggleMistakeMastered(prev.mistakes, mistakeId),
    }));
  };

  const handleSaveProfile = (profile: StudentProfile) => {
    setLabState((prev) => ({
      ...prev,
      profile,
    }));
  };

  const handleClearAllData = () => {
    clearLabState();
    setLabState(DEFAULT_STORAGE_STATE);
  };

  const nextExp = EXPERIMENTS.find((e) => e.id === activeExperiment.id + 1);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4EF] text-[#1A1C1B]">
      <Header
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo(0, 0);
        }}
        profile={labState.profile}
        unmasteredCount={summary.unmasteredMistakeCount}
        onOpenProfile={() => setIsProfileOpen(true)}
      />

      <div className="flex-1">
        {activeView === 'hall' && (
          <LabHall
            records={labState.records}
            summary={summary}
            onStartExperiment={handleStartExperiment}
            onOpenAnalytics={() => setActiveView('analytics')}
          />
        )}

        {activeView === 'experiment' && (
          <ExperimentWorkspace
            key={activeExperiment.id}
            experiment={activeExperiment}
            nextExperimentId={nextExp ? nextExp.id : null}
            onBackToHall={() => setActiveView('hall')}
            onSelectExperiment={handleStartExperiment}
            onOpenAnalytics={() => setActiveView('analytics')}
            onWrongChoice={handleWrongChoice}
            onCompleteExperiment={handleCompleteExperiment}
          />
        )}

        {activeView === 'analytics' && (
          <AnalyticsDashboard
            state={labState}
            onStartExperiment={handleStartExperiment}
            onToggleMastered={handleToggleMastered}
            onOpenProfile={() => setIsProfileOpen(true)}
          />
        )}

        {activeView === 'overview' && (
          <CurriculumOverview onStartExperiment={handleStartExperiment} />
        )}
      </div>

      <footer className="no-print border-t border-[#C9C3B6] bg-white mt-12 sm:mt-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm font-serif text-[#5A5E5C] text-center sm:text-left leading-[1.65]">
          <span>
            东莞理工学院生命健康技术学院 · 面向东莞食品企业产品的《食品化学实验》虚拟仿真教学平台
          </span>
          <span className="font-sans text-[#737775]">
            数据保存在本地浏览器 · 支持移动端自适应与成绩导出
          </span>
        </div>
      </footer>

      <StudentProfileModal
        key={isProfileOpen ? 'open' : 'closed'}
        isOpen={isProfileOpen}
        profile={labState.profile}
        onClose={() => setIsProfileOpen(false)}
        onSave={handleSaveProfile}
        onClearAllData={handleClearAllData}
      />
    </div>
  );
}
