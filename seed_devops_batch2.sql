-- ============================================================================
-- SamBhavLabs Practice Hub — Batch 2 Seed (30 Questions + 2 Mock Tracks)
-- Valid types: 'mcq', 'direct', 'scenario', 'script'
-- ============================================================================

INSERT INTO questions (type, category, difficulty, title, prompt, options_json, correct_answer, starter_code, solution_code, explanation, tags, is_published)
VALUES

-- ─── LINUX (4) ───────────────────────────────────────────────────────────────
(
  'mcq', 'Linux', 'beginner',
  'Disk Full Error Despite Free Space in df -h',
  'An application fails with "No space left on device", but `df -h` shows only 42% disk usage. What is the most likely cause?',
  '["Inode exhaustion (check with df -i)","Swap partition is full","Kernel panic in /var/log","DNS cache overflow"]',
  'Inode exhaustion (check with df -i)',
  NULL, NULL,
  'Linux filesystems have a fixed number of inodes. Millions of tiny files (temp files, sessions, or logs) can exhaust 100% of inodes even when byte capacity remains. Run `df -i` to confirm and locate the directory with the highest file count.',
  'linux,filesystem,inodes,troubleshooting', 1
),
(
  'script', 'Linux', 'intermediate',
  'Find Top 10 Largest Directories Under /var',
  'Write a single shell command to list the top 10 largest directories under /var (one level deep), sorted from largest to smallest in human-readable format.',
  NULL, NULL,
  '# Print top 10 largest directories under /var\n',
  'du -xh --max-depth=1 /var 2>/dev/null | sort -hr | head -n 10',
  '`-x` stays on the same filesystem, `-h` prints human-readable sizes, `--max-depth=1` keeps output clean, `2>/dev/null` hides permission-denied noise, and `sort -hr` sorts human-readable sizes descending.',
  'linux,disk,bash,cli', 1
),
(
  'direct', 'Linux', 'beginner',
  'SIGTERM vs SIGKILL',
  'In a Linux production incident, why should you always try `kill -15` (SIGTERM) before `kill -9` (SIGKILL)?',
  NULL, NULL, NULL, NULL,
  'SIGTERM (15) asks the process to shut down gracefully—allowing it to close database connections, flush buffers, and clean up temp/PID files. SIGKILL (9) is handled directly by the kernel and terminates the process immediately, which can corrupt writes or leave stale lock files.',
  'linux,signals,processes', 1
),
(
  'scenario', 'Linux', 'intermediate',
  'High Load Average With Low CPU Usage',
  'A production Linux server shows a load average of `12.5` on a 4-vCPU box, yet `top` shows CPU idle at 80%. What is happening and how do you confirm it?',
  NULL, NULL, NULL,
  'vmstat 1 5\niostat -xz 1 3\nps aux | awk ''$8 ~ /D/''',
  'Load average includes processes in uninterruptible sleep (`D` state)—usually waiting on slow disk I/O or NFS mounts. Run `vmstat` (check `wa` iowait) and list `D`-state processes via `ps` to pinpoint the blocked I/O consumer.',
  'linux,load-average,iowait,performance', 1
),

