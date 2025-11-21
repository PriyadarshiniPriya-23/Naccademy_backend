-- Migration: Add defects table for bug tracking

BEGIN;

-- ============================================================================
-- Defects/Bugs table
-- ============================================================================
CREATE TABLE IF NOT EXISTS defects (
  id                  SERIAL PRIMARY KEY,
  defect_id           VARCHAR(50) UNIQUE NOT NULL,
  project_id          INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  module_id           INTEGER REFERENCES modules(id) ON DELETE SET NULL,
  testcase_id         INTEGER REFERENCES testcases(id) ON DELETE SET NULL,
  
  -- Basic Information
  summary             TEXT NOT NULL,
  description         TEXT,
  
  -- Severity & Priority
  severity            VARCHAR(20) NOT NULL DEFAULT 'S3', -- S1=Blocker, S2=Critical, S3=Major, S4=Minor
  priority            VARCHAR(20) NOT NULL DEFAULT 'P2', -- P1=Critical, P2=High, P3=Medium, P4=Low
  
  -- Status
  status              VARCHAR(50) NOT NULL DEFAULT 'Open', -- Open, In Progress, Ready to Test, Reopen, Closed
  
  -- User Assignment
  reported_by         INTEGER REFERENCES users(id) ON DELETE SET NULL,
  assigned_to         INTEGER REFERENCES users(id) ON DELETE SET NULL,
  
  -- Environment Details
  platform_type       VARCHAR(50), -- Web, Mobile
  os                  VARCHAR(50), -- Windows, Linux, Mac, Ubuntu
  browser_info        VARCHAR(200), -- e.g., Chrome 120, Firefox 115, Safari 17
  environment         VARCHAR(50), -- Production, Staging, Development
  application_url     TEXT,
  
  -- Defect Details
  steps_to_reproduce  TEXT,
  actual_result       TEXT,
  expected_result     TEXT,
  
  -- Media Attachments
  defect_video_url    TEXT, -- Google Drive link for video
  screenshots         JSONB, -- Array of screenshot URLs with metadata
  
  -- Additional Metadata
  build_version       VARCHAR(100),
  additional_notes    TEXT,
  root_cause          TEXT,
  resolution_notes    TEXT,
  
  -- Timestamps
  reported_date       DATE DEFAULT CURRENT_DATE,
  resolved_date       DATE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- Create indexes for defects
-- ============================================================================
CREATE INDEX idx_defects_project_id ON defects (project_id);
CREATE INDEX idx_defects_module_id ON defects (module_id);
CREATE INDEX idx_defects_testcase_id ON defects (testcase_id);
CREATE INDEX idx_defects_status ON defects (status);
CREATE INDEX idx_defects_severity ON defects (severity);
CREATE INDEX idx_defects_priority ON defects (priority);
CREATE INDEX idx_defects_assigned_to ON defects (assigned_to);
CREATE INDEX idx_defects_reported_by ON defects (reported_by);
CREATE INDEX idx_defects_defect_id ON defects (defect_id);

COMMIT;

-- Show summary
SELECT 'Defects table created successfully' as info;
\d defects
