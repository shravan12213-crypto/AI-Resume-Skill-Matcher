// frontend/src/components/CreateJobModal.tsx
import React, { useState } from 'react';
import { X, Plus, Trash2, AlertCircle, Briefcase } from 'lucide-react';
import { api } from '../services/api';
import { Button } from './ui/Button';

interface CreateJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  recruiterId: number;
  onJobCreated: () => void;
}

const AVAILABLE_SKILLS = [
  { skill_id: 1, skill_name: 'Python', category: 'Programming Language' },
  { skill_id: 2, skill_name: 'SQL', category: 'Database' },
  { skill_id: 3, skill_name: 'React', category: 'Frontend Framework' },
  { skill_id: 4, skill_name: 'Node.js', category: 'Backend Framework' },
  { skill_id: 5, skill_name: 'Docker', category: 'DevOps' },
  { skill_id: 6, skill_name: 'Java', category: 'Programming Language' },
  { skill_id: 7, skill_name: 'C++', category: 'Programming Language' },
  { skill_id: 8, skill_name: 'PostgreSQL', category: 'Database' },
  { skill_id: 9, skill_name: 'JavaScript', category: 'Programming Language' },
  { skill_id: 10, skill_name: 'Git', category: 'Tools' },
];

export const CreateJobModal: React.FC<CreateJobModalProps> = ({
  isOpen,
  onClose,
  recruiterId,
  onJobCreated,
}) => {
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [experienceRequired, setExperienceRequired] = useState(3.0);
  const [description, setDescription] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<
    { skill_id: number; is_required: boolean; minimum_experience: number }[]
  >([
    { skill_id: 1, is_required: true, minimum_experience: 3.0 },
    { skill_id: 2, is_required: true, minimum_experience: 2.0 },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAddSkill = (skillId: number) => {
    if (selectedSkills.some((s) => s.skill_id === skillId)) return;
    setSelectedSkills([...selectedSkills, { skill_id: skillId, is_required: true, minimum_experience: 2.0 }]);
  };

  const handleRemoveSkill = (skillId: number) => {
    setSelectedSkills(selectedSkills.filter((s) => s.skill_id !== skillId));
  };

  const handleToggleRequired = (skillId: number) => {
    setSelectedSkills(
      selectedSkills.map((s) =>
        s.skill_id === skillId ? { ...s, is_required: !s.is_required } : s
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Job title is required');
      return;
    }
    if (selectedSkills.length === 0) {
      setError('At least one skill requirement is required');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await api.createJob({
        recruiter_id: recruiterId,
        title,
        location,
        experience_required: Number(experienceRequired),
        description,
        skills: selectedSkills,
      });
      onJobCreated();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create job posting');
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'h-10 w-full rounded-full border border-border bg-card px-4 text-[13px] text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';
  const labelClass = 'text-[12px] font-semibold text-muted-foreground';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#101828]/40 p-4">
      <div className="flex max-h-[90vh] w-full max-w-modal flex-col overflow-hidden rounded-panel border border-border bg-card">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-[18px] font-bold tracking-tight text-foreground">
              <Briefcase className="h-4 w-4 text-muted-foreground" />
              <span>Create new position</span>
            </h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">
              Saved atomically to jobs and job_skills in one transaction.
            </p>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={onClose}
            className="flex-shrink-0"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {error && (
              <div className="flex items-center gap-2 rounded-card border border-danger/20 bg-danger-soft px-4 py-3 text-[13px] font-semibold text-danger">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className={labelClass}>Position title *</label>
              <input
                type="text"
                required
                placeholder="e.g. Senior Backend Engineer (PostgreSQL)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className={labelClass}>Location</label>
                <input
                  type="text"
                  placeholder="Remote / San Francisco, CA"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className={labelClass}>Minimum experience (years)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={experienceRequired}
                  onChange={(e) => setExperienceRequired(parseFloat(e.target.value))}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className={labelClass}>Job description & responsibilities</label>
              <textarea
                rows={3}
                placeholder="Describe core responsibilities, tech stack and requirements..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-card border border-border bg-card p-3 text-[13px] text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className={labelClass}>Required & preferred skills (job_skills)</label>
                <span className="text-[11px] font-semibold text-muted-foreground">
                  {selectedSkills.length} configured
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 rounded-card border border-border bg-muted p-3">
                <span className="mr-1 text-[11px] font-semibold text-muted-foreground">Quick add:</span>
                {AVAILABLE_SKILLS.map((sk) => {
                  const isSelected = selectedSkills.some((s) => s.skill_id === sk.skill_id);
                  return (
                    <button
                      key={sk.skill_id}
                      type="button"
                      disabled={isSelected}
                      onClick={() => handleAddSkill(sk.skill_id)}
                      className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                        isSelected
                          ? 'cursor-not-allowed border-transparent bg-card text-muted-foreground/50'
                          : 'border-border bg-card text-foreground hover:border-ink'
                      }`}
                    >
                      <Plus className="h-3 w-3" />
                      <span>{sk.skill_name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2">
                {selectedSkills.map((sk) => {
                  const skillInfo = AVAILABLE_SKILLS.find((s) => s.skill_id === sk.skill_id);
                  return (
                    <div
                      key={sk.skill_id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-border p-3"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-bold text-foreground">
                          {skillInfo?.skill_name || `Skill #${sk.skill_id}`}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleRequired(sk.skill_id)}
                          className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide transition-colors ${
                            sk.is_required
                              ? 'bg-success-soft text-success'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {sk.is_required ? 'Required' : 'Preferred'}
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="text-[11px] font-semibold text-muted-foreground">Min exp</label>
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          value={sk.minimum_experience}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setSelectedSkills(
                              selectedSkills.map((s) =>
                                s.skill_id === sk.skill_id ? { ...s, minimum_experience: val } : s
                              )
                            );
                          }}
                          className="h-8 w-16 rounded-full border border-border bg-card px-2 text-center text-[12px] font-semibold text-foreground focus:border-primary focus:outline-none"
                        />
                        <span className="text-[11px] text-muted-foreground">yrs</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveSkill(sk.skill_id)}
                          className="h-8 w-8 text-muted-foreground hover:text-danger"
                          aria-label={`Remove ${skillInfo?.skill_name || 'skill'}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 border-t border-border px-6 py-4">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={loading}>
              {loading ? 'Creating posting...' : 'Publish Job Posting'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
