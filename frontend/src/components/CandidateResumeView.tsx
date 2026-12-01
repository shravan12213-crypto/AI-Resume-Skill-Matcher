// frontend/src/components/CandidateResumeView.tsx
import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  FileText,
  CheckCircle2,
  GraduationCap,
  Briefcase,
  FolderGit2,
  Award,
  Loader2,
  Plus,
  Edit2,
  Trash2
} from 'lucide-react';
import { api } from '../services/api';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { Card } from './ui/Card';

export const CandidateResumeView: React.FC = () => {
  const [candidateId, setCandidateId] = useState<number>(1);
  const [profile, setProfile] = useState<any>(null);
  const [resumes, setResumes] = useState<any[]>([]);
  const [selectedResume, setSelectedResume] = useState<any>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractedResult, setExtractedResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [newResumeText, setNewResumeText] = useState('');
  const [newResumeFileName, setNewResumeFileName] = useState('');
  const [newResumeFileUrl, setNewResumeFileUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editForm, setEditForm] = useState({ phone: '', location: '', summary: '' });
  const [error, setError] = useState<string | null>(null);
  const [candidateIdInput, setCandidateIdInput] = useState('1');

  const loadCandidateData = async (cid: number) => {
    setLoading(true);
    setError(null);
    try {
      const p = await api.getCandidateProfile(cid);
      setProfile(p);
      setEditForm({ phone: p?.phone || '', location: p?.location || '', summary: p?.summary || '' });
      const r = await api.getCandidateResumes(cid);
      setResumes(r);
      if (r.length > 0) {
        setSelectedResume(r[0]);
      } else {
        setSelectedResume(null);
      }
      setExtractedResult(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load candidate profile');
      setProfile(null);
      setResumes([]);
      setSelectedResume(null);
      setExtractedResult(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCandidateData(candidateId);
  }, [candidateId]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const p = await api.updateCandidateProfile(candidateId, editForm);
      setProfile(p);
      setIsEditingProfile(false);
    } catch (err: any) {
      alert(err.message || 'Failed to update profile');
    }
  };

  const handleDeleteResume = async (resumeId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this resume?')) return;
    try {
      await api.deleteResume(candidateId, resumeId);
      if (selectedResume?.resume_id === resumeId) setSelectedResume(null);
      await loadCandidateData(candidateId);
    } catch (err: any) {
      alert(err.message || 'Failed to delete resume');
    }
  };

  const handleExtract = async () => {
    if (!selectedResume) return;
    setExtracting(true);
    try {
      const res = await api.extractResumeData(candidateId, selectedResume.resume_id);
      setExtractedResult(res);
      // Reload profile to refresh skills
      const p = await api.getCandidateProfile(candidateId);
      setProfile(p);
    } catch (err: any) {
      alert(err.message || 'Extraction failed');
    } finally {
      setExtracting(false);
    }
  };

  const handleCreateResume = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResumeFileName.trim() || !newResumeFileUrl.trim()) {
      alert('File name and File URL are required');
      return;
    }
    setUploading(true);
    try {
      await api.createResume(candidateId, {
        file_name: newResumeFileName,
        file_url: newResumeFileUrl,
        raw_text: newResumeText.trim() || undefined,
      });
      setNewResumeFileName('');
      setNewResumeFileUrl('');
      setNewResumeText('');
      await loadCandidateData(candidateId);
    } catch (err: any) {
      alert(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const inputClass =
    'h-10 w-full rounded-full border border-border bg-card px-4 text-[13px] text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20';

  const extractedBlocks = extractedResult
    ? [
        {
          key: 'education',
          title: 'Education',
          icon: GraduationCap,
          empty: 'No education extracted.',
          items: Array.isArray(extractedResult.education) ? extractedResult.education : [],
          render: (edu: any, idx: number) => (
            <div key={idx} className="rounded-card border border-border bg-muted/60 p-3">
              <div className="text-[13px] font-semibold text-foreground">
                {edu.degree} in {edu.field}
              </div>
              <div className="text-[12px] text-muted-foreground">
                {edu.institution} ({edu.start_year || ''} - {edu.end_year || ''})
              </div>
            </div>
          ),
        },
        {
          key: 'experience',
          title: 'Work Experience',
          icon: Briefcase,
          empty: 'No work experience extracted.',
          items: Array.isArray(extractedResult.experience) ? extractedResult.experience : [],
          render: (exp: any, idx: number) => (
            <div key={idx} className="rounded-card border border-border bg-muted/60 p-3">
              <div className="text-[13px] font-semibold text-foreground">
                {exp.role} @ {exp.company}
              </div>
              <div className="text-[12px] text-muted-foreground">{exp.years || 0} years</div>
            </div>
          ),
        },
        {
          key: 'projects',
          title: 'Projects',
          icon: FolderGit2,
          empty: 'No projects extracted.',
          items: Array.isArray(extractedResult.projects) ? extractedResult.projects : [],
          render: (proj: any, idx: number) => (
            <div key={idx} className="rounded-card border border-border bg-muted/60 p-3">
              <div className="text-[13px] font-semibold text-foreground">{proj.name}</div>
              <div className="text-[12px] text-muted-foreground">{proj.description}</div>
            </div>
          ),
        },
        {
          key: 'certifications',
          title: 'Certifications',
          icon: Award,
          empty: 'No certifications extracted.',
          items: Array.isArray(extractedResult.certifications) ? extractedResult.certifications : [],
          render: (cert: any, idx: number) => (
            <div key={idx} className="rounded-card border border-border bg-muted/60 p-3">
              <div className="text-[13px] font-semibold text-foreground">{cert.name}</div>
            </div>
          ),
        },
      ]
    : [];

  return (
    <div className="flex w-full flex-col gap-4 xl:gap-5">
      {/* Compact header card */}
      <Card className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-[18px] font-bold tracking-tight text-foreground">Resume extraction</h2>
            <p className="mt-0.5 text-[13px] text-muted-foreground">
              Load a candidate, pick a resume and parse it into structured entities.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const id = parseInt(candidateIdInput, 10);
              if (!isNaN(id)) setCandidateId(id);
            }}
            className="flex flex-shrink-0 items-center gap-2"
          >
            <label htmlFor="candidate-id" className="text-[12px] font-semibold text-muted-foreground">
              Candidate ID
            </label>
            <input
              id="candidate-id"
              type="number"
              min="1"
              value={candidateIdInput}
              onChange={(e) => setCandidateIdInput(e.target.value)}
              className="h-10 w-20 rounded-full border border-border bg-card px-3 text-center text-[13px] font-semibold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <Button type="submit" variant="primary" size="sm">
              Load
            </Button>
          </form>
        </div>
      </Card>

      {error && (
        <div className="rounded-panel border border-danger/20 bg-danger-soft px-5 py-4 text-[13px] font-semibold text-danger">
          {error}
        </div>
      )}

      {loading ? (
        <Card className="flex flex-col items-center justify-center gap-2 p-16 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-muted-foreground" />
          <p className="text-[13px] font-semibold text-foreground">Loading candidate records...</p>
        </Card>
      ) : (
        <div className="grid w-full grid-cols-1 gap-4 xl:grid-cols-12 xl:gap-5">
          {/* Left column */}
          <div className="flex flex-col gap-4 xl:col-span-3">
            {/* Profile */}
            <Card className="p-5">
              <div className="flex items-start justify-between gap-2">
                <Badge variant="outline">Candidate profile</Badge>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-muted-foreground">
                    ID #{profile?.candidate_id || candidateId}
                  </span>
                  <button
                    onClick={() => setIsEditingProfile(!isEditingProfile)}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    aria-label="Edit candidate profile"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <h3 className="mt-3 text-[16px] font-bold text-foreground">
                {profile?.name || `Candidate #${candidateId}`}
              </h3>
              {!isEditingProfile && (
                <p className="mt-1 break-words text-[12px] text-muted-foreground">
                  {profile?.email || 'email@example.com'} · {profile?.phone || 'No phone'} ·{' '}
                  {profile?.location || 'Location not set'}
                </p>
              )}

              <div className="mt-4 text-[13px] text-muted-foreground">
                {isEditingProfile ? (
                  <form onSubmit={handleUpdateProfile} className="space-y-3">
                    <input
                      type="text"
                      placeholder="Phone"
                      value={editForm.phone}
                      onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      className={inputClass}
                    />
                    <input
                      type="text"
                      placeholder="Location"
                      value={editForm.location}
                      onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                      className={inputClass}
                    />
                    <textarea
                      placeholder="Summary"
                      value={editForm.summary}
                      onChange={(e) => setEditForm({ ...editForm, summary: e.target.value })}
                      className="h-24 w-full rounded-card border border-border bg-card p-3 text-[13px] text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                    <Button type="submit" variant="primary" size="sm" className="w-full">
                      Save Profile
                    </Button>
                  </form>
                ) : (
                  profile?.summary && (
                    <p className="rounded-card bg-muted p-3 text-[12px] italic leading-relaxed text-muted-foreground">
                      "{profile.summary}"
                    </p>
                  )
                )}
              </div>
            </Card>

            {/* Resume list */}
            <Card className="p-5">
              <h3 className="text-[14px] font-bold text-foreground">Uploaded resumes ({resumes.length})</h3>
              <div className="mt-3 space-y-2">
                {resumes.length === 0 ? (
                  <p className="text-[12px] text-muted-foreground">No resumes on file.</p>
                ) : (
                  resumes.map((r) => {
                    const isSelected = selectedResume?.resume_id === r.resume_id;
                    return (
                      <div
                        key={r.resume_id}
                        onClick={() => setSelectedResume(r)}
                        className={`group cursor-pointer rounded-card border p-3 transition-colors ${
                          isSelected
                            ? 'border-ink bg-ink text-white'
                            : 'border-border bg-card text-foreground hover:bg-muted'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-[13px] font-semibold">{r.file_name}</span>
                          <div className="flex flex-shrink-0 items-center gap-1.5">
                            <span
                              className={`text-[11px] font-semibold ${
                                isSelected ? 'text-white/60' : 'text-muted-foreground'
                              }`}
                            >
                              #{r.resume_id}
                            </span>
                            <button
                              onClick={(e) => handleDeleteResume(r.resume_id, e)}
                              className={`opacity-0 transition-opacity group-hover:opacity-100 ${
                                isSelected ? 'text-white/70 hover:text-white' : 'text-muted-foreground hover:text-danger'
                              }`}
                              title="Delete Resume"
                              aria-label="Delete resume"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <div
                          className={`mt-1 flex items-center justify-between text-[11px] ${
                            isSelected ? 'text-white/60' : 'text-muted-foreground'
                          }`}
                        >
                          <span>{new Date(r.uploaded_at).toLocaleDateString()}</span>
                          {r.raw_text && <span>Raw text</span>}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </Card>

            {/* Add resume */}
            <Card className="p-5">
              <h3 className="flex items-center gap-1.5 text-[14px] font-bold text-foreground">
                <Plus className="h-4 w-4" />
                <span>Add external resume</span>
              </h3>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                Provide a link to the resume and its text content.
              </p>

              <form onSubmit={handleCreateResume} className="mt-3 space-y-2.5">
                <input
                  type="text"
                  required
                  placeholder="File name (e.g. resume_2026.pdf)"
                  value={newResumeFileName}
                  onChange={(e) => setNewResumeFileName(e.target.value)}
                  className={inputClass}
                />
                <input
                  type="url"
                  required
                  placeholder="File URL (https://...)"
                  value={newResumeFileUrl}
                  onChange={(e) => setNewResumeFileUrl(e.target.value)}
                  className={inputClass}
                />
                <textarea
                  rows={4}
                  placeholder="Paste raw resume text here for AI extraction..."
                  value={newResumeText}
                  onChange={(e) => setNewResumeText(e.target.value)}
                  className="w-full rounded-card border border-border bg-card p-3 text-[13px] text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <Button type="submit" variant="dark" size="sm" disabled={uploading} className="w-full">
                  {uploading ? 'Saving...' : 'Save External Resume'}
                </Button>
              </form>
            </Card>
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-4 xl:col-span-9">
            <Card className="flex h-full flex-col p-5 sm:p-6">
              <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h3 className="flex items-center gap-2 truncate text-[16px] font-bold text-foreground">
                    <FileText className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                    <span className="truncate">
                      {selectedResume ? selectedResume.file_name : 'No resume selected'}
                    </span>
                  </h3>
                  <p className="mt-0.5 text-[12px] text-muted-foreground">
                    {selectedResume
                      ? `Uploaded ${new Date(selectedResume.uploaded_at).toLocaleString()}`
                      : 'Select a resume from the left panel'}
                  </p>
                </div>

                {selectedResume && (
                  <Button
                    onClick={handleExtract}
                    disabled={extracting}
                    variant="primary"
                    size="sm"
                    className="flex-shrink-0"
                  >
                    {extracting ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Extracting...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Run AI Extraction</span>
                      </>
                    )}
                  </Button>
                )}
              </div>

              <div className="mt-5 flex-1 space-y-5">
                {/* Raw text */}
                {selectedResume?.raw_text && (
                  <div className="space-y-2">
                    <span className="text-[12px] font-semibold text-muted-foreground">Raw resume text</span>
                    <div className="max-h-56 overflow-y-auto whitespace-pre-wrap rounded-card border border-border bg-muted p-4 font-mono text-[12px] leading-relaxed text-foreground">
                      {selectedResume.raw_text}
                    </div>
                  </div>
                )}

                {/* Extracted result */}
                {extractedResult ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="flex items-center gap-2 text-[14px] font-bold text-foreground">
                        <CheckCircle2 className="h-4 w-4 text-success" />
                        <span>Extracted entities</span>
                      </h4>
                      <Badge variant="success">Saved in resume_extracted_data</Badge>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 3xl:grid-cols-3">
                      {extractedBlocks.map((block) => {
                        const Icon = block.icon;
                        return (
                          <div key={block.key} className="rounded-panel border border-border p-4">
                            <div className="flex items-center gap-1.5 text-[13px] font-bold text-foreground">
                              <Icon className="h-4 w-4 text-muted-foreground" />
                              <span>{block.title}</span>
                            </div>
                            <div className="mt-2.5 space-y-1.5">
                              {block.items.length > 0 ? (
                                block.items.map((item: any, idx: number) => block.render(item, idx))
                              ) : (
                                <span className="text-[12px] text-muted-foreground">{block.empty}</span>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      {/* Skills */}
                      <div className="rounded-panel border border-border p-4">
                        <div className="flex items-center gap-1.5 text-[13px] font-bold text-foreground">
                          <Sparkles className="h-4 w-4 text-muted-foreground" />
                          <span>Skills (candidate_skills)</span>
                        </div>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {Array.isArray(extractedResult.skills) && extractedResult.skills.length > 0 ? (
                            extractedResult.skills.map((sk: string, idx: number) => (
                              <Badge key={idx} variant="matched">
                                <span>✓</span>
                                <span>{sk}</span>
                              </Badge>
                            ))
                          ) : (
                            <span className="text-[12px] text-muted-foreground">No skills parsed.</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-1 rounded-panel border border-dashed border-border p-10 text-center">
                    <Sparkles className="h-7 w-7 text-muted-foreground" />
                    <p className="mt-1 text-[13px] font-semibold text-foreground">Nothing extracted yet</p>
                    <p className="max-w-md text-[12px] text-muted-foreground">
                      Click "Run AI Extraction" to parse this resume and view normalized entities.
                    </p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};
