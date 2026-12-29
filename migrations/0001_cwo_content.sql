-- Cyber World Organization public content database
-- Moodle remains separate and continues to own learner accounts, courses and enrolments.

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS divisions (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  focus TEXT NOT NULL,
  description TEXT NOT NULL,
  logo_path TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0,1)),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS learning_paths (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0,1)),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS partners (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  website_url TEXT,
  logo_path TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0,1)),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_profiles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role_title TEXT NOT NULL,
  bio TEXT,
  photo_path TEXT,
  linkedin_url TEXT,
  instagram_url TEXT,
  contact_url TEXT,
  email TEXT,
  phone TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 0 CHECK (is_published IN (0,1)),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary TEXT,
  details TEXT,
  event_date TEXT,
  event_time TEXT,
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  venue TEXT,
  format TEXT,
  registration_url TEXT,
  application_url TEXT,
  poster_path TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','cancelled','archived')),
  is_featured INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0,1)),
  is_published INTEGER NOT NULL DEFAULT 0 CHECK (is_published IN (0,1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS social_links (
  id TEXT PRIMARY KEY,
  platform TEXT NOT NULL,
  label TEXT NOT NULL,
  url TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0,1)),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS resource_links (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  label TEXT NOT NULL,
  description TEXT,
  url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0,1)),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS faqs (
  id TEXT PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0,1)),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS content_pages (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  kicker TEXT,
  body TEXT,
  content_json TEXT,
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0,1)),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_events_public_date ON events(is_published, status, event_date);
CREATE INDEX IF NOT EXISTS idx_admin_profiles_public_order ON admin_profiles(is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_divisions_public_order ON divisions(is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_partners_public_order ON partners(is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_social_links_public_order ON social_links(is_published, display_order);

INSERT OR IGNORE INTO site_settings (key, value) VALUES
  ('organization_name', 'Cyber World Organization'),
  ('tagline', 'Secure · Educate · Empower'),
  ('timezone', 'Asia/Kolkata'),
  ('content_source', 'CWO D1 public database');

INSERT OR IGNORE INTO divisions (slug, name, focus, description, display_order) VALUES
  ('cca', 'Cyber Crime Agency', 'INVESTIGATE', 'Cybercrime investigations, digital evidence awareness and responsible reporting pathways.', 1),
  ('suraksha', 'Cyber Suraksha', 'AWARENESS', 'Public cyber safety, fraud awareness and prevention education.', 2),
  ('csci', 'Cyber Security Council of India', 'COMMUNITY', 'Cybersecurity collaboration, awareness and community initiatives.', 3),
  ('nhc', 'N00B Hack3r Community', 'PRACTISE', 'Peer learning, practical challenges and beginner-friendly skill building.', 4),
  ('coders', 'Coders Flow AI', 'INNOVATE', 'Software development, AI exploration and collaborative technical projects.', 5),
  ('dfot', 'Digital Forensic Operations & Training Lab', 'FORENSICS', 'Digital-forensics methods, evidence handling, artifact awareness and documentation.', 6);

INSERT OR IGNORE INTO learning_paths (slug, title, category, description, display_order) VALUES
  ('cyber-safety', 'Cyber Safety', 'LEARN', 'Awareness, prevention and safer digital habits.', 1),
  ('security-engineering', 'Security Engineering', 'BUILD', 'Secure systems, practical learning and authorised security practice.', 2),
  ('digital-forensics', 'Digital Forensics', 'PROTECT', 'Evidence awareness, investigation methods and responsible documentation.', 3);

INSERT OR IGNORE INTO partners (slug, name, description, website_url, display_order) VALUES
  ('ncs', 'National Career Service', 'Public career and employment resources. Listing does not imply endorsement.', 'https://www.ncs.gov.in/', 1),
  ('aicte', 'AICTE', 'Technical education information and resources. Listing does not imply endorsement.', 'https://www.aicte-india.org/', 2),
  ('msme', 'Ministry of MSME', 'Enterprise and MSME ecosystem resources. Listing does not imply endorsement.', 'https://msme.gov.in/', 3),
  ('startup-india', 'Startup India / DPIIT', 'Startup and innovation ecosystem resources. Listing does not imply endorsement.', 'https://www.startupindia.gov.in/', 4);

INSERT OR IGNORE INTO events (id, slug, title, summary, details, event_date, timezone, registration_url, status, is_featured, is_published)
VALUES ('cwonexus-workshop-2027-01-14', 'cybernexus-2027', 'CYBERNEXUS | Cybersecurity Workshop 2027', 'A focused cybersecurity session exploring Breaking into AI Security, Bug Bounty Hunting and Penetration Testing. Open to beginners and cybersecurity enthusiasts.', 'Registration fee: ₹99. Please refer to the official workshop poster and registration form for seat availability and final session details.', '2027-01-14', 'Asia/Kolkata', 'https://docs.google.com/forms/d/1TB0kObg_n6lJCjvxOUzY4wIumM192huamZFO2YkbMdM/edit', 'published', 1, 1);

INSERT OR IGNORE INTO resource_links (id, category, label, description, url, display_order, is_published) VALUES
  ('national-cybercrime-portal', 'REPORTING', 'National Cyber Crime Reporting Portal', 'Official Government of India cybercrime reporting portal.', 'https://www.cybercrime.gov.in/', 1, 1),
  ('financial-cyber-fraud-helpline', 'REPORTING', 'Helpline 1930', 'Official helpline for reporting financial cyber fraud in India.', 'tel:1930', 2, 1),
  ('aicte-internship-application', 'APPLICATION', 'JOINT INTERNSHIP PROGRAM 2027 — Cyber World Organization', 'Apply through the AICTE National Internship Portal.', 'https://internship.aicte-india.org/internships/1-INTERNSHIP_17981937116b2e422f80ea5', 1, 1);

INSERT OR IGNORE INTO social_links (id, platform, label, url, display_order, is_published) VALUES
  ('instagram-cybercrimeagency', 'Instagram', 'Cyber Crime Agency', 'https://www.instagram.com/cybercrimeagency?gwpx=bWFobWJrZGxpYTh6', 1, 1),
  ('instagram-cwo', 'Instagram', 'Cyber World Organization', 'https://www.instagram.com/cyberworldorganization?jplx=MWZiYnMwM2FwMHVxbA==', 2, 1),
  ('linkedin-cyber-crime-agency', 'LinkedIn', 'Cyber Crime Agency', 'https://www.linkedin.com/company/cyber-crime-agency/', 3, 1),
  ('linkedin-cwo', 'LinkedIn', 'Cyber World Organization', 'https://www.linkedin.com/company/cyber-world-org/', 4, 1),
  ('linkedin-noob-hacker-community', 'LinkedIn', 'N00B Hacker Community', 'https://www.linkedin.com/company/n00b-hacker-community/', 5, 1),
  ('linkedin-cyber-suraksha-wing', 'LinkedIn', 'Cyber Suraksha Wing', 'https://www.linkedin.com/company/cyber-suraksha-wing/', 6, 1);

INSERT OR IGNORE INTO faqs (id, question, answer, display_order) VALUES
  ('faq-what-is-cwo', 'What is CWO?', 'Cyber World Organization is a community-oriented initiative focused on cybersecurity awareness, responsible learning, collaboration and practical exploration.', 1),
  ('faq-course-status', 'Are all courses running now?', 'A topic or learning path is not a confirmed course unless CWO has formally announced it.', 2),
  ('faq-authorised-testing', 'Can I test a real website?', 'Only when you have explicit permission and a clearly defined scope. Otherwise, use systems you own or intentionally vulnerable labs.', 3),
  ('faq-report-cybercrime', 'How do I report cybercrime in India?', 'Use the National Cyber Crime Reporting Portal at cybercrime.gov.in. For financial cyber fraud, call 1930 promptly.', 4),
  ('faq-partners', 'Do partner listings imply endorsement?', 'No. A resource listing or institutional reference does not by itself imply sponsorship, accreditation or endorsement.', 5);

INSERT OR IGNORE INTO content_pages (slug, title, kicker, body, is_published) VALUES
  ('about', 'A community built around responsible cyber knowledge.', 'ABOUT CWO', 'Cyber World Organization is a community-oriented initiative for cybersecurity awareness, ethical learning, collaboration and practical exploration.', 1),
  ('volunteer', 'Contribute to the CWO community', 'CWO / VOLUNTEER', 'Volunteer interest areas include awareness, community support, content, technical projects, event support and research. Participation details will be confirmed by CWO.', 1),
  ('contact', 'Contact Cyber World Organization', 'CWO / CONTACT', 'Official CWO administrator contact channels will be published here after verification.', 1),
  ('events', 'Events and workshops', 'CWO / EVENTS', 'CWO is building an active programme of workshops and community learning events. The next workshop is scheduled for 14 January 2027.', 1),
  ('services', 'Projects and learning pathways', 'CWO / PROJECTS & SERVICES', 'Explore the CWO learning pathways and initiatives. Availability and participation terms are subject to official announcement.', 1);
