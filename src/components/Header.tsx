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
      <div className="h-[2px] w-full bg-[#0E4D45]" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-[64px] flex items-center justify-between gap-3 sm:gap-8">
        <button
          type="button"
          onClick={() => onNavigate('hall')}
          className="font-serif text-lg sm:text-xl font-bold tracking-[0.04em] text-[#1A1C1B] hover:text-[#0E4D45] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#0E4D45]"
        >
          食品化学虚拟实验室
        </button>

        <nav
          aria-label="主导航"
          className="hidden md:flex items-center gap-8 text-base font-sans"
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
                    : 'text-[#4A4F4D] border-transparent hover:text-[#1A1C1B] hover:border-[#A8A295]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenProfile}
            className="px-4 py-2 text-sm font-sans font-bold tracking-[0.03em] text-white bg-[#0E4D45] hover:bg-[#09352F] border border-[#0E4D45] transition-colors whitespace-nowrap shrink-0 max-w-[140px] truncate min-h-[40px] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#0E4D45]"
          >
            {profileButtonLabel}
          </button>
        </div>
      </div>

      {/* Comfortable mobile nav bar */}
      <nav
        aria-label="移动端主导航"
        className="md:hidden border-t border-[#E2DDD2] px-1 flex items-center justify-around bg-[#FAF9F5]"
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
              className={`flex-1 py-2.5 min-h-[44px] text-sm font-sans whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? 'border-[#0E4D45] text-[#0E4D45] font-bold bg-white'
                  : 'border-transparent text-[#4A4F4D] hover:text-[#1A1C1B]'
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
