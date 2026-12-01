// frontend/src/components/DashboardView.tsx
import React from 'react';
import {
  Briefcase,
  Users,
  CheckCircle2,
  TrendingUp,
  MapPin,
  Clock,
  Sparkles,
} from 'lucide-react';
import { JobSummaryStats, Recruiter } from '../types';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

interface DashboardViewProps {
  recruiter: Recruiter | null;
  jobs: JobSummaryStats[];
  onSelectJob: (jobId: number, targetTab: 'applications' | 'ranking') => void;
  openCreateModal: () => void;
  mode?: 'dashboard' | 'jobs';
}

const jobTitle = (job: JobSummaryStats) => job.job_title || job.title || `Job #${job.job_id}`;
const jobStatus = (job: JobSummaryStats) => job.job_status || job.status || 'unknown';
const matchValue = (job: JobSummaryStats) =>
  job.avg_match_score === null || job.avg_match_score === undefined ? null : Number(job.avg_match_score);

const KpiCard: React.FC<{
  label: string;
  value: string | number;
  note: string;
  icon: React.ComponentType<{ className?: string }>;
  valueClass?: string;
}> = ({ label, value, note, icon: Icon, valueClass = 'text-foreground' }) => (
  <Card className="p-5 xl:col-span-3 sm:p-6">
    <div className="flex items-start justify-between gap-3">
      <p className="text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground">
        <Icon className="h-[18px] w-[18px]" />
      </span>
    </div>
    <div className={`mt-4 text-[32px] font-extrabold leading-none tracking-tight ${valueClass}`}>{value}</div>
    <p className="mt-2 text-[12px] text-muted-foreground">{note}</p>
  </Card>
);

const JobTile: React.FC<{
  job: JobSummaryStats;
  onSelectJob: (jobId: number, targetTab: 'applications' | 'ranking') => void;
}> = ({ job, onSelectJob }) => {
  const status = jobStatus(job);
  const match = matchValue(job);

  return (
    <Card className="flex flex-col p-6">
      <div className="flex items-start justify-between gap-3">
        <Badge variant={status === 'open' ? 'success' : 'secondary'} className="capitalize">
          {status}
        </Badge>
        <span className="text-[12px] font-semibold text-muted-foreground">#{job.job_id}</span>
      </div>

      <h3 className="mt-3 truncate text-[18px] font-bold tracking-tight text-foreground">{jobTitle(job)}</h3>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
        <span className="flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5" />
          {job.location || 'Remote'}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" />
          {job.experience_required_years !== undefined && job.experience_required_years !== null
            ? `${job.experience_required_years}y min exp`
            : 'Exp. not specified'}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 rounded-card bg-muted p-3 text-center">
        <div>
          <div className="text-[15px] font-extrabold text-foreground">{job.total_applications}</div>
          <div className="text-[11px] font-medium text-muted-foreground">Applicants</div>
        </div>
        <div>
          <div className="text-[15px] font-extrabold text-success">{job.shortlisted_count}</div>
          <div className="text-[11px] font-medium text-muted-foreground">Shortlisted</div>
        </div>
        <div>
          <div className="text-[15px] font-extrabold text-emphasis">
            {match !== null ? `${Math.round(match)}%` : '—'}
          </div>
          <div className="text-[11px] font-medium text-muted-foreground">Avg match</div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="outline" size="sm" onClick={() => onSelectJob(job.job_id, 'ranking')}>
          <Sparkles className="h-3.5 w-3.5" />
          <span>Rankings</span>
        </Button>
        <Button variant="dark" size="sm" onClick={() => onSelectJob(job.job_id, 'applications')}>
          <Users className="h-3.5 w-3.5" />
          <span>Applicants</span>
        </Button>
      </div>
    </Card>
  );
};

