// frontend/src/components/StatusHistoryModal.tsx
import React, { useEffect, useState } from 'react';
import { X, History, ArrowRight, Clock, Loader2, ShieldCheck } from 'lucide-react';
import { StatusHistory } from '../types';
import { api } from '../services/api';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

interface StatusHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  applicationId: number | null;
}

export const StatusHistoryModal: React.FC<StatusHistoryModalProps> = ({
  isOpen,
  onClose,
  applicationId,
}) => {
  const [history, setHistory] = useState<StatusHistory[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && applicationId) {
      setLoading(true);
      api
        .getApplicationHistory(applicationId)
        .then((res) => setHistory(res))
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [isOpen, applicationId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#101828]/40 p-4">
      <div className="flex max-h-[90vh] w-full max-w-modal flex-col overflow-hidden rounded-panel border border-border bg-card">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-[18px] font-bold tracking-tight text-foreground">
              <History className="h-4 w-4 text-muted-foreground" />
              <span>Status history</span>
            </h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              Recorded by the application status trigger.
            </p>
          </div>
          <Button variant="outline" size="icon" onClick={onClose} className="flex-shrink-0" aria-label="Close">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              <span className="text-[13px] font-semibold text-foreground">Reading audit records...</span>
            </div>
          ) : history.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-1 py-10 text-center">
              <ShieldCheck className="h-8 w-8 text-muted-foreground" />
              <p className="mt-1 text-[14px] font-bold text-foreground">No status changes recorded</p>
              <p className="max-w-sm text-[12px] text-muted-foreground">
                Changing an applicant's status automatically records an immutable row.
              </p>
            </div>
          ) : (
            <div className="relative ml-2 space-y-4 border-l border-border pl-5">
              {history.map((h) => (
                <div key={h.history_id} className="relative">
                  <div className="absolute -left-[25px] top-4 h-2.5 w-2.5 rounded-full bg-ink ring-4 ring-card" />
                  <div className="rounded-panel border border-border p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary" className="capitalize">
                        {h.old_status || 'Initial'}
                      </Badge>
                      <ArrowRight className="h-3 w-3 text-muted-foreground" />
                      <Badge variant="default" className="capitalize">
                        {h.new_status}
                      </Badge>
                    </div>
                    <div className="mt-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>{new Date(h.changed_at).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-border px-6 py-4">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close history
          </Button>
        </div>
      </div>
    </div>
  );
};
