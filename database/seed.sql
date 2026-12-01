-- database/seed.sql
-- Demonstration Seed Data for AI-Powered Smart Resume Repository
-- Includes 4 active recruiters, 10 tech jobs, 15 candidates with resumes & skills,
-- and diverse application/matching scenarios (no dummy users without data).

-- Clear existing data if re-running (respects FKs due to CASCADE)
TRUNCATE TABLE users, candidates, recruiters, skills, resumes, resume_extracted_data, jobs, candidate_skills, job_skills, applications, matches, application_status_history RESTART IDENTITY CASCADE;

-- ============================================================================
-- 1. USERS (15 Candidates + 4 Recruiters = 19 Users, all with active records)
-- ============================================================================
INSERT INTO users (name, email, password_hash, role) VALUES
('Alice Chen', 'alice.chen@example.com', '$2b$10$dummyhashpwdcandidates123456', 'candidate'),               -- user_id: 1 (candidate 1)
('Bob Martinez', 'bob.martinez@example.com', '$2b$10$dummyhashpwdcandidates123456', 'candidate'),           -- user_id: 2 (candidate 2)
('Charlie Davis', 'charlie.davis@example.com', '$2b$10$dummyhashpwdcandidates123456', 'candidate'),         -- user_id: 3 (candidate 3)
('David Kim', 'david.kim@example.com', '$2b$10$dummyhashpwdcandidates123456', 'candidate'),                 -- user_id: 4 (candidate 4)
('Emma Watson', 'emma.watson@example.com', '$2b$10$dummyhashpwdcandidates123456', 'candidate'),             -- user_id: 5 (candidate 5)
('Priya Nair', 'priya.nair@example.com', '$2b$10$dummyhashpwdcandidates123456', 'candidate'),               -- user_id: 6 (candidate 6)
('Liam O''Connor', 'liam.oconnor@example.com', '$2b$10$dummyhashpwdcandidates123456', 'candidate'),         -- user_id: 7 (candidate 7)
('Sofia Rodriguez', 'sofia.rodriguez@example.com', '$2b$10$dummyhashpwdcandidates123456', 'candidate'),     -- user_id: 8 (candidate 8)
('Ethan Brooks', 'ethan.brooks@example.com', '$2b$10$dummyhashpwdcandidates123456', 'candidate'),           -- user_id: 9 (candidate 9)
('Maya Patel', 'maya.patel@example.com', '$2b$10$dummyhashpwdcandidates123456', 'candidate'),               -- user_id: 10 (candidate 10)
('Noah Takahashi', 'noah.takahashi@example.com', '$2b$10$dummyhashpwdcandidates123456', 'candidate'),       -- user_id: 11 (candidate 11)
('Olivia Bennett', 'olivia.bennett@example.com', '$2b$10$dummyhashpwdcandidates123456', 'candidate'),       -- user_id: 12 (candidate 12)
('Lucas Fernandez', 'lucas.fernandez@example.com', '$2b$10$dummyhashpwdcandidates123456', 'candidate'),     -- user_id: 13 (candidate 13)
('Aisha Al-Mansoor', 'aisha.almansoor@example.com', '$2b$10$dummyhashpwdcandidates123456', 'candidate'),    -- user_id: 14 (candidate 14)
('Marcus Weber', 'marcus.weber@example.com', '$2b$10$dummyhashpwdcandidates123456', 'candidate'),           -- user_id: 15 (candidate 15)
('Diana Prince', 'diana.prince@techcorp.io', '$2b$10$dummyhashpwdrecruiters123456', 'recruiter'),           -- user_id: 16 (recruiter 1)
('Evan Wright', 'evan.wright@innovatellc.com', '$2b$10$dummyhashpwdrecruiters123456', 'recruiter'),         -- user_id: 17 (recruiter 2)
('Fiona Gallagher', 'fiona.g@cloudscaletech.com', '$2b$10$dummyhashpwdrecruiters123456', 'recruiter'),     -- user_id: 18 (recruiter 3)
('George Miller', 'george.m@datamindai.org', '$2b$10$dummyhashpwdrecruiters123456', 'recruiter');           -- user_id: 19 (recruiter 4)

