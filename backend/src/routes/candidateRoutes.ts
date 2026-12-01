import { Router } from 'express';
import multer from 'multer';
import {
  getCandidates,
  createCandidate,
  getCandidateProfile,
  updateCandidateProfile,
} from '../controllers/candidateController';
import {
  getCandidateResumes,
  getResume,
  createResume,
  uploadResume,
  uploadResumeAsNewCandidate,
  createResumeAsNewCandidate,
  deleteResume,
  extractResume,
} from '../controllers/resumeController';
import { isAllowedResumeFile } from '../services/fileTextService';
import { AppError } from '../middleware/errorHandler';

const router = Router();

const MAX_RESUME_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_RESUME_FILE_SIZE_BYTES,
  },
  fileFilter: (_req, file, cb) => {
    if (!isAllowedResumeFile(file.originalname, file.mimetype)) {
      const err: AppError = new Error('Only PDF and DOCX files are allowed.');
      err.statusCode = 400;
      cb(err);
      return;
    }
    cb(null, true);
  },
});

router.get('/', getCandidates);
router.post('/', createCandidate);
router.post('/upload', upload.single('file'), uploadResumeAsNewCandidate);
router.post('/with-resume', createResumeAsNewCandidate);

router.get('/:id', getCandidateProfile);
router.put('/:id', updateCandidateProfile);

// Nested resume routes
router.get('/:candidateId/resumes', getCandidateResumes);
router.post('/:candidateId/resumes', createResume);
router.post('/:candidateId/resumes/upload', upload.single('file'), uploadResume);
router.get('/:candidateId/resumes/:resumeId', getResume);
router.delete('/:candidateId/resumes/:resumeId', deleteResume);
router.post('/:candidateId/resumes/:resumeId/extract', extractResume);

export default router;
