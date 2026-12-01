// frontend/src/components/ApplicationsView.tsx
import React, { useState } from 'react';
import {
  Users,
  History,
  Search,
} from 'lucide-react';
import { Application, JobSummaryStats } from '../types';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

interface ApplicationsViewProps {
  jobs: JobSummaryStats[];
  selectedJobId: number | null;
  setSelectedJobId: (jobId: number) => void;
  applications: Application[];
  onUpdateStatus: (applicationId: number, status: 'applied' | 'shortlisted' | 'rejected' | 'hired') => void;
  onViewHistory: (applicationId: number) => void;
  onExplainMatch: (jobId: number, candidateId: number) => void;
}

const initials = (name?: string) => {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
};

export const ApplicationsView: React.FC<ApplicationsViewProps> = ({
  jobs,
  selectedJobId,
  setSelectedJobId,
  applications,
  onUpdateStatus,
  onViewHistory,
  onExplainMatch,
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchFilter, setSearchFilter] = useState<string>('');

  const filteredApplications = applications.filter((app) => {
    const matchesStatus = statusFilter === 'all' || app.application_status === statusFilter;
    const matchesSearch =
      (app.candidate_name || '').toLowerCase().includes(searchFilter.toLowerCase()) ||
      (app.candidate_email || '').toLowerCase().includes(searchFilter.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'shortlisted':
        return <Badge variant="success">Shortlisted</Badge>;
      case 'hired':
        return <Badge variant="accent">Hired</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="secondary">Applied</Badge>;
    }
  };

  const jobOptions = jobs.map((j) => ({
    id: j.job_id,
    label: `${j.job_title || j.title || `Job #${j.job_id}`} (${j.total_applications})`,
  }));

  return (
    <div className="grid w-full grid-cols-1 gap-4 xl:grid-cols-12 xl:gap-5">
      {/* Filters */}
      <Card className="p-4 sm:p-5 xl:col-span-12">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          {/* Segmented status pill */}
          <div className="scrollbar-none flex items-center gap-1 overflow-x-auto rounded-full border border-border bg-muted p-1">
            {['all', 'applied', 'shortlisted', 'hired', 'rejected'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`h-9 flex-shrink-0 whitespace-nowrap rounded-full px-4 text-[12px] font-semibold capitalize transition-colors ${
                  statusFilter === st
                    ? 'bg-ink text-ink-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {st} ({st === 'all' ? applications.length : applications.filter((a) => a.application_status === st).length})
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {/* Search */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Filter applicant name..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="h-10 w-full rounded-full border border-border bg-card pl-10 pr-4 text-[13px] text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* Job selector */}
            <select
              className="h-10 w-full rounded-full border border-border bg-card px-4 text-[13px] font-semibold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 sm:w-64"
              value={selectedJobId || ''}
              onChange={(e) => setSelectedJobId(parseInt(e.target.value, 10))}
            >
              {jobOptions.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden xl:col-span-12">
        {filteredApplications.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-1 p-14 text-center">
            <Users className="h-8 w-8 text-muted-foreground" />
            <p className="mt-1 text-[15px] font-bold text-foreground">No applications match this filter</p>
            <p className="text-[13px] text-muted-foreground">
              Try another status or search term, or post a new job.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-6 py-4 text-[12px] font-semibold text-muted-foreground">Candidate</th>
                  <th className="px-6 py-4 text-[12px] font-semibold text-muted-foreground">Status</th>
                  <th className="px-6 py-4 text-[12px] font-semibold text-muted-foreground">Match Score</th>
                  <th className="px-6 py-4 text-[12px] font-semibold text-muted-foreground">Applied At</th>
                  <th className="px-6 py-4 text-right text-[12px] font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApplications.map((app) => (
                  <tr
                    key={app.application_id}
                    className="border-b border-border transition-colors last:border-b-0 hover:bg-muted/70"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-muted text-[12px] font-bold text-foreground">
                          {initials(app.candidate_name)}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-[14px] font-semibold text-foreground">
                            {app.candidate_name}
                          </div>
                          <div className="truncate text-[12px] text-muted-foreground">{app.candidate_email}</div>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">{getStatusBadge(app.application_status)}</td>

                    <td className="px-6 py-4">
                      {app.final_score != null ? (
                        <div className="flex items-center gap-2">
                          <span className="text-[14px] font-extrabold text-foreground">
                            {Number(app.final_score).toFixed(0)}%
                          </span>
                          <button
                            onClick={() => selectedJobId && onExplainMatch(selectedJobId, app.candidate_id)}
                            className="rounded-full px-2 py-1 text-[12px] font-semibold text-emphasis underline decoration-transparent transition-colors hover:decoration-current"
                          >
                            Details
                          </button>
                        </div>
                      ) : (
                        <span className="text-[13px] text-muted-foreground">—</span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-[13px] text-muted-foreground">
                      {new Date(app.applied_at).toLocaleDateString()}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <select
                          value={app.application_status}
                          onChange={(e) =>
                            onUpdateStatus(
                              app.application_id,
                              e.target.value as 'applied' | 'shortlisted' | 'rejected' | 'hired'
                            )
                          }
                          className="h-9 rounded-full border border-border bg-card px-3 text-[12px] font-semibold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                        >
                          <option value="applied">Applied</option>
                          <option value="shortlisted">Shortlist</option>
                          <option value="hired">Hire</option>
                          <option value="rejected">Reject</option>
                        </select>

                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => onViewHistory(app.application_id)}
                          title="View status history"
                          aria-label="View status history"
                        >
                          <History className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