-- ============================================================================
-- 2. CANDIDATES (15 Profiles)
-- ============================================================================
INSERT INTO candidates (user_id, phone, location, summary) VALUES
(1,  '+1-555-0101', 'New York, NY', 'Senior Backend Engineer specializing in Python, PostgreSQL, and scalable distributed systems.'),
(2,  '+1-555-0102', 'San Francisco, CA', 'Frontend UI/UX Specialist with 4+ years creating responsive applications in React and JavaScript.'),
(3,  '+1-555-0103', 'Austin, TX', 'Full-Stack & DevOps Engineer experienced in Node.js, Docker, AWS, and automated CI/CD.'),
(4,  '+1-555-0104', 'Seattle, WA', 'Machine Learning & Data Engineer with strong Python, SQL, and data pipeline optimization skills.'),
(5,  '+1-555-0105', 'Boston, MA', 'Enterprise Java Developer with 6 years building microservices and cloud solutions.'),
(6,  '+1-555-0106', 'Remote (Chicago, IL)', 'Full-Stack TypeScript Engineer with 4 years delivering production React, Node.js, and PostgreSQL web apps.'),
(7,  '+1-555-0107', 'San Francisco, CA', 'Mid-level SRE & Cloud Engineer skilled in Docker, Kubernetes, AWS, and Linux infrastructure.'),
(8,  '+1-555-0108', 'Denver, CO', 'Senior Java & Data Platform Engineer with 7 years in SQL, PostgreSQL, AWS, and containerized workloads.'),
(9,  '+1-555-0109', 'Austin, TX', 'Junior Python Backend Developer building REST APIs with FastAPI, SQL, and PostgreSQL.'),
(10, '+1-555-0110', 'Los Angeles, CA', 'Senior Frontend Architect focused on React, TypeScript, modern CSS, and accessible design systems.'),
(11, '+1-555-0111', 'Seattle, WA', 'Data & Backend Engineer with 5 years in Python, PostgreSQL, AWS, Docker, and applied ML pipelines.'),
(12, '+1-555-0112', 'New York, NY', 'Principal Cloud & Data Architect with 8 years across Python, Kubernetes, Redis, PostgreSQL, and AWS.'),
(13, '+1-555-0113', 'Miami, FL', 'MERN Full-Stack Developer experienced in React, Node.js, JavaScript, and MongoDB.'),
(14, '+1-555-0114', 'Boston, MA', 'Applied ML Researcher specializing in Python NLP models, predictive analytics, and SQL data prep.'),
(15, '+1-555-0115', 'San Jose, CA', 'Low-Latency C++ Systems Engineer with 6 years in Linux kernel tuning, concurrency, and Docker.');

-- ============================================================================
-- 3. RECRUITERS (4 Active Recruiters — each owns multiple jobs)
-- ============================================================================
INSERT INTO recruiters (user_id, company_name, designation) VALUES
(16, 'TechCorp Systems', 'Lead Technical Recruiter'),        -- recruiter_id: 1 (Diana)
(17, 'Innovate LLC', 'Head of Talent Acquisition'),          -- recruiter_id: 2 (Evan)
(18, 'CloudScale Technologies', 'Senior Technical Sourcer'), -- recruiter_id: 3 (Fiona)
(19, 'DataMind AI Labs', 'Director of Engineering Talent');  -- recruiter_id: 4 (George)

-- ============================================================================
-- 4. SKILLS (20 Standard Tech Skills Across Categories)
-- ============================================================================
INSERT INTO skills (skill_name, category) VALUES
('Python', 'Programming Language'),      -- skill_id: 1
('SQL', 'Database'),                     -- skill_id: 2
('React', 'Frontend Framework'),         -- skill_id: 3
('Node.js', 'Backend Framework'),        -- skill_id: 4
('Docker', 'DevOps'),                    -- skill_id: 5
('Java', 'Programming Language'),        -- skill_id: 6
('C++', 'Programming Language'),         -- skill_id: 7
('PostgreSQL', 'Database'),              -- skill_id: 8
('JavaScript', 'Programming Language'),  -- skill_id: 9
('Git', 'Tools'),                        -- skill_id: 10
('Machine Learning', 'Data Science'),    -- skill_id: 11
('AWS', 'Cloud & DevOps'),               -- skill_id: 12
('HTML', 'Frontend'),                    -- skill_id: 13
('CSS', 'Frontend'),                     -- skill_id: 14
('MongoDB', 'Database'),                 -- skill_id: 15
('TypeScript', 'Programming Language'),  -- skill_id: 16
('Kubernetes', 'DevOps'),                -- skill_id: 17
('FastAPI', 'Backend Framework'),        -- skill_id: 18
('Redis', 'Database'),                   -- skill_id: 19
('Linux', 'Operating Systems');          -- skill_id: 20

-- ============================================================================
-- 5. CANDIDATE_SKILLS (Mapped for all 15 Candidates)
-- ============================================================================
-- Candidate 1: Alice (Backend Specialist)
INSERT INTO candidate_skills (candidate_id, skill_id, proficiency, years_experience) VALUES
(1, 1, 'expert', 5.0),
(1, 2, 'expert', 4.5),
(1, 4, 'intermediate', 2.5),
(1, 8, 'expert', 5.0),
(1, 10, 'advanced', 4.0);

-- Candidate 2: Bob (Frontend Specialist)
INSERT INTO candidate_skills (candidate_id, skill_id, proficiency, years_experience) VALUES
(2, 3, 'expert', 4.0),
(2, 9, 'expert', 4.5),
(2, 10, 'advanced', 3.5),
(2, 4, 'beginner', 1.0);

-- Candidate 3: Charlie (Full-Stack / DevOps)
INSERT INTO candidate_skills (candidate_id, skill_id, proficiency, years_experience) VALUES
(3, 1, 'advanced', 3.0),
(3, 3, 'intermediate', 2.0),
(3, 4, 'advanced', 3.5),
(3, 5, 'expert', 4.0),
(3, 10, 'expert', 5.0),
(3, 12, 'advanced', 3.0);

-- Candidate 4: David (Data & ML Engineer)
INSERT INTO candidate_skills (candidate_id, skill_id, proficiency, years_experience) VALUES
(4, 1, 'expert', 4.5),
(4, 2, 'advanced', 4.0),
(4, 8, 'advanced', 3.0),
(4, 11, 'expert', 4.0),
(4, 10, 'advanced', 3.5);

