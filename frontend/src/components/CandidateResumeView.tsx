// frontend/src/components/CandidateResumeView.tsx
import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  FileText,
  Upload,
  CheckCircle2,
  GraduationCap,
  Briefcase,
  FolderGit2,
  Award,
  Loader2,
  Plus,
  Edit2,
  Trash2,
  AlertCircle,
  MapPin,
  Calendar,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { Resume, ResumeExtractedData } from '../types';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function parseDateParts(value?: string): { year: number; month: number | null; isPresent: boolean } | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.toLowerCase() === 'present') {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1, isPresent: true };
  }
  const ymMatch = /^(\d{4})-(\d{1,2})$/.exec(trimmed);
  if (ymMatch) {
    const year = parseInt(ymMatch[1], 10);
    const month = parseInt(ymMatch[2], 10);
    if (month >= 1 && month <= 12) {
      return { year, month, isPresent: false };
    }
  }
  const yMatch = /^(\d{4})$/.exec(trimmed);
  if (yMatch) {
    return { year: parseInt(yMatch[1], 10), month: null, isPresent: false };
  }
  return null;
}

function formatDateToken(value?: string): string {
  if (!value) return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.toLowerCase() === 'present') return 'Present';
  const parts = parseDateParts(trimmed);
  if (parts && parts.month !== null) {
    return `${MONTH_NAMES[parts.month - 1]} ${parts.year}`;
  }
  return trimmed;
}

function formatDateRange(start?: string, end?: string): string {
  const s = formatDateToken(start);
  const e = formatDateToken(end);
  if (s && e) return `${s} - ${e}`;
  return s || e || '';
}

function calculateDurationFromDates(start?: string, end?: string): string {
  const s = parseDateParts(start);
  const e = parseDateParts(end);
  if (!s || !e) return '';

  if (s.month !== null && e.month !== null) {
    const totalMonths = (e.year - s.year) * 12 + (e.month - s.month) + 1;
    if (totalMonths <= 0) return '';
    const yrs = Math.floor(totalMonths / 12);
    const mos = totalMonths % 12;
    const parts: string[] = [];
    if (yrs > 0) parts.push(`${yrs} ${yrs === 1 ? 'yr' : 'yrs'}`);
    if (mos > 0) parts.push(`${mos} ${mos === 1 ? 'mo' : 'mos'}`);
    return parts.join(' ');
  }

  const diffYears = e.year - s.year;
  if (diffYears < 0) return '';
  if (diffYears === 0) return '< 1 yr';
  return `${diffYears} ${diffYears === 1 ? 'yr' : 'yrs'}`;
}