-- ─── DOCKER (4) ──────────────────────────────────────────────────────────────
(
  'mcq', 'Docker', 'beginner',
  'Docker Container Exits Immediately With Code 0',
  'You run `docker run -d my-app:latest`, and `docker ps` shows nothing running. `docker ps -a` shows `Exited (0)`. Why?',
  '["The main foreground process finished immediately","The image exceeded memory limits","Port 80 is already in use on the host","The container failed its liveness probe"]',
  'The main foreground process finished immediately',
  NULL, NULL,
  'A Docker container lives only as long as its PID 1 foreground process. If your CMD runs a script that daemonizes into the background or exits immediately without staying attached, Docker sees PID 1 complete cleanly and stops the container with exit code 0.',
  'docker,containers,exit-code', 1
),
(
  'scenario', 'Docker', 'intermediate',
  'Slow CI Builds Due to Layer Cache Misses',
  'Every time a developer edits a single line in `app.py`, your Docker build takes 6 minutes because `pip install -r requirements.txt` re-runs from scratch. How do you diagnose and fix it?',
  NULL, NULL, NULL,
  '# Copy dependency manifest FIRST\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\n\n# Copy application source LAST\nCOPY . .',
  'Putting `COPY . .` before `RUN pip install` invalidates the cache on every code edit. Fix it by copying only `requirements.txt` first, running `pip install`, and copying the rest of the source code afterward.',
  'docker,dockerfile,caching,ci', 1
),
(
  'script', 'Docker', 'beginner',
  'Inspect Live Logs & Environment of a Container',
  'Write the two Docker CLI commands to: (1) stream the last 100 lines of logs from container `api-server`, and (2) check its configured environment variables.',
  NULL, NULL,
  '# 1. Tail last 100 log lines\n# 2. Print env vars\n',
  'docker logs -f --tail 100 api-server\ndocker exec api-server env',
  '`docker logs -f --tail 100` avoids dumping huge old logs while following live output. `docker exec <name> env` prints runtime environment variables directly inside the running container.',
  'docker,logs,debugging', 1
),
(
  'direct', 'Docker', 'beginner',
  'Docker COPY vs ADD',
  'When writing a Dockerfile, why is `COPY` generally preferred over `ADD`?',
  NULL, NULL, NULL, NULL,
  '`COPY` is explicit and predictable—it only copies local files into the image. `ADD` has hidden side effects like auto-extracting local tar archives and fetching remote URLs, which can bloat image layers or introduce unexpected behavior.',
  'docker,dockerfile,best-practices', 1
),

-- ─── KUBERNETES (4) ──────────────────────────────────────────────────────────
(
  'mcq', 'Kubernetes', 'intermediate',
  'Pod Stuck in CrashLoopBackOff After Deploy',
  'A newly deployed pod is stuck in `CrashLoopBackOff`. Which command shows the logs from the container instance that JUST crashed before it restarted?',
  '["kubectl logs <pod-name> --previous","kubectl get pod <pod-name> -o yaml","kubectl exec -it <pod-name> -- sh","kubectl rollout status deploy/<name>"]',
  'kubectl logs <pod-name> --previous',
  NULL, NULL,
  'Without `--previous` (or `-p`), `kubectl logs` only shows logs from the current restart attempt—which is often empty. `--previous` pulls stdout/stderr of the terminated container instance that actually crashed.',
  'kubernetes,crashloopbackoff,logs', 1
),
(
  'scenario', 'Kubernetes', 'intermediate',
  'Service Returns 503 Even Though Pods Are Running',
  'Your Deployment shows `3/3` pods `Running`, yet requests to the ClusterIP Service fail or time out. Walk through your first checks, root cause, and verification.',
  NULL, NULL, NULL,
  'kubectl get endpoints <svc-name>\nkubectl describe svc <svc-name>\nkubectl get pods --show-labels',
  'Check `kubectl get endpoints <svc-name>` first. If endpoints are `<none>`, the Service selector labels likely do not match the Pod template labels—or the pods are failing their readinessProbe (never becoming `Ready`). Fix the selector or probe, then verify endpoints populate.',
  'kubernetes,service,endpoints,readiness', 1
),
(
  'direct', 'Kubernetes', 'beginner',
  'Readiness Probe vs Liveness Probe',
  'What is the practical difference between a Readiness probe and a Liveness probe in Kubernetes?',
  NULL, NULL, NULL, NULL,
  'A Readiness probe controls whether a pod receives traffic via the Service Endpoints (if it fails, traffic stops, but the pod is NOT restarted). A Liveness probe controls whether the container should be killed and restarted (if it fails, kubelet restarts the container).',
  'kubernetes,probes,healthchecks', 1
),
(
  'mcq', 'Kubernetes', 'intermediate',
  'Pod Killed With Exit Code 137',
  'A Kubernetes container terminates with `Reason: OOMKilled` and `Exit Code: 137`. What happened?',
  '["It exceeded its memory limit and was killed by the OOM killer","It received a graceful SIGTERM during rollout","Its liveness probe timed out on port 80","The node ran out of ephemeral storage"]',
  'It exceeded its memory limit and was killed by the OOM killer',
  NULL, NULL,
  'Exit code `137` (`128 + 9`) means SIGKILL. Combined with `OOMKilled`, the container hit its configured `resources.limits.memory` ceiling (or node memory pressure). Inspect memory usage with `kubectl top pod` and tune requests/limits or investigate memory leaks.',
  'kubernetes,oomkilled,exit-code,resources', 1
),