const STACK_STYLES = [
  {
    card: 'border-ink bg-ink text-white',
    chip: 'bg-white/10 text-white',
    sub: 'text-white/60',
    outline: 'border-white/25 text-white hover:bg-white/10',
    solid: 'bg-lime text-lime-foreground hover:brightness-95',
  },
  {
    card: 'border-lime bg-lime text-lime-foreground',
    chip: 'bg-ink/10 text-ink',
    sub: 'text-ink/60',
    outline: 'border-ink/25 text-ink hover:bg-ink/10',
    solid: 'bg-ink text-white hover:bg-black',
  },
  {
    card: 'border-border bg-card text-foreground',
    chip: 'bg-muted text-muted-foreground',
    sub: 'text-muted-foreground',
    outline: 'border-border text-foreground hover:bg-muted',
    solid: 'bg-ink text-white hover:bg-black',
  },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  recruiter,
  jobs,
  onSelectJob,
  openCreateModal,
  mode = 'dashboard',
}) => {
  // Aggregate summary metrics
  const totalJobs = jobs.length;
  const totalApplications = jobs.reduce((acc, j) => acc + Number(j.total_applications || 0), 0);
  const totalShortlisted = jobs.reduce((acc, j) => acc + Number(j.shortlisted_count || 0), 0);
  const avgScores = jobs
    .filter((j) => j.avg_match_score !== null && j.avg_match_score !== undefined)
    .map((j) => Number(j.avg_match_score));
  const overallAvgScore = avgScores.length
    ? (avgScores.reduce((a, b) => a + b, 0) / avgScores.length).toFixed(1)
    : '—';

  const bestScore = avgScores.length ? Math.max(...avgScores) : 1;
  const bestJobId = jobs.find((j) => matchValue(j) === bestScore && avgScores.length > 0)?.job_id;

  const FORMULA = [
    { label: 'Skill', weight: 50, note: 'Overlap with the skills the job requires' },
    { label: 'Semantic', weight: 30, note: 'Text similarity between role and resume' },
    { label: 'Experience', weight: 20, note: 'Years of experience against the minimum' },
  ];

  if (mode === 'jobs') {
    return (
      <div className="w-full">
        {jobs.length === 0 ? (
          <Card className="flex flex-col items-center justify-center gap-2 p-12 text-center">
            <Briefcase className="h-8 w-8 text-muted-foreground" />
            <p className="text-[15px] font-bold text-foreground">No job postings yet</p>
            <p className="max-w-sm text-[13px] text-muted-foreground">
              Post a position to start collecting and ranking applicants.
            </p>
            <Button variant="primary" onClick={openCreateModal} className="mt-2">
              <Sparkles className="h-4 w-4" />
              <span>Post Job</span>
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 3xl:grid-cols-4">
            {jobs.map((job) => (
              <JobTile key={job.job_id} job={job} onSelectJob={onSelectJob} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-12 xl:gap-5">
      {/* KPI cards */}
      <KpiCard
        label="Active Postings"
        value={totalJobs}
        note="Open positions you are recruiting for"
        icon={Briefcase}
      />
      <KpiCard
        label="Total Applicants"
        value={totalApplications}
        note="Across all your postings"
        icon={Users}
      />
      <KpiCard
        label="Shortlisted"
        value={totalShortlisted}
        note="Moved forward by your team"
        icon={CheckCircle2}
        valueClass="text-success"
      />
      <KpiCard
        label="Average Match"
        value={`${overallAvgScore}${overallAvgScore === '—' ? '' : '%'}`}
        note="Mean score of scored applicants"
        icon={TrendingUp}
        valueClass="text-emphasis"
      />

      {/* Formula card */}
      <Card className="p-6 xl:col-span-3">
        <p className="text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">Match formula</p>
        <h2 className="mt-1 text-[18px] font-bold tracking-tight text-foreground">How every score is built</h2>
        <div className="mt-4 space-y-3">
          {FORMULA.map((row) => (
            <div key={row.label}>
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-semibold text-foreground">{row.label}</span>
                <span className="font-bold text-foreground">{row.weight}%</span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full ${row.label === 'Skill' ? 'bg-lime' : row.label === 'Semantic' ? 'bg-primary' : 'bg-ink'}`}
                  style={{ width: `${row.weight * 2}%` }}
                />
              </div>
              <p className="mt-1 text-[12px] text-muted-foreground">{row.note}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 rounded-card bg-muted p-3 text-[12px] leading-relaxed text-muted-foreground">
          Final score = 50% skill + 30% semantic + 20% experience, computed in the database.
        </p>
      </Card>

      {/* Bar chart */}
      <Card className="flex flex-col p-6 sm:col-span-2 xl:col-span-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-bold tracking-tight text-foreground">Average match by job</h2>
            <p className="mt-0.5 text-[13px] text-muted-foreground">Mean final score per posting</p>
          </div>
          <Badge variant="outline">Score %</Badge>
        </div>

        {jobs.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-1 py-10 text-center">
            <TrendingUp className="h-7 w-7 text-muted-foreground" />
            <p className="text-[13px] font-semibold text-foreground">No scores to chart yet</p>
            <p className="text-[12px] text-muted-foreground">Scores appear once candidates are matched.</p>
          </div>
        ) : (
          <>
            <div className="relative mt-6 flex-1">
              {/* dashed gridlines */}
              <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
                {[100, 75, 50, 25, 0].map((tick) => (
                  <div key={tick} className="flex items-center gap-2">
                    <span className="w-7 shrink-0 text-right text-[10px] font-medium text-muted-foreground">
                      {tick}
                    </span>
                    <div className="h-px w-full border-t border-dashed border-border" />
                  </div>
                ))}
              </div>

              <div className="relative flex h-[190px] items-end gap-2 pl-9 sm:gap-3">
                {jobs.map((job) => {
                  const value = matchValue(job);
                  const isBest = job.job_id === bestJobId && value !== null;
                  const height = value === null ? 4 : Math.max(6, (value / Math.max(bestScore, 100)) * 100);
                  return (
                    <div key={job.job_id} className="flex h-full flex-1 flex-col items-center justify-end">
                      <span className="mb-1 text-[11px] font-bold text-muted-foreground">
                        {value !== null ? Math.round(value) : '—'}
                      </span>
                      <div
                        className={`w-full max-w-[46px] rounded-t-lg ${
                          value === null ? 'bg-border' : isBest ? 'bg-emphasis' : 'bg-primary/40'
                        }`}
                        style={{ height: `${height}%` }}
                        title={`${jobTitle(job)} — ${value !== null ? `${Math.round(value)}%` : 'no score'}`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-2 flex gap-2 pl-9 sm:gap-3">
              {jobs.map((job) => (
                <div
                  key={job.job_id}
                  className="min-w-0 flex-1 truncate text-center text-[11px] font-medium text-muted-foreground"
                  title={jobTitle(job)}
                >
                  {jobTitle(job)}
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      {/* Stacked job list, alternating black / lime / white */}
      <div className="flex flex-col gap-3 sm:col-span-2 xl:col-span-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-bold tracking-tight text-foreground">Open roles</h2>
          <span className="text-[12px] font-semibold text-muted-foreground">{jobs.length} total</span>
        </div>

        {jobs.length === 0 ? (
          <Card className="p-6 text-center">
            <Briefcase className="mx-auto h-7 w-7 text-muted-foreground" />
            <p className="mt-2 text-[13px] font-semibold text-foreground">Nothing open right now</p>
            <Button variant="primary" size="sm" onClick={openCreateModal} className="mt-3">
              Post a job
            </Button>
          </Card>
        ) : (
          <div className="flex flex-col gap-3">
            {jobs.map((job, index) => {
              const s = STACK_STYLES[index % 3];
              const status = jobStatus(job);
              const match = matchValue(job);
              return (
                <div key={job.job_id} className={`rounded-panel border p-5 ${s.card}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${s.chip}`}
                    >
                      {status}
                    </span>
                    <span className={`text-[11px] font-semibold ${s.sub}`}>#{job.job_id}</span>
                  </div>

                  <h3 className="mt-3 truncate text-[15px] font-bold">{jobTitle(job)}</h3>
                  <p className={`mt-1 truncate text-[12px] ${s.sub}`}>
                    {job.location || 'Remote'}
                    {job.experience_required_years !== undefined && job.experience_required_years !== null
                      ? ` · ${job.experience_required_years}y min exp`
                      : ''}
                  </p>

                  <div className="mt-3 flex items-center gap-4 text-[12px] font-semibold">
                    <span>{job.total_applications} applicants</span>
                    <span>{job.shortlisted_count} shortlisted</span>
                    <span>{match !== null ? `${Math.round(match)}%` : '—'} avg</span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      onClick={() => onSelectJob(job.job_id, 'ranking')}
                      className={`flex h-9 items-center justify-center gap-1.5 rounded-full border px-3 text-[12px] font-semibold transition-colors ${s.outline}`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Rankings
                    </button>
                    <button
                      onClick={() => onSelectJob(job.job_id, 'applications')}
                      className={`flex h-9 items-center justify-center gap-1.5 rounded-full px-3 text-[12px] font-semibold transition-colors ${s.solid}`}
                    >
                      <Users className="h-3.5 w-3.5" />
                      Applicants
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
