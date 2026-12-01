// frontend/src/components/Sidebar.tsx
import React from 'react';
import { LayoutDashboard, Briefcase, Users, Award, Sparkles } from 'lucide-react';

interface SidebarProps {
  activeTab: 'dashboard' | 'jobs' | 'applications' | 'ranking' | 'candidate';
  setActiveTab: (tab: 'dashboard' | 'jobs' | 'applications' | 'ranking' | 'candidate') => void;
}

const SIDEBAR_ITEMS = [
  { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
  { id: 'jobs' as const, label: 'Jobs', icon: Briefcase },
  { id: 'applications' as const, label: 'Applications', icon: Users },
  { id: 'ranking' as const, label: 'Matching', icon: Award },
  { id: 'candidate' as const, label: 'AI Extraction', icon: Sparkles },
];

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <aside className="sticky top-5 hidden w-[72px] flex-shrink-0 flex-col items-center gap-2 rounded-full border border-border bg-card py-4 lg:flex">
      {SIDEBAR_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <div key={item.id} className="group relative">
            <button
              onClick={() => setActiveTab(item.id)}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
                isActive
                  ? 'bg-ink text-lime'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" />
            </button>
            <span className="pointer-events-none absolute left-[calc(100%+10px)] top-1/2 z-40 -translate-y-1/2 whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-[11px] font-semibold text-ink-foreground opacity-0 transition-opacity group-hover:opacity-100">
              {item.label}
            </span>
          </div>
        );
      })}
    </aside>
  );
};
