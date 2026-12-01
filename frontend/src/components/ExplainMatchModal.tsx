// frontend/src/components/ExplainMatchModal.tsx
import React, { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  XCircle,
  Briefcase,
  Database,
  Loader2,
  Sparkles,
  Calculator
} from 'lucide-react';
import { ExplainableMatch } from '../types';
import { api } from '../services/api';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';

interface ExplainMatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobId: number | null;
  candidateId: number | null;
}

export const ExplainMatchModal: React.FC<ExplainMatchModalProps> = ({
  isOpen,
  onClose,
  jobId,
  candidateId,
}) => {
  const [data, setData] = useState<ExplainableMatch | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && jobId && candidateId) {
      setLoading(true);
      api
        .getExplainableMatch(jobId, candidateId)
        .then((res) => setData(res))
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [isOpen, jobId, candidateId]);

  if (!isOpen) return null;

  const skillScore = Number(data?.scores?.skill_score || 0);
  const expScore = Number(data?.scores?.experience_score || 0);
  const finalScore = Number(data?.scores?.final_score || 0);
  const semanticScore = Number(data?.scores?.semantic_score || 0);

  const skillContribution = (skillScore * 0.5).toFixed(1);
  const semanticContribution = (semanticScore * 0.3).toFixed(1);
  const expContribution = (expScore * 0.2).toFixed(1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#101828]/40 p-4">
      <div className="flex max-h-[90vh] w-full max-w-modal flex-col overflow-hidden rounded-panel border border-border bg-card">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-[18px] font-bold tracking-tight text-foreground">
              <Calculator className="h-4 w-4 text-muted-foreground" />
              <span>Match breakdown</span>
            </h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              Deterministic score for{' '}
              <span className="font-semibold text-foreground">
                {data?.scores?.candidate_name || `#${candidateId}`}
              </span>
            </p>
          </div>
          <Button variant="outline" size="icon" onClick={onClose} className="flex-shrink-0" aria-label="Close">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-muted-foreground" />
              <span className="text-[13px] font-semibold text-foreground">Computing score breakdown...</span>
            </div>
          ) : (
            <>
              {/* Formula + overall */}
              <div className="rounded-panel bg-muted p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Locked weighting formula
                    </span>
                    <div className="mt-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[12px] font-semibold text-foreground">
                      (Skill × 0.50) + (Semantic × 0.30) + (Experience × 0.20)
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] font-semibold text-muted-foreground">Overall match</div>
                    <div className="text-[32px] font-extrabold leading-none tracking-tight text-foreground">
                      {finalScore.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Three metrics */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-panel border border-border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-[13px] font-semibold text-foreground">
                      <Database className="h-3.5 w-3.5 text-emphasis" />
                      <span>Skill</span>
                    </span>
                    <span className="text-[14px] font-extrabold text-emphasis">{skillScore.toFixed(0)}%</span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-emphasis" style={{ width: `${Math.min(100, Math.max(0, skillScore))}%` }} />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Weight 50%</span>
                    <span className="font-semibold text-foreground">+{skillContribution} pts</span>
                  </div>
                </div>

                <div className="rounded-panel border border-border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-[13px] font-semibold text-foreground">
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                      <span>Semantic</span>
                    </span>
                    <span className="text-[14px] font-extrabold text-primary">{semanticScore.toFixed(0)}%</span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, Math.max(0, semanticScore))}%` }} />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Weight 30%</span>
                    <span className="font-semibold text-foreground">+{semanticContribution} pts</span>
                  </div>
                </div>

                <div className="rounded-panel border border-border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-[13px] font-semibold text-foreground">
                      <Briefcase className="h-3.5 w-3.5 text-foreground" />
                      <span>Experience</span>
                    </span>
                    <span className="text-[14px] font-extrabold text-foreground">{expScore.toFixed(0)}%</span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-ink" style={{ width: `${Math.min(100, Math.max(0, expScore))}%` }} />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Weight 20%</span>
                    <span className="font-semibold text-foreground">+{expContribution} pts</span>
                  </div>
                </div>
              </div>

              {/* Matched skills */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[13px] font-bold text-foreground">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  <span>Matched skills</span>
                  <span className="text-[11px] font-semibold text-muted-foreground">
                    ({data?.matched_skills?.length || 0})
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {data?.matched_skills && data.matched_skills.length > 0 ? (
                    data.matched_skills.map((s, idx) => (
                      <Badge key={idx} variant="matched">
                        <span>{s.skill_name}</span>
                        {s.proficiency && (
                          <span className="text-[10px] font-medium opacity-70">({s.proficiency})</span>
                        )}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-[12px] italic text-muted-foreground">No matching skills found.</span>
                  )}
                </div>
              </div>

              {/* Missing skills */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[13px] font-bold text-foreground">
                  <XCircle className="h-4 w-4 text-danger" />
                  <span>Missing required skills</span>
                  <span className="text-[11px] font-semibold text-muted-foreground">
                    ({data?.missing_skills?.length || 0})
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {data?.missing_skills && data.missing_skills.length > 0 ? (
                    data.missing_skills.map((s, idx) => (
                      <Badge key={idx} variant="missing">
                        <span>{s.skill_name}</span>
                        {s.is_required && (
                          <span className="text-[10px] font-bold uppercase text-warning">Required</span>
                        )}
                      </Badge>
                    ))
                  ) : (
                    <Badge variant="success">All required job skills are satisfied</Badge>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-border px-6 py-4">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close breakdown
          </Button>
        </div>
      </div>
    </div>
  );
};
