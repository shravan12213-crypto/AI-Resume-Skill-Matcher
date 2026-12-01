import { Request, Response, NextFunction } from 'express';
import * as candidateService from '../services/candidateService';

export const getCandidates = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const candidates = await candidateService.getAllCandidates();
    res.json({ success: true, count: candidates.length, data: candidates });
  } catch (error) {
    next(error);
  }
};

export const createCandidate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    if (!name) {
      res.status(400).json({ success: false, message: 'Candidate name is required' });
      return;
    }

    const created = await candidateService.createCandidate({
      name,
      email: typeof req.body?.email === 'string' ? req.body.email : undefined,
      phone: typeof req.body?.phone === 'string' ? req.body.phone : null,
      location: typeof req.body?.location === 'string' ? req.body.location : null,
      summary: typeof req.body?.summary === 'string' ? req.body.summary : null,
    });

    res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
};

export const getCandidateProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const candidateId = parseInt(req.params.id, 10);
    if (isNaN(candidateId)) {
      res.status(400).json({ success: false, message: 'Invalid candidate ID' });
      return;
    }

    const candidate = await candidateService.getCandidateById(candidateId);
    if (!candidate) {
      res.status(404).json({ success: false, message: 'Candidate not found' });
      return;
    }

    res.json({ success: true, data: candidate });
  } catch (error) {
    next(error);
  }
};

export const updateCandidateProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const candidateId = parseInt(req.params.id, 10);
    if (isNaN(candidateId)) {
      res.status(400).json({ success: false, message: 'Invalid candidate ID' });
      return;
    }

    const { phone, location, summary } = req.body;
    const updatedCandidate = await candidateService.updateCandidateProfile(candidateId, {
      phone,
      location,
      summary,
    });

    if (!updatedCandidate) {
      res.status(404).json({ success: false, message: 'Candidate not found' });
      return;
    }

    res.json({ success: true, data: updatedCandidate });
  } catch (error) {
    next(error);
  }
};
