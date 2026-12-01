import { Request, Response, NextFunction } from 'express';
import * as resumeService from '../services/resumeService';
import * as candidateService from '../services/candidateService';
import * as aiService from '../services/aiService';
import * as fileTextService from '../services/fileTextService';

export const getCandidateResumes = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const candidateId = parseInt(req.params.candidateId, 10);
    if (isNaN(candidateId)) {
      res.status(400).json({ success: false, message: 'Invalid candidate ID' });
      return;
    }

    const candidate = await candidateService.getCandidateById(candidateId);
    if (!candidate) {
      res.status(404).json({ success: false, message: 'Candidate not found' });
      return;
    }

    const resumes = await resumeService.getCandidateResumes(candidateId);
    res.json({ success: true, data: resumes });
  } catch (error) {
    next(error);
  }
};

export const getResume = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const candidateId = parseInt(req.params.candidateId, 10);
    const resumeId = parseInt(req.params.resumeId, 10);
    if (isNaN(candidateId)) {
      res.status(400).json({ success: false, message: 'Invalid candidate ID' });
      return;
    }
    if (isNaN(resumeId)) {
      res.status(400).json({ success: false, message: 'Invalid resume ID' });
      return;
    }

    const candidate = await candidateService.getCandidateById(candidateId);
    if (!candidate) {
      res.status(404).json({ success: false, message: 'Candidate not found' });
      return;
    }

    const resume = await resumeService.getResumeByIdAndCandidate(resumeId, candidateId);
    if (!resume) {
      res.status(404).json({ success: false, message: 'Resume not found' });
      return;
    }

    res.json({ success: true, data: resume });
  } catch (error) {
    next(error);
  }
};

export const createResume = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const candidateId = parseInt(req.params.candidateId, 10);
    if (isNaN(candidateId)) {
      res.status(400).json({ success: false, message: 'Invalid candidate ID' });
      return;
    }

    const candidate = await candidateService.getCandidateById(candidateId);
    if (!candidate) {
      res.status(404).json({ success: false, message: 'Candidate not found' });
      return;
    }

    const fileName = typeof req.body?.file_name === 'string' ? req.body.file_name.trim() : '';
    const fileUrlInput = typeof req.body?.file_url === 'string' ? req.body.file_url.trim() : '';
    const rawText = typeof req.body?.raw_text === 'string' ? req.body.raw_text.trim() : '';

    if (!fileName) {
      res.status(400).json({ success: false, message: 'file_name is required' });
      return;
    }
    if (!fileUrlInput && !rawText) {
      res.status(400).json({
        success: false,
        message: 'Either file_url or resume raw_text is required',
      });
      return;
    }

    const fileUrl = fileUrlInput || `manual://${fileName}`;
    const newResume = await resumeService.createResume(
      candidateId,
      fileName,
      fileUrl,
      rawText || null
    );
    res.status(201).json({ success: true, data: newResume });
  } catch (error) {
    console.error('[Create Resume Error]', error);
    next(error);
  }
};

export const uploadResume = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const candidateId = parseInt(req.params.candidateId, 10);
    if (isNaN(candidateId)) {
      res.status(400).json({ success: false, message: 'Invalid candidate ID' });
      return;
    }

    const candidate = await candidateService.getCandidateById(candidateId);
    if (!candidate) {
      res.status(404).json({ success: false, message: 'Candidate not found' });
      return;
    }

    if (!req.file) {
      res.status(400).json({ success: false, message: 'Please attach a PDF or DOCX file.' });
      return;
    }

    const extractedText = await fileTextService.extractTextFromUploadedFile(req.file);
    const fileName = req.file.originalname;
    const fileUrl = `uploaded://${fileName}`;

    const newResume = await resumeService.createResume(
      candidateId,
      fileName,
      fileUrl,
      extractedText
    );
    res.status(201).json({ success: true, data: newResume });
  } catch (error) {
    console.error('[Upload Resume Error]', error);
    next(error);
  }
};

const toTitleCaseIfUpper = (value: string): string => {
  if (value === value.toUpperCase() && /[A-Z]/.test(value)) {
    return value
      .toLowerCase()
      .split(/\s+/)
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
      .join(' ');
  }
  return value;
};

