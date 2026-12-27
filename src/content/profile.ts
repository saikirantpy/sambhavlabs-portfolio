export interface Project {
  slug: string;
  title: string;
  tagline: string;
  category: string;
  year: string;
  stack: string[];
  metrics: { label: string; value: string }[];
  challenge: string;
  solution: string;
  impact: string;
  coverGradient: string;
  repoUrl?: string;
  liveUrl?: string;
  poc: {
    url: string | null;
    title: string;
    height: number;
    placeholderNote: string;
  };
}

export const PROFILE = {
  brand: {
    mark: "SB",
    name: "SamBhavLabs",
    personName: "Saikiran Thummanapally",
    role: "Senior DevOps & Platform Engineer",
    yearsExperience: "~7 yrs",
    location: "Hyderabad, India · Remote-friendly",
    availability: "Open to Senior DevOps / SRE Roles & Freelance Consulting",
    tagline: "I design cloud platforms that ship safely, recover fast, and stay boring in production.",
    summary:
      "Senior DevOps Engineer (Deputy Manager) at Jio Platforms with nearly 7 years across AWS, Amazon EKS, Terraform, Argo CD, Ansible automation, and local-first Python AI tooling."
  },
  contact: {
    email: "hello@sambhavlabs.cloud",
    phone: "+91 91773 06404",
    linkedin: "https://www.linkedin.com/in/thummanapally-saikiran/",
    github: "https://github.com/saikirantpy",
    calendar: "https://cal.com/saikirantpy",
    resumeUrl: "/Saikiran_Thummanapally.pdf"
  },
  socialProof: [
    { value: "26+", label: "Production microservices on Amazon EKS" },
    { value: "12,000+", label: "On-prem servers automated (Ansible)" },
    { value: "~7 yrs", label: "AWS, Kubernetes, CI/CD & SRE experience" },
    { value: "2", label: "Internal AI tools built (Python + Ollama)" }
  ],
  about: {
    headline: "Engineering leverage through calm, reliable foundations.",
    body: [
      "I am a Senior DevOps Engineer at Jio Platforms with nearly 7 years of IT experience in AWS cloud infrastructure, CI/CD automation, Kubernetes-based deployments, and production troubleshooting.",
      "I help engineering teams move from fragile manual releases to repeatable Terraform, Helm, and Argo CD GitOps workflows—improving system reliability, scalability, and operational efficiency."
    ],
    focus: [
      "Amazon EKS, Helm & Docker-to-Kubernetes Migrations",
      "Terraform IaC & Ansible Fleet Automation (12,000+ servers)",
      "Jenkins, GitHub Actions & Argo CD GitOps Pipelines",
      "Observability (Prometheus, Grafana, ELK/EFK) & 5G CNF Lifecycle"
    ]
  },
  experience: [
    {
      company: "Jio Platforms",
      role: "Deputy Manager — Senior DevOps Engineer",
      period: "Nov 2022 — Present",
      location: "Hyderabad, India",
      highlights: [
        "Managed production Kubernetes deployments and operations across 26+ microservices on Amazon EKS.",
        "Implemented Helm-based deployments and Docker-to-Kubernetes migration, reducing manual deployment effort.",
        "Optimized Jenkins and GitHub Actions CI/CD pipelines and Argo CD GitOps workflows.",
        "Provisioned AWS infrastructure using Terraform across EKS, EC2, VPC, IAM, S3, EFS, Route 53, ECR, and Lambda.",
        "Developed Ansible automation for compliance data collection across 12,000+ on-premises servers.",
        "Supported telecom Network Function lifecycle operations across upgrades, downgrades, and rollbacks with pre/post-check validation.",
        "Implemented centralized monitoring and logging using Prometheus, Grafana, and ELK/EFK.",
        "Built 2 AI-powered internal tools using Python and Ollama: a documentation chatbot and an AI task management app."
      ]
    },
    {
      company: "Orbus International | Client: Jio Platforms",
      role: "DevOps Engineer",
      period: "Mar 2022 — Nov 2022",
      location: "Hyderabad, India",
      highlights: [
        "Supported 5G CNF deployments across edge locations using Jio MANO.",
        "Automated AWS Kubernetes infrastructure provisioning using Terraform across EC2, IAM, VPC, S3, ECR, CloudWatch, and SNS."
      ]
    },
    {
      company: "Avizva Solutions Pvt. Ltd",
      role: "Infrastructure Associate",
      period: "Jul 2021 — Feb 2022",
      location: "India",
      highlights: [
        "Provisioned AWS infrastructure across Dev, QA, and Production environments using Terraform (EC2, AMIs, VPC, subnets, load balancers, Auto Scaling).",
        "Supported EC2 and EKS workloads, Jenkins and Azure DevOps CI/CD pipelines, Prometheus, ELK Stack, S3 backups, and SSL configurations."
      ]
    },
    {
      company: "Earth Elements Design Center",
      role: "Team Lead",
      period: "May 2019 — Aug 2021",
      location: "India (US-based client)",
      highlights: [
        "Led an 8-member team coordinating application operations, task allocation, issue tracking, and daily workflows.",
        "Supported Linux administration, Docker container management, Git, and AWS fundamentals alongside Jira and Salesforce tracking."
      ]
    }
  ],
  skills: {
    cloud: ["AWS (EKS, EC2, ECS, S3, Lambda, IAM, VPC, EFS, Route 53, ECR, CloudWatch, SNS)", "Azure (Container Apps, Cosmos DB, ACR)"],
    platform: ["Kubernetes", "Docker", "Helm", "Minikube", "Jio MANO", "5G CNF"],
    delivery: ["Argo CD", "GitOps", "Jenkins", "GitHub Actions", "Azure DevOps", "Git", "Bitbucket"],
    iac: ["Terraform", "Ansible", "Shell / Bash Scripting", "YAML"],
    observability: ["Prometheus", "Grafana", "ELK / EFK Stack", "Kibana", "Incident Management & RCA"],
    languages: ["Python", "Bash", "YAML", "PostgreSQL"],
    security: ["TLS / PKI", "SAST / SCA", "Secrets Management", "Ollama / LLM Integration"]
  },
  certifications: [
    "B.E. (ECE) — Jyothishmathi Institute of Technological and Science (Jan 2014 – Dec 2018)",
    "Languages: English (C2 Fluent) · Hindi (B1 Intermediate) · Telugu (Native)"
  ],
  projects: [
    {
      slug: "ezbookkeeping-platform",
      title: "ezBookkeeping — DevOps Platform",
      tagline: "Containerized finance app with Docker Compose, PostgreSQL, Kubernetes (PV/PVC), Terraform, and Amazon ECR.",
      category: "DevOps / Kubernetes",
      year: "2026",
      stack: ["Docker Compose", "PostgreSQL", "Kubernetes", "Minikube", "Terraform", "Amazon ECR"],
      metrics: [
        { label: "Storage", value: "PV / PVC" },
        { label: "Registry", value: "Amazon ECR" },
        { label: "IaC", value: "Terraform" }
      ],
      challenge:
        "Package and run a stateful bookkeeping application reliably across both local Docker Compose and Kubernetes with persistent storage.",
      solution:
        "Containerized ezBookkeeping with PostgreSQL integration, deployed to Minikube using Kubernetes Services and Persistent Volumes/Claims, and provisioned supporting AWS resources via Terraform and Amazon ECR.",
      impact:
        "Established repeatable deployment automation, secrets management, configuration hygiene, and container health checks.",
      coverGradient: "linear-gradient(135deg, #0F5C66 0%, #1F7A82 60%, #B85D3B 100%)",
      repoUrl: "https://github.com/saikirantpy/ezbookkeeping-platform",
      liveUrl: "https://ezbookkeeping.sambhavlabs.cloud",
      poc: {
        url: null,
        title: "ezBookkeeping Live App Embed",
        height: 540,
        placeholderNote:
          "Paste your hosted URL (e.g. https://ezbookkeeping.sambhavlabs.cloud) into src/content/profile.ts → projects[0].poc.url to embed it live here."
      }
    },
    {
      slug: "aws-to-azure-migration-poc",
      title: "AWS EC2 & DynamoDB → Azure Migration POC",
      tagline: "End-to-end migration of 7 containerized services and DynamoDB data to Azure Container Apps & Cosmos DB.",
      category: "Cloud Migration",
      year: "2026",
      stack: ["AWS EC2", "DynamoDB", "Docker", "Azure ACR", "Azure Container Apps", "Cosmos DB", "Python"],
      metrics: [
        { label: "Services Migrated", value: "7 containers" },
        { label: "Data Store", value: "DynamoDB → Cosmos DB" },
        { label: "Verification", value: "HTTPS Live" }
      ],
      challenge:
        "Migrate a 7-container microservice stack and DynamoDB records from AWS to Azure while bypassing ACR Tasks restrictions.",
      solution:
        "Migrated DynamoDB data with a Python script to Azure Cosmos DB, pushed container images directly from EC2 Docker to Azure Container Registry, and deployed all 7 services to Azure Container Apps.",
      impact:
        "Verified live HTTPS endpoints end-to-end and documented the complete runbook with clean resource teardown steps.",
      coverGradient: "linear-gradient(135deg, #093E45 0%, #0F5C66 55%, #C46F4B 100%)",
poc: {
        url: "https://sites.google.com/view/awstoazuremulti-cloudmigration/full-page-embed",
        title: "AWS-to-Azure Architecture Walkthrough",
        height: 520,
        placeholderNote:
          "Interactive walkthrough of the 7-container AWS EC2 & DynamoDB → Azure Container Apps & Cosmos DB migration."
      }
    },
    {
      slug: "ai-documentation-chatbot",
      title: "AI-Powered Documentation Chatbot",
      tagline: "Local-first Python chatbot powered by Ollama for natural-language technical documentation retrieval.",
      category: "AI / Platform Tooling",
      year: "2025 — 2026",
      stack: ["Python", "Ollama", "Local LLM", "Knowledge Retrieval"],
      metrics: [
        { label: "Privacy", value: "Local-First" },
        { label: "Runtime", value: "Ollama" },
        { label: "Use Case", value: "Onboarding & Docs" }
      ],
      challenge:
        "Simplify technical documentation access, knowledge sharing, and onboarding without sending internal docs to external APIs.",
      solution:
        "Developed a Python-based documentation chatbot using Ollama and a locally hosted LLM to answer natural-language queries over internal technical documents.",
      impact:
        "Improved developer onboarding and day-to-day operational lookups with a privacy-first local AI workflow.",
      coverGradient: "linear-gradient(135deg, #173F47 0%, #0F5C66 50%, #B85D3B 100%)",
      poc: {
        url: null,
        title: "Documentation Chatbot Demo",
        height: 500,
        placeholderNote:
          "Paste your hosted demo URL (e.g. https://docs-ai.sambhavlabs.cloud) into src/content/profile.ts → projects[2].poc.url to embed it live here."
      }
    },
    {
      slug: "ai-task-management-app",
      title: "AI-Powered Task Management Application",
      tagline: "Natural-language task CRUD application built with Python and LLM command parsing.",
      category: "AI / Automation",
      year: "2026",
      stack: ["Python", "LLM Integration", "Database CRUD"],
      metrics: [
        { label: "Interface", value: "Natural Language" },
        { label: "Operations", value: "Full CRUD" },
        { label: "Backend", value: "Python" }
      ],
      challenge:
        "Streamline daily task tracking by letting engineers manage tasks with natural-language instructions instead of manual forms.",
      solution:
        "Integrated an LLM command processor with database CRUD operations in Python to create, retrieve, update, and delete tasks via plain English.",
      impact:
        "Reduced friction in capturing and updating operational action items.",
      coverGradient: "linear-gradient(135deg, #0F5C66 0%, #244F56 50%, #B85D3B 100%)",
      poc: {
        url: null,
        title: "AI Task Manager Demo",
        height: 500,
        placeholderNote:
          "Paste your hosted demo URL into src/content/profile.ts → projects[3].poc.url to embed it live here."
      }
    }
  ] as Project[]
};