-- Candidate 5: Emma (Enterprise Java & Cloud)
INSERT INTO candidate_skills (candidate_id, skill_id, proficiency, years_experience) VALUES
(5, 6, 'expert', 6.0),
(5, 2, 'advanced', 4.0),
(5, 5, 'intermediate', 2.5),
(5, 12, 'advanced', 3.5),
(5, 10, 'advanced', 5.0);

-- Candidate 6: Priya Nair (100% Match for Full-Stack TypeScript Engineer)
INSERT INTO candidate_skills (candidate_id, skill_id, proficiency, years_experience) VALUES
(6, 3, 'expert', 4.0),       -- React
(6, 4, 'expert', 4.0),       -- Node.js
(6, 16, 'expert', 3.5),      -- TypeScript
(6, 8, 'advanced', 3.5),     -- PostgreSQL
(6, 5, 'intermediate', 2.5), -- Docker
(6, 10, 'expert', 5.0),      -- Git
(6, 9, 'expert', 4.5);       -- JavaScript

-- Candidate 7: Liam O'Connor (100% Skill Match, Under-Experienced for 5y SRE role)
INSERT INTO candidate_skills (candidate_id, skill_id, proficiency, years_experience) VALUES
(7, 5, 'intermediate', 2.0),  -- Docker
(7, 17, 'intermediate', 1.5), -- Kubernetes
(7, 12, 'intermediate', 2.0), -- AWS
(7, 20, 'intermediate', 2.5), -- Linux
(7, 10, 'advanced', 2.5);     -- Git

-- Candidate 8: Sofia Rodriguez (High Experience 7y, Partial Skill Match for Data Architect)
INSERT INTO candidate_skills (candidate_id, skill_id, proficiency, years_experience) VALUES
(8, 6, 'expert', 7.0),       -- Java
(8, 2, 'expert', 7.0),       -- SQL
(8, 8, 'expert', 6.0),       -- PostgreSQL
(8, 12, 'advanced', 5.0),    -- AWS
(8, 5, 'advanced', 4.0);     -- Docker

-- Candidate 9: Ethan Brooks (Junior Entry-Level Match for 1y FastAPI role)
INSERT INTO candidate_skills (candidate_id, skill_id, proficiency, years_experience) VALUES
(9, 1, 'intermediate', 1.5), -- Python
(9, 18, 'intermediate', 1.0),-- FastAPI
(9, 2, 'intermediate', 1.0), -- SQL
(9, 8, 'beginner', 0.5),     -- PostgreSQL
(9, 10, 'intermediate', 1.5);-- Git

-- Candidate 10: Maya Patel (Pure Frontend — 0% match on Backend/SRE, 100% on Frontend)
INSERT INTO candidate_skills (candidate_id, skill_id, proficiency, years_experience) VALUES
(10, 3, 'expert', 5.0),      -- React
(10, 9, 'expert', 5.0),      -- JavaScript
(10, 16, 'expert', 4.0),     -- TypeScript
(10, 13, 'expert', 5.0),     -- HTML
(10, 14, 'expert', 5.0),     -- CSS
(10, 10, 'advanced', 4.5);   -- Git

-- Candidate 11: Noah Takahashi (Missing only 1 required skill: Redis, on Data Platform Architect)
INSERT INTO candidate_skills (candidate_id, skill_id, proficiency, years_experience) VALUES
(11, 1, 'expert', 5.0),      -- Python
(11, 2, 'advanced', 4.0),    -- SQL
(11, 8, 'advanced', 4.0),    -- PostgreSQL
(11, 12, 'advanced', 3.5),   -- AWS
(11, 5, 'advanced', 3.0),    -- Docker
(11, 11, 'intermediate', 3.0);-- Machine Learning

