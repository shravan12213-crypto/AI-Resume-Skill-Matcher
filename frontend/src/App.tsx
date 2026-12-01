// frontend/src/App.tsx
import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { ApplicationsView } from './components/ApplicationsView';
import { RankingView } from './components/RankingView';
import { CandidateResumeView } from './components/CandidateResumeView';
import { CreateJobModal } from './components/CreateJobModal';
import { ExplainMatchModal } from './components/ExplainMatchModal';
import { StatusHistoryModal } from './components/StatusHistoryModal';
import { Button } from './components/ui/Button';
import { Recruiter, JobSummaryStats, Application, RankedCandidate } from './types';
import { api } from './services/api';

export function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'jobs' | 'applications' | 'ranking' | 'candidate'>('dashboard');
  const [currentRecruiterId, setCurrentRecruiterId] = useState<number>(1);
  const [recruiter, setRecruiter] = useState<Recruiter | null>(null);
  const [jobs, setJobs] = useState<JobSummaryStats[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);

  const [applications, setApplications] = useState<Application[]>([]);
  const [rankedCandidates, setRankedCandidates] = useState<RankedCandidate[]>([]);

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [explainCandidate, setExplainCandidate] = useState<{ jobId: number; candidateId: number } | null>(null);
  const [auditAppId, setAuditAppId] = useState<number | null>(null);

  // Health state
  const [dbStatus, setDbStatus] = useState<{ status: string; database: string }>({
    status: 'checking',
    database: 'checking',
  });

  // 1. Initial Load & Healthcheck
  useEffect(() => {
    api.checkHealth().then((res) => setDbStatus(res));
  }, []);

  // 2. Load Recruiter & Jobs on Recruiter Switch
  useEffect(() => {
    loadRecruiterData(currentRecruiterId);
  }, [currentRecruiterId]);

  const loadRecruiterData = async (recruiterId: number) => {
    try {
      const rec = await api.getRecruiter(recruiterId);
      setRecruiter(rec);

      const recJobs = await api.getRecruiterJobs(recruiterId);
      setJobs(recJobs);

      if (recJobs.length > 0 && (!selectedJobId || !recJobs.some((j) => j.job_id === selectedJobId))) {
        setSelectedJobId(recJobs[0].job_id);
      }
    } catch (error) {
      console.error('Failed to load recruiter data:', error);
      setRecruiter(null);
      setJobs([]);
      setSelectedJobId(null);
    }
  };

  // 3. Load Applications & Ranked Candidates when selectedJobId changes
  useEffect(() => {
    if (selectedJobId) {
      loadJobDetails(selectedJobId);
    }
  }, [selectedJobId]);

  const loadJobDetails = async (jobId: number) => {
    try {
      const apps = await api.getJobApplications(jobId);
      setApplications(apps);

      const ranked = await api.getTopCandidates(jobId);
      setRankedCandidates(ranked);
    } catch (error) {
      console.error('Failed to load job details:', error);
      setApplications([]);
      setRankedCandidates([]);
    }
  };

  const handleUpdateStatus = async (
    applicationId: number,
    status: 'applied' | 'shortlisted' | 'rejected' | 'hired'
  ) => {
    try {
      await api.updateApplicationStatus(applicationId, status);
      if (selectedJobId) loadJobDetails(selectedJobId);
      loadRecruiterData(currentRecruiterId);
    } catch (error) {
      console.error('Failed to update status:', error);
      alert('Failed to update application status.');
    }
  };

  const handleSelectJobFromDashboard = (jobId: number, targetTab: 'applications' | 'ranking') => {
    setSelectedJobId(jobId);
    setActiveTab(targetTab);
  };

  const pageMeta: Record<typeof activeTab, { title: string; subtitle: string }> = {
    dashboard: {
      title: 'Dashboard',
      subtitle: `Talent pipeline overview for ${recruiter?.company_name || 'your company'}`,
    },
    jobs: {
      title: 'Jobs',
      subtitle: `Open positions for ${recruiter?.company_name || 'your company'}`,
    },
    applications: {
      title: 'Applications',
      subtitle: 'Every applicant, with status history and match score',
    },
    ranking: {
      title: 'Matching',
      subtitle: 'Candidates ranked by skill, semantic and experience fit',
    },
    candidate: {
      title: 'AI Extraction',
      subtitle: 'Turn raw resume text into structured, relational data',
    },
  };

  return (
    <div className="min-h-screen w-full bg-background p-3 sm:p-4 lg:px-6 lg:py-5">
      <div className="flex min-h-[calc(100vh-24px)] w-full flex-col gap-4 rounded-xl bg-canvas p-3 sm:gap-5 sm:p-4 lg:min-h-[calc(100vh-40px)] lg:p-5">
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          openCreateModal={() => setIsCreateModalOpen(true)}
          currentRecruiter={recruiter}
          onSwitchRecruiter={(id) => setCurrentRecruiterId(id)}
          dbStatus={dbStatus}
        />

        <div className="flex min-h-0 flex-1 items-start gap-4 lg:gap-5">
          <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

          <main className="min-w-0 flex-1">
            {/* Page header */}
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3 sm:mb-5">
              <div className="min-w-0">
                <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-foreground lg:text-[32px]">
                  {pageMeta[activeTab].title}
                </h1>
                <p className="mt-1 text-[14px] text-muted-foreground">{pageMeta[activeTab].subtitle}</p>
              </div>
              <Button variant="outline" onClick={() => setIsCreateModalOpen(true)} className="flex-shrink-0">
                <Plus className="h-4 w-4" />
                <span>Post Job</span>
              </Button>
            </div>

            {activeTab === 'dashboard' && (
              <DashboardView
                recruiter={recruiter}
                jobs={jobs}
                onSelectJob={handleSelectJobFromDashboard}
                openCreateModal={() => setIsCreateModalOpen(true)}
                mode="dashboard"
              />
            )}

            {activeTab === 'jobs' && (
              <DashboardView
                recruiter={recruiter}
                jobs={jobs}
                onSelectJob={handleSelectJobFromDashboard}
                openCreateModal={() => setIsCreateModalOpen(true)}
                mode="jobs"
              />
            )}

            {activeTab === 'applications' && (
              <ApplicationsView
                jobs={jobs}
                selectedJobId={selectedJobId}
                setSelectedJobId={setSelectedJobId}
                applications={applications}
                onUpdateStatus={handleUpdateStatus}
                onViewHistory={(appId) => setAuditAppId(appId)}
                onExplainMatch={(jobId, candidateId) => setExplainCandidate({ jobId, candidateId })}
              />
            )}

            {activeTab === 'ranking' && (
              <RankingView
                jobs={jobs}
                selectedJobId={selectedJobId}
                setSelectedJobId={setSelectedJobId}
                rankedCandidates={rankedCandidates}
                onExplainMatch={(jobId, candidateId) => setExplainCandidate({ jobId, candidateId })}
              />
            )}

            {activeTab === 'candidate' && <CandidateResumeView />}
          </main>
        </div>
      </div>

      {/* Modals */}
      <CreateJobModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        recruiterId={currentRecruiterId}
        onJobCreated={() => loadRecruiterData(currentRecruiterId)}
      />

      <ExplainMatchModal
        isOpen={explainCandidate !== null}
        onClose={() => setExplainCandidate(null)}
        jobId={explainCandidate?.jobId || null}
        candidateId={explainCandidate?.candidateId || null}
      />

      <StatusHistoryModal
        isOpen={auditAppId !== null}
        onClose={() => setAuditAppId(null)}
        applicationId={auditAppId}
      />
    </div>
  );
}

export default App;
