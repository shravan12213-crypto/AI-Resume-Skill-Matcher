import { pool } from '../config/db';
import { AppError } from '../middleware/errorHandler';

export interface ExtractedEducation {
  degree: string;
  institution: string;
  field: string;
  start: string;
  end: string;
  grade: string;
}

export interface ExtractedExperience {
  title: string;
  company: string;
  location: string;
  start: string;
  end: string;
}

export interface ExtractedProject {
  name: string;
  description: string;
}

export interface ExtractedCertification {
  name: string;
  issuer: string;
  year: string;
}

export interface ResumeExtractionPayload {
  education: ExtractedEducation[];
  experience: ExtractedExperience[];
  projects: ExtractedProject[];
  certifications: ExtractedCertification[];
  skills: string[];
}

export interface ExtractionResultWithMeta {
  extracted: ResumeExtractionPayload;
  model: string;
}

const SECTION_HEADINGS = new Set([
  'education',
  'experience',
  'work experience',
  'professional experience',
  'employment',
  'projects',
  'project',
  'personal projects',
  'academic projects',
  'certifications',
  'certification',
  'certificates',
  'licenses & certifications',
  'skills',
  'technical skills',
  'core skills',
]);

const cleanString = (val: unknown): string => (typeof val === 'string' ? val.trim() : '');

const isSectionHeadingOnly = (value: string): boolean => {
  const normalized = value.replace(/[:\-–—]+$/g, '').trim().toLowerCase();
  return SECTION_HEADINGS.has(normalized);
};

const deduplicateSkillsCaseInsensitive = (skills: unknown[]): string[] => {
  const seen = new Map<string, string>();
  for (const item of skills) {
    const trimmed = cleanString(item);
    if (!trimmed || isSectionHeadingOnly(trimmed)) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.set(key, trimmed);
    }
  }
  return Array.from(seen.values());
};

const sanitizeExtraction = (raw: any): ResumeExtractionPayload => {
  const education: ExtractedEducation[] = Array.isArray(raw?.education)
    ? raw.education
        .map((edu: any) => ({
          degree: cleanString(edu?.degree),
          institution: cleanString(edu?.institution),
          field: cleanString(edu?.field),
          start: cleanString(edu?.start),
          end: cleanString(edu?.end),
          grade: cleanString(edu?.grade),
        }))
        .filter(
          (edu: ExtractedEducation) =>
            (edu.degree || edu.institution || edu.field) &&
            !isSectionHeadingOnly(edu.degree || edu.institution)
        )
    : [];

  const experience: ExtractedExperience[] = Array.isArray(raw?.experience)
    ? raw.experience
        .map((exp: any) => ({
          title: cleanString(exp?.title),
          company: cleanString(exp?.company),
          location: cleanString(exp?.location),
          start: cleanString(exp?.start),
          end: cleanString(exp?.end).toLowerCase() === 'present' ? 'present' : cleanString(exp?.end),
        }))
        .filter(
          (exp: ExtractedExperience) =>
            (exp.title || exp.company) &&
            !isSectionHeadingOnly(exp.title || exp.company)
        )
    : [];

  const projects: ExtractedProject[] = Array.isArray(raw?.projects)
    ? raw.projects
        .map((proj: any) => ({
          name: cleanString(proj?.name),
          description: cleanString(proj?.description),
        }))
        .filter(
          (proj: ExtractedProject) =>
            (proj.name || proj.description) &&
            !isSectionHeadingOnly(proj.name) &&
            !(isSectionHeadingOnly(proj.description) && !proj.name)
        )
    : [];

  const certifications: ExtractedCertification[] = Array.isArray(raw?.certifications)
    ? raw.certifications
        .map((cert: any) => ({
          name: cleanString(cert?.name),
          issuer: cleanString(cert?.issuer),
          year: cleanString(cert?.year),
        }))
        .filter(
          (cert: ExtractedCertification) =>
            cert.name.length > 0 && !isSectionHeadingOnly(cert.name)
        )
    : [];

  const skills = Array.isArray(raw?.skills) ? deduplicateSkillsCaseInsensitive(raw.skills) : [];

  return {
    education,
    experience,
    projects,
    certifications,
    skills,
  };
};

const createServiceError = (message: string, statusCode = 502): AppError => {
  const err: AppError = new Error(message);
  err.statusCode = statusCode;
  return err;
};

