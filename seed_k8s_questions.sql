-- seed_k8s_questions.sql
INSERT INTO questions (
  type, category, difficulty, title, prompt, options_json, correct_answer, explanation, tags, is_free, is_published
) VALUES
(
  'mcq',
  'Kubernetes',
  'intermediate',
  'Green Pods, 504s in Production',
  'Users report intermittent 504 Gateway Timeout errors on your checkout API. kubectl get pods shows all replicas Running and 1/1 Ready. What should you check FIRST before touching the pods?',
  '["Restart the deployment to clear stuck connections", "Increase replicas from 3 to 6 to spread the load", "Run kubectl get endpoints and inspect the ingress controller logs for upstream timed out", "Raise the ingress proxy-read-timeout from 60s to 300s"]',
  'Run kubectl get endpoints and inspect the ingress controller logs for upstream timed out',
  'A 504 means the proxy waited past its timeout—it does not mean the pod is dead. Checking endpoints confirms traffic is actually reaching Ready pods, and the ingress log distinguishes a slow upstream (upstream timed out) from a refused connection (502). Restarting hides the evidence, and raising timeouts only makes users wait longer.',
  'kubernetes,networking,504,ingress,readiness',
  1,
  1
),
(
  'mcq',
  'Kubernetes',
  'intermediate',
  'OOMKilled on a Half-Empty Node',
  'A Python API pod restarts with Last State: Terminated, Reason: OOMKilled, Exit Code: 137, while kubectl top nodes shows over 60% free memory on the worker node. What caused the kill?',
  '["The worker node ran out of swap space", "The container crossed its own cgroup resources.limits.memory ceiling", "The Kubernetes scheduler evicted the pod to rebalance the node", "A failing liveness probe forced a hard kill"]',
  'The container crossed its own cgroup resources.limits.memory ceiling',
  'Container memory limits are enforced per container by the Linux kernel via cgroups—independent of free RAM on the host. Check the memory graph over time to distinguish a steady leak (needs a code fix) from a one-off spike (needs bounded processing or a right-sized limit).',
  'kubernetes,oomkilled,cgroups,memory,resources',
  1,
  1
),
(
  'mcq',
  'Kubernetes',
  'beginner',
  'ConfigMap Updated, App Unchanged',
  'You updated LOG_LEVEL=debug in a ConfigMap that your Deployment loads via envFrom. Ten minutes later, pods are still logging at info and nothing restarted. Why?',
  '["Kubernetes takes up to 30 minutes to sync ConfigMaps", "Environment variables are snapshotted at container startup and never hot-update", "envFrom only works with Secrets, not ConfigMaps", "The kubelet ignores ConfigMap edits unless --force is passed"]',
  'Environment variables are snapshotted at container startup and never hot-update',
  'A ConfigMap edit updates an API object, not a running process environment. Only a pod restart (kubectl rollout restart deployment/...) picks up new env vars. For automatic rollouts on change, add a checksum annotation in your Helm template or use a watcher like Reloader.',
  'kubernetes,configmap,envfrom,rollout',
  1,
  1
),
(
  'mcq',
  'Kubernetes',
  'senior',
  'Intermittent 502s Under Healthy Pods',
  'Both your ingress controller and backend pods pass every health check, yet ~1% of requests return 502 Bad Gateway with upstream prematurely closed connection in the nginx error log. What is the most likely culprit?',
  '["The Service targetPort does not match the container port", "The app is bound to 127.0.0.1 instead of 0.0.0.0", "A keepalive timeout mismatch where the app closes idle connections before nginx does", "A missing NetworkPolicy blocking port 53"]',
  'A keepalive timeout mismatch where the app closes idle connections before nginx does',
  'If the ingress holds idle upstream connections longer than the backend server (for example, 60s vs. 2-5s defaults in Gunicorn or Node.js), nginx can send a request down a socket the app just closed. Set the app keepalive timeout higher than the ingress controller idle timeout so the proxy usually closes first.',
  'kubernetes,ingress,502,nginx,keepalive',
  1,
  1
),
(
  'mcq',
  'Kubernetes',
  'intermediate',
  'Pod Stuck in Pending With Idle Nodes',
  'A new pod stays Pending with NODE: <none>, even though kubectl top nodes shows every worker node below 30% CPU usage. What should you inspect first?',
  '["Scale up the node group immediately", "Run kubectl describe pod to read the FailedScheduling event and compare requests vs. node allocatable", "Delete and recreate the pod with a different name", "Restart kube-proxy on all worker nodes"]',
  'Run kubectl describe pod to read the FailedScheduling event and compare requests vs. node allocatable',
  'The scheduler evaluates promised capacity (resources.requests), not live CPU usage—plus rules like taints, tolerations, affinity, and unbound PVCs. The FailedScheduling event shows which constraint blocked each node.',
  'kubernetes,scheduling,pending,requests,taints',
  1,
  1
);