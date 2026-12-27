-- ============================================================================
-- Update question_ids_json on the 2 new mock_interviews tracks
-- ============================================================================

-- Track 1: Azure Container Apps & Cloud Migration Round (5 questions)
UPDATE mock_interviews
SET question_ids_json = (
  SELECT json_group_array(id)
  FROM (
    SELECT id FROM questions
    WHERE title IN (
      'Azure Container Apps Revision Stuck in Degraded',
      'Check ACA Revision Health & Recent System Logs',
      'ACR Image Pull Failing With Unauthorized in ACA',
      'Why Use Managed Identity Over Service Principal Secrets?',
      'EC2 App Gets AccessDenied Reading S3'
    )
    ORDER BY id
  )
)
WHERE title = 'Azure Container Apps & Cloud Migration Round';

-- Track 2: Linux, Docker & CI/CD On-Call Drill (5 questions)
UPDATE mock_interviews
SET question_ids_json = (
  SELECT json_group_array(id)
  FROM (
    SELECT id FROM questions
    WHERE title IN (
      'Disk Full Error Despite Free Space in df -h',
      'High Load Average With Low CPU Usage',
      'Docker Container Exits Immediately With Code 0',
      'Slow CI Builds Due to Layer Cache Misses',
      'Terraform State Lock Stuck After Aborted Pipeline'
    )
    ORDER BY id
  )
)
WHERE title = 'Linux, Docker & CI/CD On-Call Drill';