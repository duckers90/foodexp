import { StudentProfile } from '../types/lab';

export type AppView = 'hall' | 'experiment' | 'analytics' | 'overview';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  profile: StudentProfile;
  unmasteredCount: number;
  onOpenProfile: () => void;
}

export function Header({
  activeView,
  onNavigate,
  profile,
  unmasteredCount,
  onOpenProfile,
}: HeaderProps) {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'hall', label: '实验大厅' },
    { id: 'analytics', label: unmasteredCount > 0 ? `成绩与错题（${unmasteredCount}）` : '成绩与错题' },
    { id: 'overview', label: '教学体系' },
  ];

  const profileButtonLabel = profile.name ? profile.name : '学生信息';

  return (
    <header className="no-print sticky top-0 z-30 bg-[#FFFFFF]/98 border-b border-[#C9C3B6]">
      {/* Subtle top academic rule */}
      <div className="h-[2px] w-full bg-[#0E4D45]" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-12 sm:h-[60px] flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line serif wordmark (Songti + Times New Roman) */}
        <button
          type="button"
          onClick={() => onNavigate('hall')}
          className="font-serif text-base sm:text-xl font-bold tracking-[0.06em] text-[#1A1C1B] hover:text-[#0E4D45] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#0E4D45]"
        >
          食品化学虚拟实验室
        </button>

        {/* Zone 2: Clean typographic navigation with crisp bottom rule */}
        <nav
          aria-label="主导航"
          className="hidden md:flex items-center gap-8 text-sm font-sans"
        >
          {navItems.map((item) => {
            const isActive =
              activeView === item.id ||
              (item.id === 'hall' && activeView === 'experiment');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`py-4 whitespace-nowrap shrink-0 transition-colors border-b-2 -mb-[1px] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#0E4D45] ${
                  isActive
                    ? 'text-[#0E4D45] border-[#0E4D45] font-bold'
                    : 'text-[#525654] border-transparent hover:text-[#1A1C1B] hover:border-[#A8A295]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Sharp architectural primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenProfile}
            className="px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-sans font-bold tracking-[0.04em] text-white bg-[#0E4D45] hover:bg-[#09352F] border border-[#0E4D45] transition-colors whitespace-nowrap shrink-0 max-w-[140px] truncate focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#0E4D45]"
          >
            {profileButtonLabel}
          </button>
        </div>
      </div>

      {/* Compact mobile nav bar */}
      <nav
        aria-label="移动端主导航"
        className="md:hidden border-t border-[#E2DDD2] px-2 flex items-center justify-around bg-[#FAF9F5]"
      >
        {navItems.map((item) => {
          const isActive =
            activeView === item.id ||
            (item.id === 'hall' && activeView === 'experiment');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex-1 py-2 text-xs font-sans whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? 'border-[#0E4D45] text-[#0E4D45] font-bold bg-white'
                  : 'border-transparent text-[#525654] hover:text-[#1A1C1B]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