export const CandidateResumeView: React.FC = () => {
  const [candidateId, setCandidateId] = useState<number>(1);
  const [candidatesList, setCandidatesList] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResume, setSelectedResume] = useState<Resume | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractedResult, setExtractedResult] = useState<(ResumeExtractedData & { model?: string }) | null>(null);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [uploadTarget, setUploadTarget] = useState<'new' | 'current'>('new');
  const [inputMode, setInputMode] = useState<'file' | 'paste'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [newResumeText, setNewResumeText] = useState('');
  const [newResumeFileName, setNewResumeFileName] = useState('');
  const [newResumeFileUrl, setNewResumeFileUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editForm, setEditForm] = useState({ phone: '', location: '', summary: '' });
  const [error, setError] = useState<string | null>(null);
  const [candidateIdInput, setCandidateIdInput] = useState('1');

  // UI-only state
  const [isAddPanelOpen, setIsAddPanelOpen] = useState(false);
  const [activeMainTab, setActiveMainTab] = useState<'extracted' | 'raw'>('extracted');

  const refreshCandidatesList = async () => {
    try {
      const list = await api.getCandidates();
      setCandidatesList(list);
    } catch {
      // Ignore silent list fetch failure
    }
  };

  useEffect(() => {
    refreshCandidatesList();
  }, []);

  const selectResume = (resume: Resume | null) => {
    setSelectedResume(resume);
    setExtractedResult(resume?.extracted_data || null);
    setExtractError(null);
  };

  const loadCandidateData = async (cid: number, preferredResumeId?: number) => {
    setLoading(true);
    setError(null);
    setExtractError(null);
    try {
      const p = await api.getCandidateProfile(cid);
      setProfile(p);
      setEditForm({ phone: p?.phone || '', location: p?.location || '', summary: p?.summary || '' });
      const r: Resume[] = await api.getCandidateResumes(cid);
      setResumes(r);
      if (r.length > 0) {
        const target =
          preferredResumeId !== undefined
            ? r.find((item) => item.resume_id === preferredResumeId) || r[0]
            : r[0];
        selectResume(target);
        setIsAddPanelOpen(false);
      } else {
        selectResume(null);
        setIsAddPanelOpen(true);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load candidate profile');
      setProfile(null);
      setResumes([]);
      selectResume(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCandidateIdInput(String(candidateId));
    loadCandidateData(candidateId);
  }, [candidateId]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const p = await api.updateCandidateProfile(candidateId, editForm);
      setProfile(p);
      setIsEditingProfile(false);
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    }
  };

  const handleDeleteResume = async (resumeId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this resume?')) return;
    try {
      await api.deleteResume(candidateId, resumeId);
      await loadCandidateData(candidateId);
    } catch (err: any) {
      setError(err.message || 'Failed to delete resume');
    }
  };

  const handleExtract = async () => {
    if (!selectedResume) return;
    setExtracting(true);
    setExtractError(null);
    try {
      const res = await api.extractResumeData(candidateId, selectedResume.resume_id);
      setExtractedResult(res);
      setResumes((prev) =>
        prev.map((item) =>
          item.resume_id === selectedResume.resume_id
            ? { ...item, extracted_data: res }
            : item
        )
      );
      setSelectedResume((prev) => (prev ? { ...prev, extracted_data: res } : prev));
      const p = await api.getCandidateProfile(candidateId);
      setProfile(p);
    } catch (err: any) {
      setExtractError(err.message || 'AI extraction failed. Existing saved data was not modified.');
    } finally {
      setExtracting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0] || null;
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith('.pdf') && !lowerName.endsWith('.docx')) {
      setUploadError('Only PDF and DOCX files are allowed.');
      setSelectedFile(null);
      e.target.value = '';
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError('File size exceeds the 5 MB limit.');
      setSelectedFile(null);
      e.target.value = '';
      return;
    }
    setSelectedFile(file);
  };

  const handleUploadFile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    if (!selectedFile) {
      setUploadError('Please select a PDF or DOCX file.');
      return;
    }
    setUploading(true);
    try {
      let targetCandidateId = candidateId;
      let targetResumeId: number | undefined;

      if (uploadTarget === 'new') {
        const res = await api.uploadNewCandidateResume(selectedFile);
        targetCandidateId = res.candidate.candidate_id;
        targetResumeId = res.resume.resume_id;
        await refreshCandidatesList();
      } else {
        const created = await api.uploadResumeFile(candidateId, selectedFile);
        targetResumeId = created?.resume_id;
      }

      setSelectedFile(null);
      const fileInput = document.getElementById('resume-file-input') as HTMLInputElement | null;
      if (fileInput) fileInput.value = '';

      if (targetCandidateId !== candidateId) {
        setCandidateId(targetCandidateId);
      } else {
        await loadCandidateData(targetCandidateId, targetResumeId);
      }
    } catch (err: any) {
      setUploadError(err.message || 'File upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleCreateResume = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    if (!newResumeFileName.trim()) {
      setUploadError('File name is required.');
      return;
    }
    if (!newResumeFileUrl.trim() && !newResumeText.trim()) {
      setUploadError('Provide either a File URL or pasted resume text.');
      return;
    }
    setUploading(true);
    try {
      let targetCandidateId = candidateId;
      let targetResumeId: number | undefined;

      if (uploadTarget === 'new') {
        const res = await api.createNewCandidateWithResume({
          file_name: newResumeFileName.trim(),
          file_url: newResumeFileUrl.trim() || undefined,
          raw_text: newResumeText.trim() || undefined,
        });
        targetCandidateId = res.candidate.candidate_id;
        targetResumeId = res.resume.resume_id;
        await refreshCandidatesList();
      } else {
        const created = await api.createResume(candidateId, {
          file_name: newResumeFileName.trim(),
          file_url: newResumeFileUrl.trim() || undefined,
          raw_text: newResumeText.trim() || undefined,
        });
        targetResumeId = created?.resume_id;
      }

      setNewResumeFileName('');
      setNewResumeFileUrl('');
      setNewResumeText('');

      if (targetCandidateId !== candidateId) {
        setCandidateId(targetCandidateId);
      } else {
        await loadCandidateData(targetCandidateId, targetResumeId);
      }
    } catch (err: any) {
      setUploadError(err.message || 'Failed to save resume');
    } finally {
      setUploading(false);
    }
  };

  const showAddPanel = isAddPanelOpen || uploading || Boolean(uploadError);

  return (
    <div className="space-y-5 animate-fadeIn max-w-7xl mx-auto px-4 sm:px-6">
      {/* 1. Compact Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-800/80">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white font-display flex items-center gap-2">
            <FileText className="w-5 h-5 text-zinc-300" />
            <span>AI Resume Extraction</span>
          </h1>
          <p className="text-zinc-400 text-xs sm:text-sm">
            Upload PDF/DOCX or paste resume text to extract structured entities and skills into PostgreSQL.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {candidatesList.length > 0 && (
            <select
              aria-label="Select Candidate"
              value={candidateId}
              onChange={(e) => setCandidateId(parseInt(e.target.value, 10))}
              className="bg-zinc-900/90 border border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-zinc-200 font-medium max-w-[220px] focus:outline-none focus:border-zinc-600"
            >
              {candidatesList.map((c) => (
                <option key={c.candidate_id} value={c.candidate_id}>
                  #{c.candidate_id} — {c.name}
                </option>
              ))}
            </select>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const id = parseInt(candidateIdInput, 10);
              if (!isNaN(id)) setCandidateId(id);
            }}
            className="flex items-center gap-1.5"
          >
            <span className="text-xs text-zinc-500 font-mono">ID</span>
            <input
              type="number"
              min="1"
              aria-label="Candidate ID"
              value={candidateIdInput}
              onChange={(e) => setCandidateIdInput(e.target.value)}
              className="w-16 px-2 py-1.5 bg-zinc-900/90 border border-zinc-800 rounded-xl text-white text-xs text-center font-mono focus:outline-none focus:border-zinc-600"
            />
            <Button type="submit" size="sm" variant="secondary" className="text-xs">
              Load
            </Button>
          </form>
        </div>
      </div>

      {/* 2. Page-Level Error & Loading */}
      {error && (
        <div className="p-3.5 bg-red-950/50 border border-red-900/60 rounded-xl text-red-300 text-xs sm:text-sm flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-zinc-500">
          <Loader2 className="w-7 h-7 animate-spin mx-auto text-zinc-400 mb-2" />
          <p className="text-xs font-medium">Loading candidate records...</p>
        </div>
      ) : (
        <>
          {/* 3. Full-Width Candidate Profile Bar */}
          <section className="rounded-2xl border border-zinc-800/80 bg-zinc-950/60 px-5 py-4">
            {isEditingProfile ? (
              <form onSubmit={handleUpdateProfile} className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-semibold text-white">
                      {profile?.name || `Candidate #${candidateId}`}
                    </span>
                    <span className="text-xs font-mono text-zinc-500">
                      #{profile?.candidate_id || candidateId}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="text-xs text-zinc-400 hover:text-zinc-200 flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Cancel</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Phone"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-900/80 border border-zinc-800 rounded-xl text-zinc-100 text-xs placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
                  />
                  <input
                    type="text"
                    placeholder="Location"
                    value={editForm.location}
                    onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-900/80 border border-zinc-800 rounded-xl text-zinc-100 text-xs placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Summary"
                  value={editForm.summary}
                  onChange={(e) => setEditForm({ ...editForm, summary: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-900/80 border border-zinc-800 rounded-xl text-zinc-100 text-xs placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
                />
                <div className="flex justify-end">
                  <Button type="submit" size="sm" className="text-xs">
                    Save Profile
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h2 className="text-base font-semibold text-white">
                      {profile?.name || `Candidate #${candidateId}`}
                    </h2>
                    <span className="text-xs font-mono text-zinc-500">
                      #{profile?.candidate_id || candidateId}
                    </span>
                    <span className="text-xs text-zinc-400">
                      {profile?.email || 'email@example.com'}
                    </span>
                    <span className="text-xs text-zinc-500">•</span>
                    <span className="text-xs text-zinc-400">
                      {profile?.phone || 'No phone'}
                    </span>
                    <span className="text-xs text-zinc-500">•</span>
                    <span className="text-xs text-zinc-400">
                      {profile?.location || 'Location not set'}
                    </span>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsEditingProfile(true)}
                    className="text-xs gap-1.5"
                    aria-label="Edit Profile"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </Button>
                </div>

                {profile?.summary && (
                  <p className="text-xs text-zinc-400 leading-relaxed pt-1 border-t border-zinc-800/60">
                    {profile.summary}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* 4. Two-Column Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* SIDEBAR (3 cols) */}
            <aside className="lg:col-span-3 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 font-mono">
                  Uploaded Resumes ({resumes.length})
                </h3>
                <Button
                  type="button"
                  size="sm"
                  variant={showAddPanel ? 'secondary' : 'outline'}
                  onClick={() => {
                    if (uploading || uploadError) return;
                    setIsAddPanelOpen((prev) => !prev);
                  }}
                  className="h-7 px-2.5 text-[11px]"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Resume</span>
                </Button>
              </div>

              {/* Inline Collapsible Add Resume Panel */}
              {showAddPanel && (
                <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-3">
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setUploadTarget('new')}
                      className={`flex-1 py-1 px-2 rounded-lg text-[10px] font-medium transition-colors ${
                        uploadTarget === 'new'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
                      }`}
                    >
                      New Candidate (Auto ID)
                    </button>
                    <button
                      type="button"
                      onClick={() => setUploadTarget('current')}
                      className={`flex-1 py-1 px-2 rounded-lg text-[10px] font-medium transition-colors ${
                        uploadTarget === 'current'
                          ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                          : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
                      }`}
                    >
                      Add to #{candidateId}
                    </button>
                  </div>

                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setInputMode('file');
                        setUploadError(null);
                      }}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-medium transition-colors ${
                        inputMode === 'file'
                          ? 'bg-zinc-100 text-zinc-950'
                          : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
                      }`}
                    >
                      Upload PDF / DOCX
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setInputMode('paste');
                        setUploadError(null);
                      }}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-medium transition-colors ${
                        inputMode === 'paste'
                          ? 'bg-zinc-100 text-zinc-950'
                          : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
                      }`}
                    >
                      Paste Text
                    </button>
                  </div>

                  {uploadError && (
                    <div className="p-2.5 rounded-xl bg-red-950/50 border border-red-900/50 text-red-400 text-[11px] flex items-start gap-2">
                      <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                      <span>{uploadError}</span>
                    </div>
                  )}

                  {inputMode === 'file' ? (
                    <form onSubmit={handleUploadFile} className="space-y-2.5 text-xs">
                      <label
                        htmlFor="resume-file-input"
                        className="flex flex-col items-center justify-center gap-1 p-3.5 rounded-xl border border-dashed border-zinc-700 bg-zinc-900/40 hover:border-zinc-500 cursor-pointer transition-colors text-center"
                      >
                        <Upload className="w-4 h-4 text-zinc-400" />
                        <span className="text-zinc-200 font-medium truncate max-w-full px-1">
                          {selectedFile ? selectedFile.name : 'Choose PDF or DOCX'}
                        </span>
                        <span className="text-[10px] text-zinc-500">
                          {selectedFile
                            ? `${(selectedFile.size / 1024).toFixed(1)} KB`
                            : 'Max 5 MB'}
                        </span>
                      </label>
                      <input
                        id="resume-file-input"
                        type="file"
                        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <Button
                        type="submit"
                        size="sm"
                        disabled={uploading || !selectedFile}
                        className="w-full text-xs"
                      >
                        {uploading ? 'Extracting Text & Saving...' : 'Upload & Parse File'}
                      </Button>
                    </form>
                  ) : (
                    <form onSubmit={handleCreateResume} className="space-y-2.5 text-xs">
                      <input
                        type="text"
                        required
                        placeholder="File Name (e.g. resume_2026.pdf)"
                        value={newResumeFileName}
                        onChange={(e) => setNewResumeFileName(e.target.value)}
                        className="w-full px-3 py-2 bg-zinc-900/80 border border-zinc-800 rounded-xl text-zinc-100 text-xs placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
                      />
                      <input
                        type="url"
                        placeholder="Optional File URL (e.g. https://storage/resume.pdf)"
                        value={newResumeFileUrl}
                        onChange={(e) => setNewResumeFileUrl(e.target.value)}
                        className="w-full px-3 py-2 bg-zinc-900/80 border border-zinc-800 rounded-xl text-zinc-100 text-xs placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
                      />
                      <textarea
                        rows={4}
                        placeholder="Paste full resume text here..."
                        value={newResumeText}
                        onChange={(e) => setNewResumeText(e.target.value)}
                        className="w-full px-3 py-2 bg-zinc-900/80 border border-zinc-800 rounded-xl text-zinc-100 text-xs placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
                      />
                      <Button type="submit" size="sm" disabled={uploading} className="w-full text-xs">
                        {uploading ? 'Saving...' : 'Save Resume Text'}
                      </Button>
                    </form>
                  )}
                </div>
              )}

              {/* Resume Rows */}
              <div className="space-y-2">
                {resumes.length === 0 ? (
                  <p className="text-xs text-zinc-500 py-4 text-center rounded-xl border border-dashed border-zinc-800/80">
                    No resumes on file.
                  </p>
                ) : (
                  resumes.map((r) => {
                    const isSelected = selectedResume?.resume_id === r.resume_id;
                    return (
                      <div
                        key={r.resume_id}
                        onClick={() => selectResume(r)}
                        className={`p-3 rounded-xl border cursor-pointer transition-colors group ${
                          isSelected
                            ? 'bg-zinc-900 border-zinc-500 text-white'
                            : 'bg-zinc-950/50 border-zinc-800/80 text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-200'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            title={r.file_name}
                            className="font-medium text-xs truncate flex-1 min-w-0"
                          >
                            {r.file_name}
                          </span>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <span className="text-[10px] font-mono text-zinc-500">
                              #{r.resume_id}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => handleDeleteResume(r.resume_id, e)}
                              className="text-zinc-500 hover:text-red-400 transition-colors opacity-80 sm:opacity-0 sm:group-hover:opacity-100"
                              title="Delete Resume"
                              aria-label={`Delete ${r.file_name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="text-[10px] text-zinc-500 mt-1.5 font-mono flex items-center justify-between gap-2">
                          <span>{new Date(r.uploaded_at).toLocaleDateString()}</span>
                          <div className="flex items-center gap-2">
                            {r.extracted_data && <span className="text-indigo-400">Extracted</span>}
                            {r.raw_text && <span className="text-emerald-400/80">Text Ready</span>}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </aside>

            {/* MAIN PANEL (9 cols) */}
            <section className="lg:col-span-9 rounded-2xl border border-zinc-800/80 bg-zinc-950/60 overflow-hidden">
              {/* Main Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 py-5 border-b border-zinc-800/70">
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-zinc-100 flex items-center gap-2 truncate">
                    <FileText className="w-4 h-4 text-zinc-400 flex-shrink-0" />
                    <span className="truncate" title={selectedResume?.file_name}>
                      {selectedResume ? selectedResume.file_name : 'No Resume Selected'}
                    </span>
                  </h2>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {selectedResume
                      ? `Uploaded ${new Date(selectedResume.uploaded_at).toLocaleString()}`
                      : 'Select a resume from the sidebar or add one to inspect'}
                  </p>
                </div>

                {selectedResume && (
                  <Button
                    onClick={handleExtract}
                    disabled={extracting}
                    size="sm"
                    className="gap-2 flex-shrink-0"
                  >
                    {extracting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Extracting with AI...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{extractedResult ? 'Reprocess Extraction' : 'Run AI Extraction'}</span>
                      </>
                    )}
                  </Button>
                )}
              </div>

              {/* extractError visible on both tabs */}
              {extractError && (
                <div className="mx-6 mt-5 p-3.5 rounded-xl bg-red-950/60 border border-red-900/60 text-red-300 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-400" />
                  <div>
                    <div className="font-semibold text-red-200">AI Extraction Failed</div>
                    <div className="mt-0.5">{extractError}</div>
                  </div>
                </div>
              )}

              {/* Tabs */}
              <div className="flex items-center gap-6 px-6 pt-4 border-b border-zinc-800/70 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveMainTab('extracted')}
                  className={`pb-3 font-medium border-b-2 transition-colors ${
                    activeMainTab === 'extracted'
                      ? 'border-white text-white'
                      : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Extracted Data
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMainTab('raw')}
                  className={`pb-3 font-medium border-b-2 transition-colors ${
                    activeMainTab === 'raw'
                      ? 'border-white text-white'
                      : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Raw Text
                </button>
              </div>

              {/* Tab Body */}
              <div className="p-6">
                {activeMainTab === 'extracted' ? (
                  extractedResult ? (
                    <div className="space-y-6 animate-fadeIn">
                      {/* Meta Row */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-sm font-semibold text-white">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span>Extracted Structured Entities</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {extractedResult.model && (
                            <Badge variant="outline" className="text-[10px] font-mono">
                              Model: {extractedResult.model}
                            </Badge>
                          )}
                          <Badge variant="success" className="text-[10px] font-mono">
                            Saved in resume_extracted_data
                          </Badge>
                        </div>
                      </div>

                      {/* 1. Skills */}
                      <div className="pt-5 border-t border-zinc-800/70 space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Skills</span>
                          </h3>
                          <span className="text-[11px] font-mono text-zinc-500">
                            {Array.isArray(extractedResult.skills) ? extractedResult.skills.length : 0} skills
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {Array.isArray(extractedResult.skills) && extractedResult.skills.length > 0 ? (
                            extractedResult.skills.map((sk: string, idx: number) => (
                              <Badge key={idx} variant="matched">
                                <span>✓</span>
                                <span>{sk}</span>
                              </Badge>
                            ))
                          ) : (
                            <span className="text-xs text-zinc-500">No skills parsed.</span>
                          )}
                        </div>
                      </div>

                      {/* 2. Work Experience */}
                      <div className="pt-5 border-t border-zinc-800/70 space-y-3">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                          <Briefcase className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Work Experience</span>
                        </h3>
                        {Array.isArray(extractedResult.experience) && extractedResult.experience.length > 0 ? (
                          <div className="space-y-4">
                            {extractedResult.experience.map((exp: any, idx: number) => {
                              const jobTitle = exp.title || exp.role || '';
                              const dateText = formatDateRange(exp.start, exp.end);
                              const computedDuration = calculateDurationFromDates(exp.start, exp.end);
                              return (
                                <div key={idx} className="space-y-1">
                                  <div className="text-sm font-medium text-zinc-100">
                                    {jobTitle}
                                    {exp.company ? ` @ ${exp.company}` : ''}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
                                    {exp.location && (
                                      <span className="flex items-center gap-1">
                                        <MapPin className="w-3 h-3 text-zinc-500" />
                                        <span>{exp.location}</span>
                                      </span>
                                    )}
                                    {(dateText || computedDuration) && (
                                      <span className="flex items-center gap-1.5 font-mono text-zinc-400">
                                        <Calendar className="w-3 h-3 text-zinc-500" />
                                        {dateText && <span>{dateText}</span>}
                                        {computedDuration && (
                                          <span className="text-indigo-300 font-semibold">
                                            ({computedDuration})
                                          </span>
                                        )}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-xs text-zinc-500">No work experience extracted.</p>
                        )}
                      </div>

                      {/* 3. Education */}
                      <div className="pt-5 border-t border-zinc-800/70 space-y-3">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                          <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Education</span>
                        </h3>
                        {Array.isArray(extractedResult.education) && extractedResult.education.length > 0 ? (
                          <div className="space-y-4">
                            {extractedResult.education.map((edu: any, idx: number) => {
                              const dateText = formatDateRange(
                                edu.start || (edu.start_year ? String(edu.start_year) : ''),
                                edu.end || (edu.end_year ? String(edu.end_year) : '')
                              );
                              return (
                                <div key={idx} className="space-y-1">
                                  <div className="text-sm font-medium text-zinc-100">
                                    {edu.degree}
                                    {edu.field ? ` — ${edu.field}` : ''}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400">
                                    {edu.institution && <span>{edu.institution}</span>}
                                    {dateText && <span className="font-mono text-zinc-500">{dateText}</span>}
                                    {edu.grade && (
                                      <span className="font-mono text-emerald-400/90">
                                        Grade: {edu.grade}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-xs text-zinc-500">No education extracted.</p>
                        )}
                      </div>

                      {/* 4. Projects */}
                      <div className="pt-5 border-t border-zinc-800/70 space-y-3">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                          <FolderGit2 className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Projects</span>
                        </h3>
                        {Array.isArray(extractedResult.projects) && extractedResult.projects.length > 0 ? (
                          <div className="space-y-3.5">
                            {extractedResult.projects.map((proj: any, idx: number) => (
                              <div key={idx} className="space-y-1">
                                <div className="text-sm font-medium text-zinc-100">{proj.name}</div>
                                {proj.description && (
                                  <p className="text-xs text-zinc-400 leading-relaxed">{proj.description}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-zinc-500">No projects extracted.</p>
                        )}
                      </div>

                      {/* 5. Certifications */}
                      <div className="pt-5 border-t border-zinc-800/70 space-y-3">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                          <Award className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Certifications</span>
                        </h3>
                        {Array.isArray(extractedResult.certifications) && extractedResult.certifications.length > 0 ? (
                          <div className="space-y-3">
                            {extractedResult.certifications.map((cert: any, idx: number) => (
                              <div key={idx} className="space-y-0.5">
                                <div className="text-sm font-medium text-zinc-100">{cert.name}</div>
                                {(cert.issuer || cert.year) && (
                                  <div className="text-xs text-zinc-400 font-mono">
                                    {[cert.issuer, cert.year].filter(Boolean).join(' • ')}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-zinc-500">No certifications extracted.</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="py-12 px-6 rounded-xl border border-dashed border-zinc-800 text-center text-zinc-500 space-y-2">
                      <Sparkles className="w-7 h-7 mx-auto text-zinc-600" />
                      <p className="text-xs">
                        Click "Run AI Extraction" to parse this resume and view structured entities.
                      </p>
                    </div>
                  )
                ) : selectedResume?.raw_text ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono uppercase tracking-wider text-zinc-400">
                        Stored Resume Text
                      </span>
                      <span className="font-mono text-zinc-500">
                        {selectedResume.raw_text.length} chars
                      </span>
                    </div>
                    <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800/80 text-zinc-300 font-mono text-xs max-h-[60vh] overflow-y-auto whitespace-pre-wrap leading-relaxed">
                      {selectedResume.raw_text}
                    </div>
                  </div>
                ) : (
                  <div className="py-12 px-6 rounded-xl border border-dashed border-zinc-800 text-center text-zinc-500 text-xs">
                    No raw text available for this resume.
                  </div>
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
};