-- ─── AWS (4) ─────────────────────────────────────────────────────────────────
(
  'mcq', 'AWS', 'beginner',
  'EC2 Instance Cannot Reach Internet via NAT Gateway',
  'An EC2 instance in a private subnet cannot reach external APIs, even though a NAT Gateway exists in the VPC. What is the most common misconfiguration?',
  '["Private subnet route table lacks 0.0.0.0/0 -> NAT Gateway","Security Group blocks inbound port 443","EC2 instance is missing a public IPv4 address","S3 VPC endpoint is disabled"]',
  'Private subnet route table lacks 0.0.0.0/0 -> NAT Gateway',
  NULL, NULL,
  'Private subnets do not need public IPs on EC2 instances. They do need a route table entry pointing `0.0.0.0/0` to the NAT Gateway (and the NAT Gateway itself must live in a public subnet with a route to the Internet Gateway).',
  'aws,vpc,nat,networking', 1
),
(
  'scenario', 'AWS', 'intermediate',
  'EC2 App Gets AccessDenied Reading S3',
  'Your app deployed on EC2 suddenly fails with `AccessDenied` when calling `s3:GetObject` on a bucket. No code changed. How do you troubleshoot safely without creating static IAM keys?',
  NULL, NULL, NULL,
  'aws sts get-caller-identity\naws s3api get-bucket-policy --bucket <bucket-name>',
  'First verify which IAM Role the instance is assuming with `aws sts get-caller-identity`. Then check both the IAM Role policy and the S3 Bucket Policy (plus SCPs or KMS key policies if encrypted). Fix the least-privilege policy on the role instead of embedding access keys.',
  'aws,iam,s3,security', 1
),
(
  'direct', 'AWS', 'beginner',
  'Security Group vs Network ACL (NACL)',
  'Give the key difference between an AWS Security Group and a Network ACL in terms of statefulness.',
  NULL, NULL, NULL, NULL,
  'Security Groups operate at the ENI/instance level and are stateful (return traffic for allowed inbound connections is automatically allowed). NACLs operate at the subnet level and are stateless (you must explicitly allow both inbound and outbound ephemeral ports).',
  'aws,vpc,security-groups,nacl', 1
),
(
  'script', 'AWS', 'beginner',
  'Find Unattached EBS Volumes (Quick FinOps Win)',
  'Write an AWS CLI command to list all EBS volumes whose status is `available` (unattached) so you can identify wasted storage spend.',
  NULL, NULL,
  '# List unattached EBS volumes\n',
  'aws ec2 describe-volumes --filters Name=status,Values=available --query "Volumes[*].{ID:VolumeId,Size:Size,AZ:AvailabilityZone}" --output table',
  'Unattached (`available`) EBS volumes continue incurring monthly charges even when no EC2 instance is running. Always snapshot before deleting anything in production.',
  'aws,finops,ebs,cli', 1
),

-- ─── AZURE (4) ───────────────────────────────────────────────────────────────
(
  'mcq', 'Azure', 'intermediate',
  'Azure Container Apps Revision Stuck in Degraded',
  'After pushing a new image to Azure Container Apps (ACA), the new revision stays `Degraded` while the old revision keeps serving traffic. What is the first thing to inspect?',
  '["System logs and readiness probe port/path mismatch","DNS zone TTL settings","Azure Advisor cost recommendations","Subscription billing currency"]',
  'System logs and readiness probe port/path mismatch',
  NULL, NULL,
  'When an ACA revision fails to start or fails its readiness/startup probe (wrong `targetPort`, missing `/healthz` route, or missing env/secret), ACA marks it `Degraded` and keeps traffic on the last healthy revision. Check `az containerapp logs show --type system`.',
  'azure,aca,container-apps,probes', 1
),
(
  'script', 'Azure', 'intermediate',
  'Check ACA Revision Health & Recent System Logs',
  'Write two Azure CLI commands to list all revisions of container app `orders-api` in resource group `rg-prod` and pull the last 40 lines of system logs.',
  NULL, NULL,
  '# 1. List revisions as a table\n# 2. Show last 40 system logs\n',
  'az containerapp revision list --name orders-api --resource-group rg-prod -o table\naz containerapp logs show --name orders-api --resource-group rg-prod --type system --tail 40',
  '`revision list -o table` quickly shows Active/Healthy/Degraded status and traffic weights. `--type system` shows platform events like image pulls, crashes, and probe failures.',
  'azure,cli,aca,troubleshooting', 1
),
(
  'direct', 'Azure', 'beginner',
  'Why Use Managed Identity Over Service Principal Secrets?',
  'When connecting an Azure Container App or VM to Azure Cosmos DB or Key Vault, why is a Managed Identity preferred over a client secret?',
  NULL, NULL, NULL, NULL,
  'Managed Identities eliminate hardcoded credentials and manual secret rotation. Azure automatically manages the short-lived token lifecycle behind the scenes, reducing the risk of leaked secrets in Git repos or config files.',
  'azure,iam,managed-identity,security', 1
),
(
  'scenario', 'Azure', 'intermediate',
  'ACR Image Pull Failing With Unauthorized in ACA',
  'An Azure Container App fails to create a new revision with `UNAUTHORIZED: authentication required` when pulling from Azure Container Registry (ACR). How do you diagnose and fix it cleanly?',
  NULL, NULL, NULL,
  'az containerapp registry list --name orders-api --resource-group rg-prod\naz role assignment create --assignee <PRINCIPAL_ID> --role AcrPull --scope <ACR_ID>',
  'Confirm the ACA app has either valid registry credentials or a Managed Identity with the `AcrPull` role assigned on the target ACR scope. Assign `AcrPull` to the app’s Managed Identity, re-trigger the revision, and verify `Provisioned/Healthy` status.',
  'azure,acr,aca,rbac', 1
),