const inferCandidateMetadataFromResume = (fileName: string, rawText: string) => {
  const lines = rawText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const headerSlice = lines.slice(0, 8).join('\n');

  const emailMatch = rawText.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  const phoneMatch = headerSlice.match(/\+?\d[\d\s\-().]{7,18}\d/);

  let inferredName = '';
  for (const line of lines.slice(0, 4)) {
    const firstPart = line.split('|')[0]?.trim() || '';
    if (
      firstPart.length >= 2 &&
      firstPart.length <= 60 &&
      !firstPart.includes('@') &&
      !/\d/.test(firstPart) &&
      !/^(resume|curriculum vitae|cv|summary|profile|objective)$/i.test(firstPart)
    ) {
      inferredName = toTitleCaseIfUpper(firstPart);
      break;
    }
  }

  if (!inferredName) {
    inferredName =
      fileName
        .replace(/\.(pdf|docx)$/i, '')
        .replace(/[_-]+/g, ' ')
        .replace(/\bresume\b/gi, '')
        .trim() || 'New Candidate';
  }

  return {
    name: inferredName,
    email: emailMatch ? emailMatch[0].trim() : undefined,
    phone: phoneMatch ? phoneMatch[0].trim() : null,
  };
};

export const uploadResumeAsNewCandidate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'Please attach a PDF or DOCX file.' });
      return;
    }

    const extractedText = await fileTextService.extractTextFromUploadedFile(req.file);
    const fileName = req.file.originalname;
    const fileUrl = `uploaded://${fileName}`;
    const explicitName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const inferred = inferCandidateMetadataFromResume(fileName, extractedText);

    const candidate = await candidateService.createCandidate({
      name: explicitName || inferred.name,
      email: inferred.email,
      phone: inferred.phone,
    });

    const resume = await resumeService.createResume(
      candidate.candidate_id,
      fileName,
      fileUrl,
      extractedText
    );

    res.status(201).json({ success: true, data: { candidate, resume } });
  } catch (error) {
    console.error('[Upload Resume New Candidate Error]', error);
    next(error);
  }
};

export const createResumeAsNewCandidate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const fileName = typeof req.body?.file_name === 'string' ? req.body.file_name.trim() : '';
    const fileUrlInput = typeof req.body?.file_url === 'string' ? req.body.file_url.trim() : '';
    const rawText = typeof req.body?.raw_text === 'string' ? req.body.raw_text.trim() : '';
    const explicitName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';

    if (!fileName) {
      res.status(400).json({ success: false, message: 'file_name is required' });
      return;
    }
    if (!fileUrlInput && !rawText) {
      res.status(400).json({
        success: false,
        message: 'Either file_url or resume raw_text is required',
      });
      return;
    }

    const inferred = inferCandidateMetadataFromResume(fileName, rawText);
    const candidate = await candidateService.createCandidate({
      name: explicitName || inferred.name,
      email: inferred.email,
      phone: inferred.phone,
    });

    const resume = await resumeService.createResume(
      candidate.candidate_id,
      fileName,
      fileUrlInput || `manual://${fileName}`,
      rawText || null
    );

    res.status(201).json({ success: true, data: { candidate, resume } });
  } catch (error) {
    console.error('[Create Resume New Candidate Error]', error);
    next(error);
  }
};

export const deleteResume = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const candidateId = parseInt(req.params.candidateId, 10);
    const resumeId = parseInt(req.params.resumeId, 10);
    if (isNaN(candidateId)) {
      res.status(400).json({ success: false, message: 'Invalid candidate ID' });
      return;
    }
    if (isNaN(resumeId)) {
      res.status(400).json({ success: false, message: 'Invalid resume ID' });
      return;
    }

    const candidate = await candidateService.getCandidateById(candidateId);
    if (!candidate) {
      res.status(404).json({ success: false, message: 'Candidate not found' });
      return;
    }

    const deleted = await resumeService.deleteResumeByCandidate(resumeId, candidateId);
    if (!deleted) {
      res.status(404).json({ success: false, message: 'Resume not found' });
      return;
    }

    res.json({ success: true, message: 'Resume deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const extractResume = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const candidateId = parseInt(req.params.candidateId, 10);
    const resumeId = parseInt(req.params.resumeId, 10);

    if (isNaN(candidateId) || isNaN(resumeId)) {
      res.status(400).json({ success: false, message: 'Invalid IDs' });
      return;
    }

    const resume = await resumeService.getResumeByIdAndCandidate(resumeId, candidateId);
    if (!resume) {
      res.status(404).json({ success: false, message: 'Resume not found' });
      return;
    }

    if (!resume.raw_text || resume.raw_text.trim() === '') {
      res.status(400).json({ success: false, message: 'Resume raw_text is empty or missing' });
      return;
    }

    const { extracted, model } = await aiService.extractResumeData(resume.raw_text);
    const savedData = await aiService.saveExtractionAndSkills(resumeId, candidateId, extracted);

    res.json({
      success: true,
      model,
      data: savedData,
    });
  } catch (error: any) {
    console.error('[Extract Resume Error]', error);
    next(error);
  }
};