const RESUME_EXTRACTION_SCHEMA = {
  name: 'resume_extraction',
  strict: true,
  schema: {
    type: 'object',
    properties: {
      education: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            degree: { type: 'string' },
            institution: { type: 'string' },
            field: { type: 'string' },
            start: { type: 'string' },
            end: { type: 'string' },
            grade: { type: 'string' },
          },
          required: ['degree', 'institution', 'field', 'start', 'end', 'grade'],
          additionalProperties: false,
        },
      },
      experience: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            company: { type: 'string' },
            location: { type: 'string' },
            start: { type: 'string' },
            end: { type: 'string' },
          },
          required: ['title', 'company', 'location', 'start', 'end'],
          additionalProperties: false,
        },
      },
      projects: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            description: { type: 'string' },
          },
          required: ['name', 'description'],
          additionalProperties: false,
        },
      },
      certifications: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            issuer: { type: 'string' },
            year: { type: 'string' },
          },
          required: ['name', 'issuer', 'year'],
          additionalProperties: false,
        },
      },
      skills: {
        type: 'array',
        items: { type: 'string' },
      },
    },
    required: ['education', 'experience', 'projects', 'certifications', 'skills'],
    additionalProperties: false,
  },
};

interface ProviderConfig {
  name: 'OpenAI' | 'Groq';
  url: string;
  apiKey: string | undefined;
  placeholder: string;
  model: string;
}

const callStructuredExtractionProvider = async (
  provider: ProviderConfig,
  prompt: string
): Promise<ExtractionResultWithMeta> => {
  const apiKey = provider.apiKey?.trim();
  if (!apiKey || apiKey === provider.placeholder) {
    throw new Error(`${provider.name} API key is not configured.`);
  }

  let response: Response;
  try {
    response = await fetch(provider.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: provider.model,
        temperature: 0,
        messages: [{ role: 'user', content: prompt }],
        response_format: {
          type: 'json_schema',
          json_schema: RESUME_EXTRACTION_SCHEMA,
        },
      }),
    });
  } catch (networkErr: any) {
    throw new Error(`${provider.name} request failed: ${networkErr?.message || 'Network error'}`);
  }

  if (!response.ok) {
    const errText = await response.text();
    let parsedErrMsg = errText;
    try {
      const errJson = JSON.parse(errText);
      parsedErrMsg = errJson?.error?.message || errText;
    } catch {
      // Keep raw text when response is not JSON
    }
    throw new Error(`${provider.name} API error (HTTP ${response.status}): ${parsedErrMsg}`);
  }

  const data: any = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error(`${provider.name} API returned an empty extraction response.`);
  }

  let parsedContent: any;
  try {
    parsedContent = JSON.parse(content);
  } catch (parseErr: any) {
    throw new Error(`${provider.name} returned invalid JSON: ${parseErr?.message || 'Parse error'}`);
  }

  const modelUsed = data?.model || provider.model;
  console.log(`[AI Extraction] Succeeded using ${provider.name} (${modelUsed})`);

  return {
    extracted: sanitizeExtraction(parsedContent),
    model: `${provider.name.toLowerCase()}/${modelUsed}`,
  };
};

export const extractResumeData = async (rawText: string): Promise<ExtractionResultWithMeta> => {
  const prompt = `You are a strict, accurate resume information extractor.
Extract structured data from the resume text below into JSON matching the schema.

CRITICAL RULES:
1. Extract ONLY facts explicitly written in the resume text. NEVER invent, guess, or use placeholder values.
2. Use "" (empty string) for any missing string field and [] for any missing section.
3. NEVER treat section headings (such as "Education", "Work Experience", "Experience", "Projects", "Certifications", "Technical Skills", "Skills") as entries.
4. Extract EVERY entry in each section (for example, if there are 2 jobs or 2 projects, return all of them).
5. For experience:
   - Separate job "title", "company", and "location" (city/state/country) into their own fields.
   - Format "start" and "end" dates as "YYYY-MM" (e.g. "July 2023" -> "2023-07", "June 2024" -> "2024-06"). Use "present" (lowercase) for current/ongoing roles. If only a year is written, use "YYYY". If no date is written, use "".
6. For education:
   - Extract "degree", "institution", "field" (major/branch if written, else ""), "start", "end", and "grade" (CGPA/GPA/percentage if written, else "").
7. For certifications:
   - Extract "name", "issuer" (if written, else ""), and "year" (if written, else "").
8. For skills:
   - Return an array of distinct skill strings mentioned in the resume.

Resume Text:
${rawText}`;

  const providers: ProviderConfig[] = [
    {
      name: 'OpenAI',
      url: 'https://api.openai.com/v1/chat/completions',
      apiKey: process.env.OPENAI_API_KEY,
      placeholder: 'your_openai_api_key_here',
      model: process.env.OPENAI_MODEL?.trim() || 'gpt-4o',
    },
    {
      name: 'Groq',
      url: 'https://api.groq.com/openai/v1/chat/completions',
      apiKey: process.env.GROQ_API_KEY,
      placeholder: 'your_groq_api_key_here',
      model: process.env.GROQ_MODEL?.trim() || 'openai/gpt-oss-120b',
    },
  ];

  const errors: string[] = [];
  for (const provider of providers) {
    try {
      return await callStructuredExtractionProvider(provider, prompt);
    } catch (err: any) {
      const reason = err?.message || `${provider.name} extraction failed`;
      console.warn(`[AI Extraction] ${provider.name} failed, checking next provider:`, reason);
      errors.push(reason);
    }
  }

  const combinedMsg = `All AI extraction providers failed. ${errors.join(' | ')}`;
  console.error('[AI Extraction Error]', combinedMsg);
  throw createServiceError(combinedMsg, 502);
};