-- ─── CI/CD & TERRAFORM (4) ───────────────────────────────────────────────────
(
  'mcq', 'CI/CD', 'beginner',
  'GitHub Actions Secret Appears Empty in Step',
  'In GitHub Actions, a deployment step fails because `$API_TOKEN` is blank even though you added it in Repository Secrets. What is the usual cause?',
  '["The secret was not mapped into the job/step env: block","GitHub Actions deletes secrets after 24 hours","Secrets only work on self-hosted runners","YAML files cannot read uppercase names"]',
  'The secret was not mapped into the job/step env: block',
  NULL, NULL,
  'GitHub Actions does not automatically inject repository secrets as shell environment variables. You must explicitly expose them via `env: API_TOKEN: ${{ secrets.API_TOKEN }}` at the job or step level.',
  'cicd,github-actions,secrets', 1
),
(
  'scenario', 'CI/CD', 'intermediate',
  'Terraform State Lock Stuck After Aborted Pipeline',
  'A CI pipeline was canceled mid-run during `terraform apply`. Now every new run fails with `Error acquiring the state lock`. How do you resolve it safely?',
  NULL, NULL, NULL,
  'terraform force-unlock <LOCK_ID>',
  'First confirm NO other CI job or teammate is actively running `terraform apply`. Once verified, inspect the Lock ID from the error output and run `terraform force-unlock <LOCK_ID>`, then re-run `terraform plan` to verify state drift before applying.',
  'terraform,iac,state-lock,cicd', 1
),
(
  'direct', 'CI/CD', 'beginner',
  'Why Never Commit terraform.tfstate to Git?',
  'Give two critical reasons why `terraform.tfstate` should be stored in a remote backend (S3/Azure Blob) instead of committed to Git.',
  NULL, NULL, NULL, NULL,
  '1. Security: State files frequently store sensitive values (database passwords, API keys, private tokens) in plaintext. 2. Concurrency & locking: Remote backends support state locking so two engineers or pipelines cannot corrupt infrastructure by running `apply` simultaneously.',
  'terraform,state,security', 1
),
(
  'direct', 'CI/CD', 'intermediate',
  'Blue-Green vs Canary Deployments',
  'Briefly explain the difference between a Blue-Green deployment and a Canary deployment.',
  NULL, NULL, NULL, NULL,
  'Blue-Green runs two identical environments and switches 100% of traffic from the old (Blue) to the new (Green) at once, enabling instant rollback. Canary rolls out the new version to a small slice of live traffic (e.g., 5% -> 25% -> 100%) to catch errors early before full exposure.',
  'cicd,deployments,sre,rollout', 1
),

