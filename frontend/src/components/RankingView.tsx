// frontend/src/components/RankingView.tsx
import React, { useState } from 'react';
import { Award, Search, HelpCircle } from 'lucide-react';
import { RankedCandidate, JobSummaryStats } from '../types';
import { Card } from './ui/Card';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';

interface RankingViewProps {
  jobs: JobSummaryStats[];
  selectedJobId: number | null;
  setSelectedJobId: (jobId: number) => void;
  rankedCandidates: RankedCandidate[];
  onExplainMatch: (jobId: number, candidateId: number) => void;
}

const ScoreBar: React.FC<{ label: string; value: number; barClass: string }> = ({
  label,
  value,
  barClass,
}) => (
  <div className="min-w-0">
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <span className="truncate text-[12px] font-medium text-muted-foreground">{label}</span>
      <span className="text-[13px] font-bold text-foreground">{value.toFixed(0)}%</span>
    </div>
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
      <div
        className={`h-full rounded-full ${barClass}`}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  </div>
);

export const RankingView: React.FC<RankingViewProps> = ({
  jobs,
  selectedJobId,
  setSelectedJobId,
  rankedCandidates,
  onExplainMatch,
}) => {
  const [searchFilter, setSearchFilter] = useState('');

  const filteredCandidates = rankedCandidates.filter(
    (c) =>
      (c.candidate_name || '').toLowerCase().includes(searchFilter.toLowerCase()) ||
      (c.candidate_email || '').toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="grid w-full grid-cols-1 gap-4 xl:grid-cols-12 xl:gap-5">
      {/* Filters */}
      <Card className="p-4 sm:p-5 xl:col-span-12">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search candidates..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="h-10 w-full rounded-full border border-border bg-card pl-10 pr-4 text-[13px] text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-[12px] font-semibold text-muted-foreground sm:inline">
              Showing {filteredCandidates.length} candidate{filteredCandidates.length === 1 ? '' : 's'}
            </span>
            <select
              className="h-10 w-full rounded-full border border-border bg-card px-4 text-[13px] font-semibold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 sm:w-64"
              value={selectedJobId || ''}
              onChange={(e) => setSelectedJobId(parseInt(e.target.value, 10))}
            >
              {jobs.map((j) => (
                <option key={j.job_id} value={j.job_id}>
                  {j.job_title || j.title || `Job #${j.job_id}`} ({j.total_applications})
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Candidate rows */}
      {filteredCandidates.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-1 p-14 text-center xl:col-span-12">
          <Award className="h-8 w-8 text-muted-foreground" />
          <p className="mt-1 text-[15px] font-bold text-foreground">No scored candidates found</p>
          <p className="text-[13px] text-muted-foreground">
            Submit applications or calculate match scores in the database.
          </p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3 xl:col-span-12">
          {filteredCandidates.map((c, index) => {
            const rank = index + 1;
            const finalScore = Number(c.final_score || 0);
            const skillScore = Number(c.skill_score || 0);
            const expScore = Number(c.experience_score || 0);
            const semanticScore = Number(c.semantic_score || 0);

            return (
              <Card key={c.candidate_id} className="p-5">
                <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:gap-6">
                  {/* Rank + identity */}
                  <div className="flex min-w-0 items-center gap-3 xl:w-[300px] xl:flex-shrink-0">
                    <div
                      className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full text-[14px] font-extrabold ${
                        rank === 1 ? 'bg-lime text-lime-foreground' : 'bg-muted text-foreground'
                      }`}
                    >
                      #{rank}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate text-[15px] font-bold text-foreground">{c.candidate_name}</h3>
                        {rank === 1 && <Badge variant="outline">Top match</Badge>}
                      </div>
                      <p className="truncate text-[12px] text-muted-foreground">
                        {c.candidate_email || c.email}
                      </p>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                        <span>ID #{c.candidate_id}</span>
                        {c.years_experience !== undefined && <span>· {c.years_experience} yrs exp</span>}
                      </div>
                    </div>
                  </div>

                  {/* Score bars */}
                  <div className="grid min-w-0 flex-1 grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-5">
                    <ScoreBar label="Skill · 50%" value={skillScore} barClass="bg-emphasis" />
                    <ScoreBar label="Semantic · 30%" value={semanticScore} barClass="bg-primary" />
                    <ScoreBar label="Experience · 20%" value={expScore} barClass="bg-ink" />
                  </div>

                  {/* Final score + action */}
                  <div className="flex items-center justify-between gap-5 xl:flex-shrink-0 xl:justify-end">
                    <div className="text-right">
                      <div className="text-[28px] font-extrabold leading-none tracking-tight text-foreground">
                        {finalScore.toFixed(1)}%
                      </div>
                      <div className="mt-1 text-[11px] font-semibold text-muted-foreground">Final score</div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => selectedJobId && onExplainMatch(selectedJobId, c.candidate_id)}
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      <span>Explain</span>
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