-- Candidate 12: Olivia Bennett (Overqualified Principal Architect — Top #1 across Cloud/Data jobs)
INSERT INTO candidate_skills (candidate_id, skill_id, proficiency, years_experience) VALUES
(12, 1, 'expert', 8.0),      -- Python
(12, 2, 'expert', 8.0),      -- SQL
(12, 8, 'expert', 7.0),      -- PostgreSQL
(12, 12, 'expert', 7.0),     -- AWS
(12, 19, 'expert', 5.0),     -- Redis
(12, 5, 'expert', 6.5),      -- Docker
(12, 17, 'expert', 5.5),     -- Kubernetes
(12, 20, 'expert', 8.0),     -- Linux
(12, 10, 'expert', 8.0);     -- Git

-- Candidate 13: Lucas Fernandez (MERN Stack — SQL/TypeScript gap on Full-Stack TS job)
INSERT INTO candidate_skills (candidate_id, skill_id, proficiency, years_experience) VALUES
(13, 3, 'advanced', 3.0),    -- React
(13, 4, 'advanced', 3.5),    -- Node.js
(13, 9, 'expert', 4.0),      -- JavaScript
(13, 15, 'advanced', 3.5),   -- MongoDB
(13, 10, 'advanced', 3.0);   -- Git

-- Candidate 14: Aisha Al-Mansoor (ML Researcher — Strong ML/Python, no infra/FastAPI)
INSERT INTO candidate_skills (candidate_id, skill_id, proficiency, years_experience) VALUES
(14, 1, 'expert', 4.5),      -- Python
(14, 11, 'expert', 4.0),     -- Machine Learning
(14, 2, 'intermediate', 2.0),-- SQL
(14, 10, 'advanced', 3.0);   -- Git

-- Candidate 15: Marcus Weber (Systems & C++ Performance Specialist)
INSERT INTO candidate_skills (candidate_id, skill_id, proficiency, years_experience) VALUES
(15, 7, 'expert', 6.0),      -- C++
(15, 20, 'expert', 5.0),     -- Linux
(15, 10, 'expert', 5.0),     -- Git
(15, 5, 'intermediate', 2.0),-- Docker
(15, 1, 'intermediate', 2.0);-- Python

-- ============================================================================
-- 6. RESUMES (15 Resumes, 1 per Candidate)
-- ============================================================================
INSERT INTO resumes (candidate_id, file_name, file_url, raw_text) VALUES
(1, 'alice_backend_resume.pdf', 'https://storage.example.com/resumes/alice_backend.pdf',
 'Alice Chen - Senior Backend Engineer. 5 years of experience building Python APIs, PostgreSQL databases, and high-throughput microservices.'),
(2, 'bob_frontend_resume.pdf', 'https://storage.example.com/resumes/bob_frontend.pdf',
 'Bob Martinez - Frontend Developer. 4 years of expertise in React, JavaScript, CSS animations, and modern UI engineering.'),
(3, 'charlie_devops_resume.pdf', 'https://storage.example.com/resumes/charlie_devops.pdf',
 'Charlie Davis - Full-Stack & DevOps Engineer. Proficient in Node.js, Docker containers, AWS infrastructure, and CI/CD pipelines.'),
(4, 'david_ai_resume.pdf', 'https://storage.example.com/resumes/david_ai.pdf',
 'David Kim - AI & Machine Learning Engineer. 4 years working with Python, ML models, feature engineering, SQL analytics, and PostgreSQL.'),
(5, 'emma_java_resume.pdf', 'https://storage.example.com/resumes/emma_java.pdf',
 'Emma Watson - Senior Java Developer. 6 years experience in Spring Boot microservices, SQL databases, Docker, and AWS cloud architectures.'),
(6, 'priya_fullstack_ts_resume.pdf', 'https://storage.example.com/resumes/priya_nair.pdf',
 'Priya Nair - Full-Stack TypeScript Engineer. 4 years building end-to-end SaaS platforms with React, Node.js, TypeScript, PostgreSQL, Docker, and Git.'),
(7, 'liam_sre_resume.pdf', 'https://storage.example.com/resumes/liam_oconnor.pdf',
 'Liam O''Connor - Cloud & Site Reliability Engineer. 2.5 years automating deployments using Docker, Kubernetes, AWS EKS, Linux, and GitOps workflows.'),
(8, 'sofia_data_platform_resume.pdf', 'https://storage.example.com/resumes/sofia_rodriguez.pdf',
 'Sofia Rodriguez - Senior Data Platform Engineer. 7 years architecting Java data pipelines, PostgreSQL clusters, SQL warehouses, AWS, and Docker.'),
(9, 'ethan_python_jr_resume.pdf', 'https://storage.example.com/resumes/ethan_brooks.pdf',
 'Ethan Brooks - Junior Python Developer. 1.5 years developing asynchronous REST APIs in Python and FastAPI backed by SQL and PostgreSQL.'),
(10, 'maya_frontend_arch_resume.pdf', 'https://storage.example.com/resumes/maya_patel.pdf',
 'Maya Patel - Principal UI Architect. 5 years crafting design systems and accessible web apps using React, TypeScript, JavaScript, HTML, CSS, and Git.'),
(11, 'noah_backend_ml_resume.pdf', 'https://storage.example.com/resumes/noah_takahashi.pdf',
 'Noah Takahashi - Senior Data & Backend Engineer. 5 years with Python, PostgreSQL, SQL optimization, AWS cloud services, Docker, and Machine Learning.'),
(12, 'olivia_principal_arch_resume.pdf', 'https://storage.example.com/resumes/olivia_bennett.pdf',
 'Olivia Bennett - Principal Cloud & Data Architect. 8 years designing distributed systems on AWS, Kubernetes, Docker, Linux, Python, PostgreSQL, and Redis.'),
(13, 'lucas_mern_resume.pdf', 'https://storage.example.com/resumes/lucas_fernandez.pdf',
 'Lucas Fernandez - Full-Stack MERN Developer. 3.5 years creating responsive web applications using React, Node.js, JavaScript, MongoDB, and Git.'),
(14, 'aisha_ml_research_resume.pdf', 'https://storage.example.com/resumes/aisha_almansoor.pdf',
 'Aisha Al-Mansoor - Machine Learning Researcher. 4.5 years training deep learning & NLP models in Python with SQL feature stores and reproducible Git workflows.'),
(15, 'marcus_cpp_systems_resume.pdf', 'https://storage.example.com/resumes/marcus_weber.pdf',
 'Marcus Weber - C++ Systems Performance Engineer. 6 years building high-frequency trading engines in C++ on Linux with Docker and Git.');

-- ============================================================================
-- 7. RESUME_EXTRACTED_DATA (15 Structured AI-Parsed Resumes with JSONB)
-- ============================================================================
INSERT INTO resume_extracted_data (resume_id, education, experience, projects, certifications) VALUES
(1,
 '[{"degree": "B.S. in Computer Science", "institution": "Columbia University", "start_year": 2015, "end_year": 2019}]'::jsonb,
 '[{"role": "Senior Backend Engineer", "company": "DataSys Global", "years": 3}, {"role": "Software Developer", "company": "FinTech Core", "years": 2}]'::jsonb,
 '[{"name": "Distributed Cache Engine", "description": "High throughput caching layer with Python & Redis"}]'::jsonb,
 '[{"name": "PostgreSQL Certified Professional"}]'::jsonb
),
(2,
 '[{"degree": "B.A. in Digital Arts & Design", "institution": "UC Berkeley", "start_year": 2016, "end_year": 2020}]'::jsonb,
 '[{"role": "Lead UI Developer", "company": "PixelCraft Media", "years": 4}]'::jsonb,
 '[{"name": "Interactive Analytics Dashboard", "description": "React-based real-time telemetry dashboard"}]'::jsonb,
 '[{"name": "Meta Certified Front-End Developer"}]'::jsonb
),
(3,
 '[{"degree": "B.S. in Software Engineering", "institution": "UT Austin", "start_year": 2017, "end_year": 2021}]'::jsonb,
 '[{"role": "DevOps Engineer", "company": "CloudFlow Networks", "years": 4}]'::jsonb,
 '[{"name": "Automated Multi-Cloud Deployer", "description": "Terraform and Docker based pipeline"}]'::jsonb,
 '[{"name": "AWS Certified Solutions Architect"}]'::jsonb
),
(4,
 '[{"degree": "M.S. in Data Science", "institution": "University of Washington", "start_year": 2018, "end_year": 2020}]'::jsonb,
 '[{"role": "Machine Learning Engineer", "company": "VisionAI Lab", "years": 4}]'::jsonb,
 '[{"name": "Semantic Resume Ranker", "description": "NLP pipeline using embeddings and vector search"}]'::jsonb,
 '[{"name": "TensorFlow Developer Certificate"}]'::jsonb
),
(5,
 '[{"degree": "B.S. in Information Systems", "institution": "Boston University", "start_year": 2014, "end_year": 2018}]'::jsonb,
 '[{"role": "Senior Java Consultant", "company": "Apex Enterprise", "years": 6}]'::jsonb,
 '[{"name": "Banking Transaction Gateway", "description": "High-resilience microservices in Java & Spring Boot"}]'::jsonb,
 '[{"name": "Oracle Certified Java Professional"}]'::jsonb
),
(6,
 '[{"degree": "B.S. in Computer Science", "institution": "University of Illinois", "start_year": 2018, "end_year": 2022}]'::jsonb,
 '[{"role": "Full-Stack Engineer", "company": "Veloce SaaS", "years": 4}]'::jsonb,
 '[{"name": "Multi-Tenant Billing Portal", "description": "TypeScript React + Node.js + PostgreSQL subscription engine"}]'::jsonb,
 '[{"name": "AWS Certified Developer Associate"}]'::jsonb
),
(7,
 '[{"degree": "B.S. in Network Engineering", "institution": "San Jose State University", "start_year": 2020, "end_year": 2024}]'::jsonb,
 '[{"role": "Site Reliability Engineer", "company": "Nimbus Cloud", "years": 2.5}]'::jsonb,
 '[{"name": "Zero-Downtime EKS Cluster", "description": "Kubernetes GitOps deployment with Prometheus alerts"}]'::jsonb,
 '[{"name": "Certified Kubernetes Administrator (CKA)"}]'::jsonb
),
(8,
 '[{"degree": "M.S. in Distributed Computing", "institution": "Georgia Tech", "start_year": 2015, "end_year": 2017}]'::jsonb,
 '[{"role": "Staff Data Engineer", "company": "Pulse Analytics", "years": 7}]'::jsonb,
 '[{"name": "Petabyte ETL Warehouse", "description": "Java & PostgreSQL streaming ingestion pipeline on AWS"}]'::jsonb,
 '[{"name": "AWS Certified Data Engineer"}]'::jsonb
),
(9,
 '[{"degree": "B.S. in Software Development", "institution": "Texas A&M University", "start_year": 2021, "end_year": 2025}]'::jsonb,
 '[{"role": "Junior Backend Developer", "company": "LaunchPad Labs", "years": 1.5}]'::jsonb,
 '[{"name": "FastAPI Job Board API", "description": "Async Python microservice with PostgreSQL & OpenAPI docs"}]'::jsonb,
 '[{"name": "Python Institute PCAP"}]'::jsonb
),
(10,
 '[{"degree": "B.F.A. in Interaction Design", "institution": "UCLA", "start_year": 2017, "end_year": 2021}]'::jsonb,
 '[{"role": "Senior Frontend Architect", "company": "DesignGrid Studio", "years": 5}]'::jsonb,
 '[{"name": "Component UI Kit", "description": "Accessible React + TypeScript + Tailwind component library"}]'::jsonb,
 '[{"name": "W3C Web Accessibility Specialist"}]'::jsonb
),
(11,
 '[{"degree": "M.S. in Computer Engineering", "institution": "Carnegie Mellon University", "start_year": 2019, "end_year": 2021}]'::jsonb,
 '[{"role": "Senior Backend & ML Engineer", "company": "StreamLogic", "years": 5}]'::jsonb,
 '[{"name": "Real-Time Fraud Scorer", "description": "Python ML scoring service backed by PostgreSQL & Docker"}]'::jsonb,
 '[{"name": "AWS Certified Machine Learning Specialty"}]'::jsonb
),
(12,
 '[{"degree": "M.S. in Computer Science", "institution": "Stanford University", "start_year": 2014, "end_year": 2016}]'::jsonb,
 '[{"role": "Principal Cloud Architect", "company": "Hyperion Systems", "years": 8}]'::jsonb,
 '[{"name": "Global Redis & Postgres Mesh", "description": "Multi-region Kubernetes platform serving 100k RPS"}]'::jsonb,
 '[{"name": "AWS Certified Solutions Architect Professional"}]'::jsonb
),
(13,
 '[{"degree": "B.S. in Information Technology", "institution": "Florida International University", "start_year": 2019, "end_year": 2023}]'::jsonb,
 '[{"role": "Full-Stack Developer", "company": "Coastal Digital", "years": 3.5}]'::jsonb,
 '[{"name": "E-Commerce Storefront", "description": "MERN stack checkout and inventory tracker"}]'::jsonb,
 '[{"name": "MongoDB Certified Developer"}]'::jsonb
),
(14,
 '[{"degree": "Ph.D. in Machine Learning", "institution": "MIT", "start_year": 2018, "end_year": 2022}]'::jsonb,
 '[{"role": "Applied AI Scientist", "company": "Lexicon Research", "years": 4.5}]'::jsonb,
 '[{"name": "Transformer Skill Extractor", "description": "Custom NER pipeline in Python for technical documents"}]'::jsonb,
 '[{"name": "DeepLearning.AI NLP Specialization"}]'::jsonb
),
(15,
 '[{"degree": "M.S. in Systems Engineering", "institution": "ETH Zurich", "start_year": 2016, "end_year": 2018}]'::jsonb,
 '[{"role": "Senior C++ Systems Engineer", "company": "QuantCore Tech", "years": 6}]'::jsonb,
 '[{"name": "Lock-Free Order Router", "description": "Sub-microsecond C++20 networking engine on Linux"}]'::jsonb,
 '[{"name": "Linux Foundation Certified System Administrator"}]'::jsonb
);

-- ============================================================================
-- 8. JOBS (10 Diverse Tech Job Postings Across 4 Active Recruiters)
-- ============================================================================
INSERT INTO jobs (recruiter_id, title, description, location, experience_required, status) VALUES
(1, 'Senior Backend Developer', 'Looking for an experienced backend developer with deep Python and database architecture skills.', 'Remote', 4.0, 'open'),                         -- job_id: 1
(1, 'Frontend UI Specialist', 'Join our design system team to build state-of-the-art React and JavaScript user interfaces.', 'New York, NY', 3.0, 'open'),            -- job_id: 2
(2, 'DevOps & Cloud Engineer', 'Seeking a Docker and AWS specialist to manage CI/CD automation and container orchestration.', 'Austin, TX', 3.0, 'open'),            -- job_id: 3
(4, 'AI / Machine Learning Engineer', 'Build and deploy predictive ML models and data analysis pipelines using Python and SQL.', 'Seattle, WA', 3.5, 'open'),       -- job_id: 4
(3, 'Enterprise Java Cloud Engineer', 'Develop high-performance Spring Boot microservices deployed on AWS cloud.', 'Boston, MA', 4.0, 'open'),                       -- job_id: 5
(1, 'Full-Stack TypeScript Engineer', 'Build modern end-to-end web applications using React, Node.js, TypeScript, and PostgreSQL.', 'Remote', 3.0, 'open'),        -- job_id: 6
(2, 'Kubernetes & Site Reliability Engineer', 'Own production Kubernetes clusters, AWS reliability, Linux tuning, and CI/CD pipelines.', 'San Francisco, CA', 5.0, 'open'), -- job_id: 7
(3, 'Junior Python & FastAPI Developer', 'Develop clean REST APIs in Python/FastAPI with SQL data persistence and automated tests.', 'Austin, TX', 1.0, 'open'),   -- job_id: 8
(4, 'Data Platform & Backend Architect', 'Architect scalable Python data pipelines, PostgreSQL storage, Redis caching, and AWS infra.', 'Seattle, WA', 6.0, 'open'),-- job_id: 9
(2, 'Systems & C++ Performance Engineer', 'Optimize low-latency Linux services in C++ with containerized benchmarking.', 'New York, NY', 4.0, 'open');              -- job_id: 10 (closed after historical apps)

-- ============================================================================
-- 9. JOB_SKILLS (Required and Optional Skills for All 10 Jobs)
-- ============================================================================
-- Job 1: Senior Backend Developer
INSERT INTO job_skills (job_id, skill_id, is_required, minimum_experience) VALUES
(1, 1, TRUE, 4.0),   -- Python
(1, 2, TRUE, 3.0),   -- SQL
(1, 8, FALSE, 2.0),  -- PostgreSQL
(1, 10, FALSE, 2.0); -- Git

-- Job 2: Frontend UI Specialist
INSERT INTO job_skills (job_id, skill_id, is_required, minimum_experience) VALUES
(2, 3, TRUE, 3.0),   -- React
(2, 9, TRUE, 3.0),   -- JavaScript
(2, 10, FALSE, 1.5); -- Git

-- Job 3: DevOps & Cloud Engineer
INSERT INTO job_skills (job_id, skill_id, is_required, minimum_experience) VALUES
(3, 5, TRUE, 3.0),   -- Docker
(3, 12, TRUE, 2.5),  -- AWS
(3, 10, TRUE, 2.0),  -- Git
(3, 4, FALSE, 1.5);  -- Node.js

-- Job 4: AI / Machine Learning Engineer
INSERT INTO job_skills (job_id, skill_id, is_required, minimum_experience) VALUES
(4, 1, TRUE, 3.5),   -- Python
(4, 11, TRUE, 3.0),  -- Machine Learning
(4, 2, TRUE, 2.5),   -- SQL
(4, 8, FALSE, 2.0);  -- PostgreSQL

-- Job 5: Enterprise Java Cloud Engineer
INSERT INTO job_skills (job_id, skill_id, is_required, minimum_experience) VALUES
(5, 6, TRUE, 4.0),   -- Java
(5, 2, TRUE, 3.0),   -- SQL
(5, 12, FALSE, 2.0), -- AWS
(5, 5, FALSE, 2.0);  -- Docker

-- Job 6: Full-Stack TypeScript Engineer
INSERT INTO job_skills (job_id, skill_id, is_required, minimum_experience) VALUES
(6, 3, TRUE, 3.0),   -- React
(6, 4, TRUE, 3.0),   -- Node.js
(6, 16, TRUE, 2.5),  -- TypeScript
(6, 8, TRUE, 2.0),   -- PostgreSQL
(6, 5, FALSE, 1.5),  -- Docker
(6, 10, FALSE, 2.0); -- Git

-- Job 7: Kubernetes & Site Reliability Engineer
INSERT INTO job_skills (job_id, skill_id, is_required, minimum_experience) VALUES
(7, 5, TRUE, 4.0),   -- Docker
(7, 17, TRUE, 4.0),  -- Kubernetes
(7, 12, TRUE, 4.0),  -- AWS
(7, 20, TRUE, 4.0),  -- Linux
(7, 1, FALSE, 2.0),  -- Python
(7, 10, FALSE, 2.0); -- Git

-- Job 8: Junior Python & FastAPI Developer
INSERT INTO job_skills (job_id, skill_id, is_required, minimum_experience) VALUES
(8, 1, TRUE, 1.0),   -- Python
(8, 18, TRUE, 1.0),  -- FastAPI
(8, 2, TRUE, 1.0),   -- SQL
(8, 8, FALSE, 0.5),  -- PostgreSQL
(8, 10, FALSE, 1.0); -- Git

-- Job 9: Data Platform & Backend Architect
INSERT INTO job_skills (job_id, skill_id, is_required, minimum_experience) VALUES
(9, 1, TRUE, 5.0),   -- Python
(9, 8, TRUE, 5.0),   -- PostgreSQL
(9, 2, TRUE, 5.0),   -- SQL
(9, 12, TRUE, 4.0),  -- AWS
(9, 19, TRUE, 3.0),  -- Redis
(9, 5, FALSE, 3.0),  -- Docker
(9, 11, FALSE, 2.0); -- Machine Learning

-- Job 10: Systems & C++ Performance Engineer
INSERT INTO job_skills (job_id, skill_id, is_required, minimum_experience) VALUES
(10, 7, TRUE, 4.0),  -- C++
(10, 20, TRUE, 3.0), -- Linux
(10, 10, TRUE, 3.0), -- Git
(10, 1, FALSE, 1.5), -- Python
(10, 5, FALSE, 1.5); -- Docker

-- ============================================================================
-- 10. APPLICATIONS (Diverse Scenarios Across All 10 Jobs)
-- ============================================================================
INSERT INTO applications (candidate_id, job_id, status, applied_at) VALUES
(1,  1,  'shortlisted', NOW() - INTERVAL '4 days'), -- Alice -> Senior Backend Developer
(2,  2,  'applied',     NOW() - INTERVAL '3 days'), -- Bob -> Frontend UI Specialist
(3,  3,  'applied',     NOW() - INTERVAL '2 days'), -- Charlie -> DevOps Engineer
(4,  4,  'hired',       NOW() - INTERVAL '6 days'), -- David -> AI/ML Engineer
(5,  5,  'applied',     NOW() - INTERVAL '1 day'),  -- Emma -> Enterprise Java Engineer
(3,  1,  'rejected',    NOW() - INTERVAL '5 days'), -- Charlie -> Senior Backend Developer (Rejected)
(6,  6,  'shortlisted', NOW() - INTERVAL '3 days'), -- Priya -> Full-Stack TS (100% match)
(13, 6,  'applied',     NOW() - INTERVAL '2 days'), -- Lucas -> Full-Stack TS (MERN stack gap: 50% skill)
(2,  6,  'applied',     NOW() - INTERVAL '1 day'),  -- Bob -> Full-Stack TS (Missing TS & Postgres)
(12, 7,  'shortlisted', NOW() - INTERVAL '4 days'), -- Olivia -> SRE (100% skill + 8y exp)
(7,  7,  'applied',     NOW() - INTERVAL '2 days'), -- Liam -> SRE (100% skill, 2.5y vs 5y exp gap)
(10, 7,  'rejected',    NOW() - INTERVAL '3 days'), -- Maya -> SRE (0% match — wrong stack)
(9,  8,  'hired',       NOW() - INTERVAL '4 days'), -- Ethan -> Junior Python FastAPI (100% entry-level match)
(14, 8,  'applied',     NOW() - INTERVAL '2 days'), -- Aisha -> Junior Python FastAPI (Missing FastAPI)
(12, 9,  'shortlisted', NOW() - INTERVAL '5 days'), -- Olivia -> Data Platform Architect (100% match)
(11, 9,  'applied',     NOW() - INTERVAL '3 days'), -- Noah -> Data Platform Architect (80% skill — missing Redis)
(8,  9,  'applied',     NOW() - INTERVAL '2 days'), -- Sofia -> Data Platform Architect (60% skill, 7y exp)
(14, 4,  'shortlisted', NOW() - INTERVAL '4 days'), -- Aisha -> AI/ML Engineer (100% skill + 4.5y exp)
(10, 2,  'shortlisted', NOW() - INTERVAL '2 days'), -- Maya -> Frontend UI Specialist (100% match)
(15, 10, 'hired',       NOW() - INTERVAL '7 days'), -- Marcus -> Systems C++ Engineer (100% match before closing)
(9,  10, 'rejected',    NOW() - INTERVAL '6 days'); -- Ethan -> Systems C++ Engineer (Missing C++/Linux)

-- Close Job 10 after historical applications were recorded (demonstrates closed job state & trigger)
UPDATE jobs SET status = 'closed' WHERE job_id = 10;

-- ============================================================================
-- 11. MATCHES (Snapshot Match Records for Key Scenarios)
-- ============================================================================
INSERT INTO matches (candidate_id, job_id, skill_score, semantic_score, experience_score, final_score, matched_at) VALUES
(1,  1,  100.00, 92.50, 100.00, 97.75, NOW() - INTERVAL '4 days'),
(2,  2,  100.00, 89.00, 100.00, 96.70, NOW() - INTERVAL '3 days'),
(3,  3,  100.00, 94.00, 100.00, 98.20, NOW() - INTERVAL '2 days'),
(4,  4,  100.00, 96.00, 100.00, 98.80, NOW() - INTERVAL '6 days'),
(5,  5,  100.00, 91.00, 100.00, 97.30, NOW() - INTERVAL '1 day'),
(6,  6,  100.00, 95.00, 100.00, 98.50, NOW() - INTERVAL '3 days'),
(13, 6,  50.00,  72.00, 100.00, 66.60, NOW() - INTERVAL '2 days'),
(7,  7,  100.00, 88.00, 50.00,  86.40, NOW() - INTERVAL '2 days'),
(12, 7,  100.00, 95.50, 100.00, 98.65, NOW() - INTERVAL '4 days'),
(9,  8,  100.00, 91.00, 100.00, 97.30, NOW() - INTERVAL '4 days'),
(11, 9,  80.00,  86.00, 83.33,  82.47, NOW() - INTERVAL '3 days'),
(8,  9,  60.00,  80.00, 100.00, 74.00, NOW() - INTERVAL '2 days'),
(12, 9,  100.00, 96.50, 100.00, 98.95, NOW() - INTERVAL '5 days'),
(15, 10, 100.00, 94.00, 100.00, 98.20, NOW() - INTERVAL '7 days');

-- ============================================================================
-- 12. APPLICATION_STATUS_HISTORY (Audit Trail Records)
-- ============================================================================
INSERT INTO application_status_history (application_id, old_status, new_status, changed_at) VALUES
(1,  'applied',     'shortlisted', NOW() - INTERVAL '2 days'),
(4,  'applied',     'shortlisted', NOW() - INTERVAL '4 days'),
(4,  'shortlisted', 'hired',       NOW() - INTERVAL '1 day'),
(6,  'applied',     'rejected',    NOW() - INTERVAL '3 days'),
(7,  'applied',     'shortlisted', NOW() - INTERVAL '1 day'),
(10, 'applied',     'shortlisted', NOW() - INTERVAL '2 days'),
(12, 'applied',     'rejected',    NOW() - INTERVAL '2 days'),
(13, 'applied',     'shortlisted', NOW() - INTERVAL '2 days'),
(13, 'shortlisted', 'hired',       NOW() - INTERVAL '1 day'),
(15, 'applied',     'shortlisted', NOW() - INTERVAL '3 days'),
(18, 'applied',     'shortlisted', NOW() - INTERVAL '2 days'),
(19, 'applied',     'shortlisted', NOW() - INTERVAL '1 day'),
(20, 'applied',     'shortlisted', NOW() - INTERVAL '5 days'),
(20, 'shortlisted', 'hired',       NOW() - INTERVAL '3 days'),
(21, 'applied',     'rejected',    NOW() - INTERVAL '4 days');