-- ─── NETWORKING & SECURITY (4) ──────────────────────────────────────────────
(
  'mcq', 'Networking', 'beginner',
  'HTTP 502 Bad Gateway vs 504 Gateway Timeout',
  'Users see `502 Bad Gateway` behind Nginx/Caddy after a deploy. What does 502 specifically indicate?',
  '["The proxy got an invalid/refused response from the upstream app","The DNS record has expired","The client browser dropped the connection","TLS certificate expired"]',
  'The proxy got an invalid/refused response from the upstream app',
  NULL, NULL,
  '`502 Bad Gateway` means the reverse proxy (Nginx/Caddy/ALB) could not get a valid response from the backend (app crashed, listening on wrong port, or closed connection). `504 Gateway Timeout` means the backend accepted the request but took too long to reply.',
  'networking,http,nginx,troubleshooting', 1
),
(
  'script', 'Networking', 'beginner',
  'Check DNS Resolution & HTTP Headers Quickly',
  'Write two quick CLI commands to check (1) the A record of `sambhavlabs.cloud`, and (2) just the HTTP response headers (status code) via curl.',
  NULL, NULL,
  '# 1. Check DNS A record\n# 2. Fetch HTTP headers only\n',
  'dig +short sambhavlabs.cloud A\ncurl -sI https://sambhavlabs.cloud | head -n 10',
  '`dig +short` returns clean IP output with zero clutter, and `curl -sI` performs a silent HEAD request to quickly verify TLS handshake, HTTP status code, and proxy/cache headers.',
  'networking,dns,curl,cli', 1
),
(
  'mcq', 'Security', 'beginner',
  'What Does the Principle of Least Privilege Mean?',
  'Which practice best demonstrates the Principle of Least Privilege in cloud IAM?',
  '["Granting an app only the exact actions and resources it needs","Giving every developer AdministratorAccess for speed","Sharing a single root account password across the team","Disabling MFA for CI/CD users"]',
  'Granting an app only the exact actions and resources it needs',
  NULL, NULL,
  'Least privilege limits blast radius: if a service or token is compromised, an attacker can only access the specific resources and actions explicitly granted to that role.',
  'security,iam,least-privilege', 1
),
(
  'scenario', 'Security', 'intermediate',
  'API Key Accidentally Pushed to Public Git Repo',
  'An alert shows a cloud secret key was committed to a public GitHub repo 10 minutes ago. Simply deleting the commit is not enough—what are the exact first 3 actions?',
  NULL, NULL, NULL,
  '# 1. Revoke/deactivate the key immediately in IAM\n# 2. Audit CloudTrail/Activity Logs for unauthorized calls\n# 3. Rotate to a new key (or IAM Role) and scrub Git history',
  'Assume any secret pushed to a public repo is compromised within seconds. Immediately revoke/deactivate it first, inspect audit logs for abuse, rotate credentials (preferring IAM Roles/Managed Identities), and only then clean up Git history.',
  'security,incident-response,secrets', 1
),

-- ─── OBSERVABILITY & SRE (2) ─────────────────────────────────────────────────
(
  'direct', 'Observability', 'intermediate',
  'SLI vs SLO vs SLA',
  'Briefly distinguish SLI, SLO, and SLA in Site Reliability Engineering.',
  NULL, NULL, NULL, NULL,
  'SLI (Indicator) is the actual metric measured (e.g., 99.94% successful requests). SLO (Objective) is the internal target (e.g., 99.9% over 30 days). SLA (Agreement) is the external contract with customers that carries penalties or credits if missed.',
  'sre,observability,slo,sla', 1
),
(
  'mcq', 'Observability', 'beginner',
  'The Four Golden Signals of Monitoring',
  'According to Google SRE, which of the following is NOT one of the Four Golden Signals?',
  '["Deployment frequency","Latency","Traffic","Saturation"]',
  'Deployment frequency',
  NULL, NULL,
  'The Four Golden Signals are **Latency, Traffic, Errors, and Saturation**. Deployment frequency is a DORA delivery metric, not a runtime service signal.',
  'sre,monitoring,golden-signals', 1
);

-- ============================================================================
-- Add 2 New Mock Interview Tracks
-- ============================================================================
INSERT INTO mock_interviews (title, role_level, duration_minutes, notes, is_published)
VALUES
  (
    'Azure Container Apps & Cloud Migration Round',
    'Mid-Level',
    25,
    'Troubleshooting Degraded revisions, readiness probes, Managed Identities, and safe AWS-to-Azure cutovers.',
    1
  ),
  (
    'Linux, Docker & CI/CD On-Call Drill',
    'Entry / Junior',
    20,
    'Hands-on starter drill covering inode exhaustion, container exit codes, cache optimization, and stuck Terraform locks.',
    1
  );