import path from 'path';
import { PDFParse } from 'pdf-parse';
import mammoth from 'mammoth';
import { AppError } from '../middleware/errorHandler';

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.docx']);
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/octet-stream',
]);

const createBadRequestError = (message: string): AppError => {
  const err: AppError = new Error(message);
  err.statusCode = 400;
  return err;
};

export const isAllowedResumeFile = (originalName: string, mimeType: string): boolean => {
  const ext = path.extname(originalName || '').toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return false;
  }
  if (!mimeType) return true;
  if (mimeType === 'application/octet-stream') return true;
  return ALLOWED_MIME_TYPES.has(mimeType.toLowerCase());
};

export const extractTextFromUploadedFile = async (
  file: Express.Multer.File
): Promise<string> => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!isAllowedResumeFile(file.originalname, file.mimetype)) {
    throw createBadRequestError('Only PDF and DOCX files are allowed.');
  }

  let rawText = '';

  if (ext === '.pdf') {
    const parser = new PDFParse({ data: file.buffer });
    try {
      const result = await parser.getText();
      rawText = result.text || '';
    } finally {
      await parser.destroy().catch(() => {});
    }
  } else if (ext === '.docx') {
    const result = await mammoth.extractRawText({ buffer: file.buffer });
    rawText = result.value || '';
  }

  const normalizedText = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalizedText) {
    throw createBadRequestError(
      'No readable text could be extracted from the uploaded file. Please ensure the PDF or DOCX contains selectable text and is not empty.'
    );
  }

  return normalizedText;
};
