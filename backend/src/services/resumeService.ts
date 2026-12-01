import { query } from '../config/db';

export interface Resume {
  resume_id: number;
  candidate_id: number;
  file_name: string;
  file_url: string;
  raw_text: string | null;
  uploaded_at: Date;
  extracted_data?: {
    extraction_id: number;
    resume_id: number;
    education: any[];
    experience: any[];
    projects: any[];
    certifications: any[];
    skills: string[];
    extracted_at: Date;
  } | null;
}

const RESUME_WITH_EXTRACTION_SELECT = `
  SELECT
    r.*,
    CASE
      WHEN red.extraction_id IS NOT NULL THEN jsonb_build_object(
        'extraction_id', red.extraction_id,
        'resume_id', red.resume_id,
        'education', COALESCE(red.education, '[]'::jsonb),
        'experience', COALESCE(red.experience, '[]'::jsonb),
        'projects', COALESCE(red.projects, '[]'::jsonb),
        'certifications', COALESCE(red.certifications, '[]'::jsonb),
        'skills', COALESCE(red.skills, '[]'::jsonb),
        'extracted_at', red.extracted_at
      )
      ELSE NULL
    END AS extracted_data
  FROM resumes r
  LEFT JOIN resume_extracted_data red ON red.resume_id = r.resume_id
`;

export const getCandidateResumes = async (candidateId: number): Promise<Resume[]> => {
  const sql = `
    ${RESUME_WITH_EXTRACTION_SELECT}
    WHERE r.candidate_id = $1
    ORDER BY r.uploaded_at DESC, r.resume_id DESC;
  `;
  const result = await query<Resume>(sql, [candidateId]);
  return result.rows;
};

export const getResumeByIdAndCandidate = async (
  resumeId: number,
  candidateId: number
): Promise<Resume | null> => {
  const sql = `
    ${RESUME_WITH_EXTRACTION_SELECT}
    WHERE r.resume_id = $1 AND r.candidate_id = $2;
  `;
  const result = await query<Resume>(sql, [resumeId, candidateId]);
  return result.rows[0] || null;
};

export const createResume = async (
  candidateId: number,
  file_name: string,
  file_url: string,
  raw_text: string | null = null
): Promise<Resume> => {
  const sql = `
    INSERT INTO resumes (candidate_id, file_name, file_url, raw_text)
    VALUES ($1, $2, $3, $4)
    RETURNING *;
  `;
  const result = await query<Resume>(sql, [candidateId, file_name, file_url, raw_text]);
  return {
    ...result.rows[0],
    extracted_data: null,
  };
};

export const deleteResumeByCandidate = async (
  resumeId: number,
  candidateId: number
): Promise<boolean> => {
  const sql = `
    DELETE FROM resumes
    WHERE resume_id = $1 AND candidate_id = $2;
  `;
  const result = await query(sql, [resumeId, candidateId]);
  return (result.rowCount || 0) > 0;
};
