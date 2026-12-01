import { pool, query } from '../config/db';

export interface CandidateProfile {
  candidate_id: number;
  user_id: number;
  name: string;
  email: string;
  phone: string | null;
  location: string | null;
  summary: string | null;
  created_at: Date;
}

export const getAllCandidates = async (): Promise<CandidateProfile[]> => {
  const sql = `
    SELECT
      c.candidate_id,
      c.user_id,
      u.name,
      u.email,
      c.phone,
      c.location,
      c.summary,
      u.created_at
    FROM candidates c
    JOIN users u ON c.user_id = u.user_id
    ORDER BY c.candidate_id ASC;
  `;
  const result = await query<CandidateProfile>(sql);
  return result.rows;
};

export const getCandidateById = async (candidateId: number): Promise<CandidateProfile | null> => {
  const sql = `
    SELECT
      c.candidate_id,
      c.user_id,
      u.name,
      u.email,
      c.phone,
      c.location,
      c.summary,
      u.created_at
    FROM candidates c
    JOIN users u ON c.user_id = u.user_id
    WHERE c.candidate_id = $1;
  `;
  const result = await query<CandidateProfile>(sql, [candidateId]);
  return result.rows[0] || null;
};

export interface CreateCandidateInput {
  name: string;
  email?: string;
  phone?: string | null;
  location?: string | null;
  summary?: string | null;
}

export const createCandidate = async (
  input: CreateCandidateInput
): Promise<CandidateProfile> => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const cleanName = input.name.trim() || 'New Candidate';
    const slug = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '.')
      .replace(/^\.+|\.+$/g, '') || 'candidate';

    let finalEmail = input.email?.trim() || `${slug}.${Date.now()}@resume.local`;
    const existingEmail = await client.query(
      'SELECT 1 FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1;',
      [finalEmail]
    );
    if (existingEmail.rows.length > 0) {
      const [localPart, domainPart] = finalEmail.split('@');
      finalEmail = `${localPart}+${Date.now()}@${domainPart || 'resume.local'}`;
    }

    const userRes = await client.query(
      `
      INSERT INTO users (name, email, password_hash, role)
      VALUES ($1, $2, $3, 'candidate')
      RETURNING user_id, created_at;
      `,
      [cleanName, finalEmail, '$2b$10$autorecruitedcandidatehash0000']
    );
    const { user_id, created_at } = userRes.rows[0];

    const candRes = await client.query(
      `
      INSERT INTO candidates (user_id, phone, location, summary)
      VALUES ($1, $2, $3, $4)
      RETURNING candidate_id, phone, location, summary;
      `,
      [user_id, input.phone || null, input.location || null, input.summary || null]
    );
    const cand = candRes.rows[0];

    await client.query('COMMIT');
    return {
      candidate_id: cand.candidate_id,
      user_id,
      name: cleanName,
      email: finalEmail,
      phone: cand.phone,
      location: cand.location,
      summary: cand.summary,
      created_at,
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

export const updateCandidateProfile = async (
  candidateId: number,
  profileData: { phone?: string; location?: string; summary?: string }
): Promise<CandidateProfile | null> => {
  const sql = `
    UPDATE candidates
    SET
      phone = COALESCE($2, phone),
      location = COALESCE($3, location),
      summary = COALESCE($4, summary)
    WHERE candidate_id = $1
    RETURNING *;
  `;
  const result = await query(sql, [
    candidateId,
    profileData.phone,
    profileData.location,
    profileData.summary,
  ]);

  if (result.rows.length === 0) return null;

  return getCandidateById(candidateId);
};
