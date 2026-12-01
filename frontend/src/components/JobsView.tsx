// frontend/src/components/JobsView.tsx
import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Search,
  MapPin,
  Clock,
  Building2,
  Plus,
  Sparkles,
  Users,
  CheckCircle2,
  Lock,
  Unlock,
  Loader2,
  Layers,
} from 'lucide-react';
import { Job } from '../types';
import { api } from '../services/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/Card';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';

interface JobsViewProps {
  onSelectJob: (jobId: number, targetTab: 'applications' | 'ranking') => void;
  openCreateModal: () => void;
  onJobUpdated: () => void;
}

export const JobsView: React.FC<JobsViewProps> = ({
  onSelectJob,
  openCreateModal,
  onJobUpdated,
}) => {
  const [jobsList, setJobsList] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'closed'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingList, setLoadingList] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [togglingStatus, setTogglingStatus] = useState(false);

  const fetchJobs = async () => {
    setLoadingList(true);
    try {
      const data = await api.getJobs(
        statusFilter === 'all' ? undefined : statusFilter,
        searchTerm.trim() || undefined
      );
      const list = data || [];
      setJobsList(list);
      if (list.length > 0) {
        const currentId = selectedJob?.job_id;
        const nextJob = list.find((j) => j.job_id === currentId) || list[0];
        loadJobDetail(nextJob.job_id);
      } else {
        setSelectedJob(null);
      }
    } catch (err) {
      console.error('Failed to load jobs catalog:', err);
      setJobsList([]);
      setSelectedJob(null);
    } finally {
      setLoadingList(false);
    }
  };

  const loadJobDetail = async (jobId: number) => {
    setLoadingDetail(true);
    try {
      const detail = await api.getJob(jobId);
      setSelectedJob(detail);
    } catch (err) {
      console.error('Failed to fetch job details:', err);
    } finally {
      setLoadingDetail(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleToggleStatus = async (job: Job) => {
    const nextStatus = job.status === 'open' ? 'closed' : 'open';
    setTogglingStatus(true);
    try {
      await api.updateJobStatus(job.job_id, nextStatus);
      await loadJobDetail(job.job_id);
      await fetchJobs();
      onJobUpdated();
    } catch (err: any) {
      alert(err.message || 'Failed to update job status');
    } finally {
      setTogglingStatus(false);
    }
  };

  const requiredSkills = (selectedJob?.skills || []).filter((s) => s.is_required);
  const preferredSkills = (selectedJob?.skills || []).filter((s) => !s.is_required);

  return (
    <div className="space-y-6 animate-fadeIn max-w-7xl mx-auto px-4 sm:px-6">
      {/* Header */}
      <div className="relative rounded-3xl border border-zinc-800/80 bg-zinc-950/70 p-6 sm:p-8 backdrop-blur-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-xs font-medium text-zinc-300">
              <Layers className="w-3.5 h-3.5 text-zinc-400" />
              <span>All Companies • `jobs` &amp; `job_skills` Catalog</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-display flex items-center gap-2.5">
              <Briefcase className="w-7 h-7 text-zinc-200" />
              <span>Tech Jobs &amp; Skill Requirements</span>
            </h1>
            <p className="text-zinc-400 text-xs sm:text-sm max-w-2xl">
              Browse all posted roles across companies, inspect required vs. preferred skills, toggle open/closed status, or jump directly to candidate rankings.
            </p>
          </div>

          <Button onClick={openCreateModal} className="h-10 px-4 whitespace-nowrap flex-shrink-0">
            <Plus className="w-4 h-4 mr-1.5" />
            <span>Post New Job</span>
          </Button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 bg-zinc-900/60 p-1 rounded-2xl border border-zinc-800/60">
          {(['all', 'open', 'closed'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium capitalize transition-all ${
                statusFilter === st
                  ? 'bg-zinc-100 text-zinc-950 font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Search title or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-zinc-900/80 border border-zinc-800 rounded-xl text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
            />
          </div>
          <Button type="submit" variant="secondary" size="sm" className="text-xs">
            Search
          </Button>
        </form>
      </div>

      {/* Master-Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left List (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          {loadingList ? (
            <div className="p-10 text-center text-zinc-500">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
              <span className="text-xs">Loading jobs...</span>
            </div>
          ) : jobsList.length === 0 ? (
            <Card className="p-8 text-center text-zinc-500 text-xs">
              No jobs match your filter.
            </Card>
          ) : (
            jobsList.map((job) => {
              const isSelected = selectedJob?.job_id === job.job_id;
              return (
                <div
                  key={job.job_id}
                  onClick={() => loadJobDetail(job.job_id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-zinc-900/90 border-zinc-600 shadow-lg'
                      : 'bg-zinc-950/60 border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-900/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <Badge variant={job.status === 'open' ? 'success' : 'secondary'} className="capitalize text-[10px]">
                      {job.status}
                    </Badge>
                    <span className="text-[11px] font-mono text-zinc-500">
                      Job #{job.job_id} • {job.total_skills_count ?? 0} skills
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-white">{job.title}</h3>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-400 mt-1.5">
                    {job.company_name && (
                      <span className="flex items-center gap-1">
                        <Building2 className="w-3 h-3 text-zinc-500" />
                        {job.company_name}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-zinc-500" />
                      {job.location || 'Remote'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-zinc-500" />
                      {job.experience_required}y exp
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Detail Panel (7 cols) */}
        <div className="lg:col-span-7">
          {!selectedJob ? (
            <Card className="p-12 text-center text-zinc-500 text-xs">
              Select a job opening to inspect its skill requirements.
            </Card>
          ) : loadingDetail ? (
            <Card className="p-12 text-center text-zinc-500">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
              <span className="text-xs">Loading job specification...</span>
            </Card>
          ) : (
            <Card className="sticky top-24">
              <CardHeader className="border-b border-zinc-800/60 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant={selectedJob.status === 'open' ? 'success' : 'secondary'} className="capitalize">
                        {selectedJob.status}
                      </Badge>
                      <span className="text-xs font-mono text-zinc-500">#{selectedJob.job_id}</span>
                    </div>
                    <CardTitle className="text-xl text-white pt-1">{selectedJob.title}</CardTitle>
                    <CardDescription className="text-xs text-zinc-400 flex flex-wrap items-center gap-3">
                      {selectedJob.company_name && (
                        <span className="flex items-center gap-1 text-zinc-200 font-medium">
                          <Building2 className="w-3.5 h-3.5 text-zinc-400" />
                          {selectedJob.company_name}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-zinc-500" />
                        {selectedJob.location || 'Remote'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-zinc-500" />
                        {selectedJob.experience_required} yrs min experience
                      </span>
                    </CardDescription>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={togglingStatus}
                    onClick={() => handleToggleStatus(selectedJob)}
                    className="text-xs gap-1.5 flex-shrink-0"
                  >
                    {selectedJob.status === 'open' ? (
                      <>
                        <Lock className="w-3.5 h-3.5 text-amber-400" />
                        <span>Close Job</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Reopen Job</span>
                      </>
                    )}
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="p-6 space-y-6">
                {selectedJob.description && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                      Role Description
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed bg-zinc-950/60 p-4 rounded-xl border border-zinc-800/80">
                      {selectedJob.description}
                    </p>
                  </div>
                )}

                {/* Required Skills */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Required Skills ({requiredSkills.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {requiredSkills.length > 0 ? (
                      requiredSkills.map((sk) => (
                        <Badge key={sk.skill_id} variant="matched" className="py-1 px-2.5">
                          <span>{sk.skill_name}</span>
                          {sk.minimum_experience ? (
                            <span className="text-[10px] font-mono opacity-80">
                              • {sk.minimum_experience}y+
                            </span>
                          ) : null}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-xs text-zinc-500">No mandatory skills configured.</span>
                    )}
                  </div>
                </div>

                {/* Preferred Skills */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-zinc-200">
                    Preferred / Optional Skills ({preferredSkills.length})
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {preferredSkills.length > 0 ? (
                      preferredSkills.map((sk) => (
                        <Badge key={sk.skill_id} variant="secondary" className="py-1 px-2.5">
                          <span>{sk.skill_name}</span>
                          {sk.minimum_experience ? (
                            <span className="text-[10px] font-mono text-zinc-500">
                              • {sk.minimum_experience}y+
                            </span>
                          ) : null}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-xs text-zinc-500">None listed.</span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-4 border-t border-zinc-800/60 flex flex-wrap items-center gap-3">
                  <Button
                    size="sm"
                    onClick={() => onSelectJob(selectedJob.job_id, 'ranking')}
                    className="gap-1.5 text-xs"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>View Candidate Rankings</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onSelectJob(selectedJob.job_id, 'applications')}
                    className="gap-1.5 text-xs"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>View Applicants</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
