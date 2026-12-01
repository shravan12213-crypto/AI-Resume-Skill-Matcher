// frontend/src/components/Navbar.tsx
import React, { useState } from 'react';
import {
  Briefcase,
  Users,
  Award,
  LayoutDashboard,
  Building2,
  ChevronDown,
  Sparkles
} from 'lucide-react';
import { Recruiter } from '../types';
import { api } from '../services/api';

interface NavbarProps {
  activeTab: 'dashboard' | 'jobs' | 'applications' | 'ranking' | 'candidate';
  setActiveTab: (tab: 'dashboard' | 'jobs' | 'applications' | 'ranking' | 'candidate') => void;
  openCreateModal: () => void;
  currentRecruiter: Recruiter | null;
  onSwitchRecruiter: (id: number) => void;
  dbStatus: { status: string; database: string };
}

export const NAV_ITEMS = [
  { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
  { id: 'jobs' as const, label: 'Jobs', icon: Briefcase },
  { id: 'applications' as const, label: 'Applications', icon: Users },
  { id: 'ranking' as const, label: 'Matching', icon: Award },
  { id: 'candidate' as const, label: 'AI Extraction', icon: Sparkles },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentRecruiter,
  onSwitchRecruiter,
  dbStatus,
}) => {
  const [showRecruiterDropdown, setShowRecruiterDropdown] = useState(false);
  const [recruitersList, setRecruitersList] = useState<Recruiter[]>([]);

  React.useEffect(() => {
    api.getRecruiters().then((list) => {
      if (list && list.length > 0) {
        setRecruitersList(list);
      }
    });
  }, []);

  const isConnected =
    dbStatus.database === 'connected' || dbStatus.status === 'connected' || dbStatus.status === 'healthy';

  return (
    <header className="w-full flex-shrink-0">
      <div className="flex w-full items-center gap-2 rounded-full border border-border bg-card px-3 py-2.5 sm:px-4">
        {/* Brand */}
        <div
          onClick={() => setActiveTab('dashboard')}
          className="flex flex-shrink-0 cursor-pointer select-none items-center gap-2.5"
        >
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-lime text-[13px] font-extrabold text-lime-foreground">
            SM
          </div>
          <div className="flex items-center gap-1.5">
            <span className="hidden whitespace-nowrap text-[15px] font-extrabold tracking-tight text-foreground sm:inline">
              SkillMatch
            </span>
            <span className="hidden rounded-full border border-border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted-foreground sm:inline-block">
              DBMS
            </span>
          </div>
        </div>

        {/* Tabs */}
        <nav className="scrollbar-none mx-auto flex min-w-0 flex-1 items-center justify-start gap-1 overflow-x-auto px-1 sm:justify-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex h-10 flex-shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-[13px] font-semibold transition-colors sm:px-4 ${
                  isActive
                    ? 'bg-ink text-ink-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                <span className="hidden md:inline">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right controls */}
        <div className="flex flex-shrink-0 items-center gap-2">
          {/* DB status */}
          <div className="hidden h-10 items-center gap-2 rounded-full border border-border px-3 text-[12px] font-semibold xl:flex">
            <span
              className={`h-2 w-2 rounded-full ${isConnected ? 'bg-success' : 'bg-warning'}`}
            />
            <span className={isConnected ? 'text-success' : 'text-warning'}>
              {isConnected ? 'DB connected' : 'DB checking'}
            </span>
            <span className="font-mono text-[11px] text-muted-foreground">PL/pgSQL</span>
          </div>

          {/* Recruiter switcher */}
          <div className="relative flex-shrink-0">
            <button
              onClick={() => setShowRecruiterDropdown(!showRecruiterDropdown)}
              className="flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-border bg-muted px-3 text-[13px] font-semibold text-foreground transition-colors hover:bg-[#EAECF2]"
            >
              <Building2 className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
              <span className="hidden max-w-[130px] truncate sm:inline">
                {currentRecruiter ? currentRecruiter.company_name : 'Recruiter'}
              </span>
              <ChevronDown className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
            </button>

            {showRecruiterDropdown && (
              <div className="absolute right-0 z-50 mt-2 max-h-80 w-64 overflow-y-auto rounded-panel border border-border bg-card p-2 shadow-[0_12px_32px_-12px_rgba(16,24,40,0.18)]">
                <div className="mb-1 border-b border-border px-3 py-2">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                    Switch Recruiter Company
                  </div>
                </div>
                {(recruitersList.length > 0
                  ? recruitersList
                  : [
                      { recruiter_id: 1, name: 'Diana Prince', company_name: 'TechCorp Systems' },
                      { recruiter_id: 2, name: 'Evan Wright', company_name: 'Innovate LLC' },
                      { recruiter_id: 3, name: 'Fiona Gallagher', company_name: 'CloudScale Technologies' },
                      { recruiter_id: 4, name: 'George Miller', company_name: 'DataMind AI Labs' },
                    ]
                ).map((rec: any) => (
                  <button
                    key={rec.recruiter_id}
                    onClick={() => {
                      onSwitchRecruiter(rec.recruiter_id);
                      setShowRecruiterDropdown(false);
                    }}
                    className={`flex w-full flex-col rounded-xl px-3 py-2 text-left transition-colors ${
                      currentRecruiter?.recruiter_id === rec.recruiter_id
                        ? 'bg-ink text-ink-foreground'
                        : 'text-foreground hover:bg-muted'
                    }`}
                  >
                    <span className="text-[13px] font-semibold">{rec.company_name}</span>
                    <span
                      className={`text-[11px] ${
                        currentRecruiter?.recruiter_id === rec.recruiter_id
                          ? 'text-white/60'
                          : 'text-muted-foreground'
                      }`}
                    >
                      {rec.name}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
