INSERT INTO questions (type, category, difficulty, title, prompt, options_json, correct_answer, starter_code, solution_code, explanation, tags, is_free, is_published)
VALUES
(
  'mcq',
  'Kubernetes',
  'intermediate',
  'CrashLoopBackOff First Command',
  'A pod in production enters CrashLoopBackOff immediately after a new image rollout. Which kubectl command shows logs from the container that just crashed?',
  '["kubectl get pods -o wide","kubectl logs <pod> --previous","kubectl top pod <pod>","kubectl cordon <node>"]',
  'kubectl logs <pod> --previous',
  NULL,
  NULL,
  'The --previous flag retrieves logs from the previous terminated container instance, which is usually where the startup error or exception appears.',
  'kubernetes,debugging,logs',
  1,
  1
),
(
  'direct',
  'Docker',
  'beginner',
  'COPY vs ADD in Dockerfile',
  'When should you prefer COPY over ADD in a production Dockerfile?',
  NULL,
  'Prefer COPY for simple local file copying because it is explicit and predictable. Only use ADD when you specifically need automatic local tar extraction or remote URL fetching.',
  NULL,
  NULL,
  'COPY does exactly one thing—copies files from the build context into the image—making Dockerfiles easier to read, audit, and cache reliably.',
  'docker,dockerfile,best-practices',
  1,
  1
),
(
  'scenario',
  'AWS',
  'senior',
  'EC2 High CPU After Deployment',
  'Five minutes after deploying a new container version behind an ALB, p99 latency spikes and healthy host count drops to 1. Outline your triage and rollback steps.',
  NULL,
  NULL,
  NULL,
  '# 1. Check target group health & recent deploy
aws elbv2 describe-target-health --target-group-arn <arn>

# 2. Check container CPU/memory & logs
docker stats --no-stream
docker logs --tail 200 <container>

# 3. Roll back to previous known-good image tag
docker pull <registry>/app:<prev-tag>
docker compose up -d',
  'Stabilize production first by rolling back or shifting traffic away from the bad revision, then capture logs, metrics, and heap/CPU profiles for root-cause analysis.',
  'aws,incident-response,alb',
  1,
  1
),
(
  'script',
  'Linux / Bash',
  'intermediate',
  'Disk Usage Alert Script',
  'Write a short Bash command or script that checks if root (/) disk usage exceeds 80% and prints a warning message.',
  NULL,
  NULL,
  '#!/usr/bin/env bash
# Check root filesystem usage here
',
  '#!/usr/bin/env bash
USAGE=$(df -P / | awk ''NR==2 {gsub("%",""); print $5}'')
if [ "$USAGE" -gt 80 ]; then
  echo "WARNING: Root disk usage is at ${USAGE}%"
  exit 1
fi
echo "OK: Root disk usage is at ${USAGE}%"',
  'Using df -P ensures portable single-line output across Linux distributions, and awk strips the percent sign so Bash can compare it as an integer.',
  'bash,linux,monitoring',
  1,
  1
);

INSERT INTO mock_interviews (title, role_level, duration_minutes, question_ids_json, notes, is_published)
VALUES (
  'Senior Cloud & DevOps System Design Round',
  'Senior',
  45,
  '[1,2,3,4]',
  'Cover architecture diagram, failure modes, CI/CD rollout strategy, observability/alerting, and rollback plan.',
  1
);