export const saveExtractionAndSkills = async (
  resumeId: number,
  candidateId: number,
  extractedData: ResumeExtractionPayload
) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Read previously extracted skills for this resume (empty [] for legacy rows)
    const prevRes = await client.query(
      `SELECT skills FROM resume_extracted_data WHERE resume_id = $1 FOR UPDATE;`,
      [resumeId]
    );
    const prevSkillsRaw: unknown[] =
      prevRes.rows.length > 0 && Array.isArray(prevRes.rows[0].skills) ? prevRes.rows[0].skills : [];
    const prevSkillsLower = deduplicateSkillsCaseInsensitive(prevSkillsRaw).map((s) =>
      s.toLowerCase()
    );

    const normalizedSkills = deduplicateSkillsCaseInsensitive(extractedData.skills || []);
    const newSkillsLowerSet = new Set(normalizedSkills.map((s) => s.toLowerCase()));

    // 2. Replace structured extraction data (including skills) for this resume
    const sqlExtraction = `
      INSERT INTO resume_extracted_data (resume_id, education, experience, projects, certifications, skills, extracted_at)
      VALUES ($1, $2, $3, $4, $5, $6, NOW())
      ON CONFLICT (resume_id)
      DO UPDATE SET
        education = EXCLUDED.education,
        experience = EXCLUDED.experience,
        projects = EXCLUDED.projects,
        certifications = EXCLUDED.certifications,
        skills = EXCLUDED.skills,
        extracted_at = NOW()
      RETURNING *;
    `;
    const extractionResult = await client.query(sqlExtraction, [
      resumeId,
      JSON.stringify(extractedData.education || []),
      JSON.stringify(extractedData.experience || []),
      JSON.stringify(extractedData.projects || []),
      JSON.stringify(extractedData.certifications || []),
      JSON.stringify(normalizedSkills),
    ]);

    // 3. Upsert skills into skills & candidate_skills (case-insensitive matching)
    for (const skillName of normalizedSkills) {
      const existRes = await client.query(
        `SELECT skill_id FROM skills WHERE LOWER(skill_name) = LOWER($1) LIMIT 1;`,
        [skillName]
      );

      let skillId: number;
      if (existRes.rows.length > 0) {
        skillId = existRes.rows[0].skill_id;
      } else {
        const skillRes = await client.query(
          `INSERT INTO skills (skill_name) VALUES ($1) RETURNING skill_id;`,
          [skillName]
        );
        skillId = skillRes.rows[0].skill_id;
      }

      await client.query(
        `
        INSERT INTO candidate_skills (candidate_id, skill_id, proficiency, years_experience)
        VALUES ($1, $2, NULL, NULL)
        ON CONFLICT (candidate_id, skill_id) DO NOTHING;
        `,
        [candidateId, skillId]
      );
    }

    // 4. Clean up skills removed from THIS resume on reprocess, only if:
    //    - they were in this resume's prior extracted skills (never triggered for old [] rows),
    //    - they are not in any OTHER resume's extracted skills for this candidate, and
    //    - candidate_skills row has no manual/seeded proficiency or years_experience.
    const removedSkillsLower = prevSkillsLower.filter((s) => !newSkillsLowerSet.has(s));
    if (removedSkillsLower.length > 0) {
      const otherResumesRes = await client.query(
        `
        SELECT red.skills
        FROM resume_extracted_data red
        JOIN resumes r ON r.resume_id = red.resume_id
        WHERE r.candidate_id = $1 AND red.resume_id <> $2;
        `,
        [candidateId, resumeId]
      );

      const otherSkillsLower = new Set<string>();
      for (const row of otherResumesRes.rows) {
        if (Array.isArray(row.skills)) {
          for (const sk of row.skills) {
            const trimmed = cleanString(sk).toLowerCase();
            if (trimmed) otherSkillsLower.add(trimmed);
          }
        }
      }

      const toDeleteLower = removedSkillsLower.filter((s) => !otherSkillsLower.has(s));
      if (toDeleteLower.length > 0) {
        await client.query(
          `
          DELETE FROM candidate_skills cs
          USING skills s
          WHERE cs.skill_id = s.skill_id
            AND cs.candidate_id = $1
            AND LOWER(s.skill_name) = ANY($2::text[])
            AND cs.proficiency IS NULL
            AND cs.years_experience IS NULL;
          `,
          [candidateId, toDeleteLower]
        );
      }
    }

    await client.query('COMMIT');
    return {
      ...extractionResult.rows[0],
      skills: normalizedSkills,
    };
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[DB Save Error] saveExtractionAndSkills failed:', err);
    throw err;
  } finally {
    client.release();
  }
};
