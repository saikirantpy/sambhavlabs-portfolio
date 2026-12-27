-- seed_mock_interviews.sql
INSERT INTO mock_interviews (
  title, role_level, duration_minutes, question_ids_json, notes, is_published
) VALUES
(
  'Kubernetes Production Troubleshooting',
  'intermediate',
  30,
  '[1, 8, 9, 10, 12]',
  'Focus on evidence-first debugging: CrashLoopBackOff, 504s on green pods, OOMKilled vs node memory, ConfigMap updates, and Pending pods.',
  1
),
(
  'Senior On-Call Incident Response',
  'senior',
  45,
  '[3, 8, 9, 11, 12]',
  'Designed around production reasoning under pressure: high CPU after deploy, proxy timeouts, keepalive races (502s), cgroup limits, and scheduling constraints.',
  1
),
(
  'Cloud & DevOps Foundations Check',
  'beginner',
  20,
  '[1, 2, 4, 10]',
  'Core day-to-day checks across Docker, Linux scripting, and Kubernetes configuration.',
  1
);