import { PROFILE, Project } from "./content/profile";
import { PocEmbed } from "./components/PocEmbed";
import React, { useEffect, useState } from "react";
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { QuizArena } from "./components/QuizArena";
import { MockInterviewRunner } from "./components/MockInterviewRunner";
import { CalBookingModal } from "./components/CalBookingModal";
import { AdminQuestionForm } from "./components/AdminQuestionForm";

const VisitorCounter: React.FC = () => {
  const [visits, setVisits] = useState<number | null>(null);

  useEffect(() => {
    if (location.search.includes("me=1")) localStorage.setItem("sb_ignore_visits", "1");
    const isOwner = localStorage.getItem("sb_ignore_visits") === "1";
    const sessionKey = "sb_counted_session";
    const alreadyCounted = sessionStorage.getItem(sessionKey) === "1";
    const shouldIncrement = !isOwner && !alreadyCounted;

    fetch("/api/visits", { method: shouldIncrement ? "POST" : "GET" })
      .then((res) => res.json())
      .then((data) => {
        if (typeof data.count === "number") {
          setVisits(data.count);
          if (shouldIncrement) sessionStorage.setItem(sessionKey, "1");
        }
      })
      .catch(() => setVisits(null));
  }, []);

  if (visits === null) return null;

  return (
    <span
      className="font-mono-tech"
      title="Total unique browser sessions"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        fontSize: "11px",
        padding: "5px 10px",
        borderRadius: "999px",
        border: "1px solid rgba(23,28,30,0.12)",
        background: "#ffffff",
        color: "#526065",
      }}
    >
      <span
        style={{
          width: "6px",
          height: "6px",
          borderRadius: "999px",
          background: "#0f766e",
        }}
      />
      {visits.toLocaleString()} visits
    </span>
  );
};

const HomePage: React.FC = () => {
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [showPhone, setShowPhone] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [questionCount, setQuestionCount] = useState<number>(43);

useEffect(() => {
  fetch("/api/questions")
    .then((res) => res.json())
    .then((data) => {
      const count = Array.isArray(data) ? data.length : data.questions?.length ?? data.count;
      if (typeof count === "number" && count > 0) setQuestionCount(count);
    })
    .catch(() => {});
}, []);
  const [inquiryName, setInquiryName] = useState("");
  const [inquiryEmail, setInquiryEmail] = useState("");
  const [inquiryMessage, setInquiryMessage] = useState("");
  const [inquiryStatus, setInquiryStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryName.trim() || !inquiryEmail.trim() || !inquiryMessage.trim()) return;
    setInquiryStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: inquiryName.trim(),
          email: inquiryEmail.trim(),
          message: inquiryMessage.trim(),
        }),
      });
      if (!res.ok) throw new Error("Request failed");
      setInquiryStatus("sent");
      setInquiryName("");
      setInquiryEmail("");
      setInquiryMessage("");
    } catch {
      setInquiryStatus("error");
    }
  };

  const handleCopyEmail = async () => {
    const email = PROFILE.contact.email;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = email;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };
  return (
  <>
    {/* 1. Top Sky Parallax Layer: AWS, Azure, GCP */}
    
    <div
      style={{
        position: "relative",
        zIndex: 10,
        width: "100%",
        height: "64px",
        overflow: "hidden",
        userSelect: "none",
      }}
      aria-label="Multi-cloud sky parallax"
    >
      <div className="cloud-aws tool-item hover-aws tool-tip-wrap tool-tip-below">
        <span className="tool-tip">AWS · EKS / IAM / DynamoDB</span>
        <svg width="44" height="28" viewBox="0 0 48 30" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20h24a6 6 0 0 0 1-11.9 9 9 0 0 0-17.2-2A6.5 6.5 0 0 0 12 20z" />
          <path d="M14 24c6 3 14 3 20 0" />
        </svg>
      </div>

      <div className="cloud-azure tool-item hover-azure tool-tip-wrap tool-tip-below">
        <span className="tool-tip">Azure · Container Apps / Cosmos DB</span>
        <svg width="44" height="28" viewBox="0 0 48 30" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 21h25a5.5 5.5 0 0 0 .8-10.9 8.5 8.5 0 0 0-16-2.4A6 6 0 0 0 11 21z" />
          <path d="M23 11l-5 8h3.5l2-4 1.5 2.5-3 1.5h6L23 11z" />
        </svg>
      </div>

      <div className="cloud-gcp tool-item hover-gcp tool-tip-wrap tool-tip-below">
        <span className="tool-tip">Google Cloud · GKE / Cloud Run</span>
        <svg width="44" height="28" viewBox="0 0 48 30" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13 21h22a5.5 5.5 0 0 0 1-10.9 8 8 0 0 0-15.2-2.2A5.8 5.8 0 0 0 13 21z" />
          <circle cx="24" cy="14" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      </div>
    </div>

    <main className="page-shell">
      {/* 2. Hero Card */}
      <section className="card-surface hero-glow" style={{ position: "relative", overflow: "visible" }}>
        {/* Rotating Kubernetes Helm */}
        <div
          className="tool-item hover-k8s tool-tip-wrap"
          style={{
            position: "absolute",
            top: "-16px",
            right: "-12px",
            zIndex: 30,
            padding: "6px",
            borderRadius: "999px",
            background: "#f7f9f9",
            border: "1px solid rgba(23,28,30,0.15)",
            boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
          }}
        >
          <span className="tool-tip">Kubernetes · Orchestrating prod</span>
          <svg className="k8s-helm-spin" width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="16" cy="16" r="8.5" />
            <circle cx="16" cy="16" r="2.5" fill="currentColor" stroke="none" />
            <line x1="16" y1="3" x2="16" y2="13.2" />
            <line x1="16" y1="18.8" x2="16" y2="29" />
            <line x1="3" y1="16" x2="13.2" y2="16" />
            <line x1="18.8" y1="16" x2="29" y2="16" />
            <line x1="6.8" y1="6.8" x2="14" y2="14" />
            <line x1="18" y1="18" x2="25.2" y2="25.2" />
            <line x1="25.2" y1="6.8" x2="18" y2="14" />
            <line x1="14" y1="18" x2="6.8" y2="25.2" />
          </svg>
        </div>

        <div style={{ padding: "40px 36px 52px" }}>
          <div className="font-mono-tech domain-badge">
            <span style={{ width: "7px", height: "7px", borderRadius: "999px", background: "#0f766e", boxShadow: "0 0 0 3px rgba(15,118,110,0.18)" }} />
            sambhavlabs.cloud
          </div>

          <h1
            className="font-display"
            style={{
              margin: 0,
              fontSize: "clamp(28px, 4.8vw, 46px)",
              fontWeight: 800,
              lineHeight: 1.12,
              color: "#171c1e",
              maxWidth: "760px",
            }}
          >
            Building resilient cloud &amp; DevOps systems that stay{" "}
            <span className="font-serif-italic" style={{ fontWeight: 400, color: "#0f766e", fontSize: "1.14em" }}>
              boring
            </span>{" "}
            in production.
          </h1>

          <p style={{ marginTop: "16px", fontSize: "15px", color: "#526065", maxWidth: "620px" }}>
            Saikiran Thummanapally · Cloud &amp; DevOps Engineer specializing in AWS, Azure, Docker, Kubernetes &amp; Terraform.
          </p>

          <div style={{ marginTop: "24px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "20px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", flex: "1 1 320px" }}>
              <Link to="/practice" className="btn-primary">
                Start Practice Lab →
              </Link>
              <a href="#projects" className="btn-secondary">
                View Case Studies
              </a>
              <a href="/Saikiran_Thummanapally.pdf" target="_blank" rel="noreferrer" className="btn-secondary">
                Resume PDF
              </a>
            </div>

            <div
              style={{
                width: "84px",
                height: "84px",
                borderRadius: "18px",
                padding: "3px",
                background: "linear-gradient(135deg, #0f766e, #0ea5e9)",
                flexShrink: 0,
              }}
            >
              <img
                src="https://github.com/saikirantpy.png"
                alt="Saikiran Thummanapally"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  borderRadius: "15px",
                  display: "block",
                  background: "#f1f5f9",
                }}
              />
            </div>
          </div>

          <div
            style={{
              marginTop: "24px",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "12px",
            }}
          >
            <a href="#experience" className="hero-tile">
              <span className="font-mono-tech" style={{ fontSize: "11px", color: "#0f766e", fontWeight: 600 }}>
                01 · Hiring a DevOps Lead?
              </span>
              <span style={{ fontSize: "12px", color: "#526065" }}>
                View capabilities &amp; Resume PDF <span className="tile-arrow">→</span>
              </span>
            </a>

            <a href="#contact" className="hero-tile">
              <span className="font-mono-tech" style={{ fontSize: "11px", color: "#0f766e", fontWeight: 600 }}>
                02 · Need Freelance Help?
              </span>
              <span style={{ fontSize: "12px", color: "#526065" }}>
                Cloud migrations &amp; K8s consulting <span className="tile-arrow">→</span>
              </span>
            </a>

            <Link to="/practice" className="hero-tile">
              <span className="font-mono-tech" style={{ fontSize: "11px", color: "#0f766e", fontWeight: 600 }}>
                03 · Learning DevOps?
              </span>
              <span style={{ fontSize: "12px", color: "#526065" }}>
                Open Practice Lab &amp; quizzes <span className="tile-arrow">→</span>
              </span>
            </Link>
          </div>
        </div>

        {/* Swimming Docker Whale */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: "40px",
            overflow: "hidden",
            borderBottomLeftRadius: "16px",
            borderBottomRightRadius: "16px",
          }}
        >
          <div className="docker-border-runner tool-item hover-docker tool-tip-wrap" style={{ display: "flex", alignItems: "flex-end", gap: "2px" }}>
            <span className="tool-tip">Docker · Shipping containers</span>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{ marginRight: "-4px", marginBottom: "4px" }}>
              <circle className="ripple-1" cx="15" cy="14" r="1.8" stroke="currentColor" strokeWidth="1.2" />
              <circle className="ripple-2" cx="12" cy="10" r="1.3" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            <div className="docker-bob-inner">
              <svg width="54" height="30" viewBox="0 0 68 40" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                <rect x="14" y="9" width="8" height="7" rx="1" fill="currentColor" fillOpacity="0.18" />
                <rect x="24" y="9" width="8" height="7" rx="1" fill="currentColor" fillOpacity="0.18" />
                <rect x="34" y="9" width="8" height="7" rx="1" fill="currentColor" fillOpacity="0.18" />
                <path d="M10 18 H46 C50 18 54 21 55 24 C57 24 60 22 62 19 C62.5 23 60.5 28 55 29 C52 34 44 36 32 36 C19 36 10 29 10 18 Z" fill="currentColor" fillOpacity="0.12" />
                <circle cx="45" cy="25" r="1.4" fill="currentColor" stroke="none" />
                <path d="M10 20 C6 19 3 16 2 13 C5 13 8 15 10 18" fill="currentColor" fillOpacity="0.2" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Compact Impact Strip */}
      <section
        className="card-surface"
        style={{
          marginTop: "20px",
          padding: "20px 24px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "16px",
        }}
      >
        {PROFILE.socialProof.map((item) => (
          <div
            key={item.label}
            style={{
              borderLeft: "2px solid #0f766e",
              paddingLeft: "12px",
            }}
          >
            <div
              className="font-display"
              style={{
                fontSize: "24px",
                fontWeight: 700,
                color: "#171c1e",
                lineHeight: 1.1,
              }}
            >
              {item.value}
            </div>
            <div style={{ fontSize: "12px", color: "#526065", marginTop: "4px" }}>
              {item.label}
            </div>
          </div>
        ))}
      </section>

      {/* 3. Section Divider 1: CI/CD & GitOps */}
      <div style={{ margin: "44px 0", display: "flex", alignItems: "center", gap: "12px" }}>
        <span className="font-mono-tech" style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.08em", color: "rgba(82,96,101,0.85)", flexShrink: 0 }}>
          CI/CD &amp; GitOps
        </span>
        <div className="tool-item hover-git tool-tip-wrap" style={{ flexShrink: 0 }}>
          <span className="tool-tip">Git &amp; GitHub · Branch &amp; Merge</span>
          <svg width="56" height="20" viewBox="0 0 60 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <line x1="2" y1="14" x2="58" y2="14" />
            <path className="flow-dash" d="M12 14 C18 14 20 5 28 5 H38 C44 5 46 14 52 14" />
            <circle cx="12" cy="14" r="2.2" fill="currentColor" />
            <circle cx="33" cy="5" r="2" fill="#f7f9f9" />
            <circle cx="52" cy="14" r="2.2" fill="currentColor" />
          </svg>
        </div>
        <div style={{ position: "relative", flex: 1, height: "28px", display: "flex", alignItems: "center", overflow: "hidden" }}>
          <div style={{ width: "100%", borderBottom: "1px dashed rgba(23,28,30,0.2)" }} />
          <div className="cicd-dot-1 tool-item hover-gha tool-tip-wrap font-mono-tech" style={{ position: "absolute", fontSize: "9px", padding: "2px 8px", borderRadius: "999px", background: "#fff", border: "1px solid rgba(23,28,30,0.15)" }}>
            <span className="tool-tip">GitHub Actions</span> GHA
          </div>
          <div className="cicd-dot-2 tool-item hover-gitlab tool-tip-wrap font-mono-tech" style={{ position: "absolute", fontSize: "9px", padding: "2px 8px", borderRadius: "999px", background: "#fff", border: "1px solid rgba(23,28,30,0.15)" }}>
            <span className="tool-tip">GitLab CI/CD</span> GL
          </div>
          <div className="cicd-dot-3 tool-item hover-jenkins tool-tip-wrap font-mono-tech" style={{ position: "absolute", fontSize: "9px", padding: "2px 8px", borderRadius: "999px", background: "#fff", border: "1px solid rgba(23,28,30,0.15)" }}>
            <span className="tool-tip">Jenkins</span> JK
          </div>
          <div className="cicd-dot-4 tool-item hover-argo tool-tip-wrap font-mono-tech" style={{ position: "absolute", fontSize: "9px", padding: "2px 8px", borderRadius: "999px", background: "#fff", border: "1px solid rgba(23,28,30,0.15)" }}>
            <span className="tool-tip">Argo CD</span> ARGO
          </div>
          <div className="cicd-dot-5 tool-item hover-octopus tool-tip-wrap font-mono-tech" style={{ position: "absolute", fontSize: "9px", padding: "2px 8px", borderRadius: "999px", background: "#fff", border: "1px solid rgba(23,28,30,0.15)" }}>
            <span className="tool-tip">Octopus Deploy</span> OCT
          </div>
        </div>
      </div>

      {/* 4. Featured Case Studies Header + IaC Icons */}
      <div id="projects" style={{ marginBottom: "24px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "16px", borderBottom: "1px solid rgba(23,28,30,0.12)", paddingBottom: "12px", scrollMarginTop: "88px" }}>
        <h2 className="font-display" style={{ margin: 0, fontSize: "24px", fontWeight: 700, color: "#171c1e" }}>
          Featured Case Studies
        </h2>

        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div className="tool-item hover-tf tool-tip-wrap font-mono-tech" style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "10px" }}>
            <span className="tool-tip">Terraform · 0 to destroy</span>
            <svg width="20" height="20" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
              <path className="tf-top" d="M18 5L27 10L18 15L9 10L18 5Z" fill="currentColor" fillOpacity="0.2" />
              <path className="tf-left" d="M8.5 11.8L17.2 16.8V27.2L8.5 22.2V11.8Z" fill="currentColor" fillOpacity="0.12" />
              <path className="tf-right" d="M27.5 11.8L18.8 16.8V27.2L27.5 22.2V11.8Z" fill="currentColor" fillOpacity="0.28" />
            </svg>
            Terraform
          </div>
          <div className="tool-item hover-ansible tool-tip-wrap font-mono-tech" style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "10px" }}>
            <span className="tool-tip">Ansible · Agentless SSH</span>
            <svg width="22" height="22" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle className="ansible-ring-1" cx="14" cy="14" r="5" />
              <circle className="ansible-ring-2" cx="14" cy="14" r="5" />
              <circle cx="14" cy="14" r="3" fill="currentColor" stroke="none" />
            </svg>
            Ansible
          </div>
          <div className="tool-item hover-helm tool-tip-wrap font-mono-tech" style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "10px" }}>
            <span className="tool-tip">Helm · Chart releases</span>
            <div className="helm-glide" style={{ display: "flex" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
                <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
              </svg>
            </div>
            Helm
          </div>
        </div>
      </div>

      {/* 5. Case Studies Grid */}
      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "20px" }}>
        <article onClick={() => setActiveProject(PROFILE.projects[1])} className="card-surface case-card" style={{ padding: "24px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "18px", cursor: "pointer" }}>
          <div>
            <span className="font-mono-tech" style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.06em", color: "#0f766e", fontWeight: 600 }}>
              Multi-Cloud · Migration
            </span>
            <h3 className="font-display" style={{ margin: "8px 0 0 0", fontSize: "18px", fontWeight: 700, color: "#171c1e" }}>
              AWS-to-Azure Migration POC
            </h3>
            <p style={{ marginTop: "10px", fontSize: "14px", color: "#526065" }}>
              7-container stack migrated from EC2 + DynamoDB (<code>OrdersTable</code>) via <code>migrate_data.py</code> to Azure Cosmos DB &amp; Container Apps.
            </p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", borderTop: "1px solid rgba(23,28,30,0.1)", paddingTop: "14px" }}>
            <a href="https://aws.sambhavlabs.cloud" target="_blank" rel="noreferrer" className="tool-item hover-dynamo font-mono-tech" style={{ fontSize: "10px", padding: "4px 8px", borderRadius: "6px", border: "1px solid rgba(23,28,30,0.12)", background: "#f7f9f9" }}>
              AWS Lab ↗
            </a>
            <a href="https://azure.sambhavlabs.cloud" target="_blank" rel="noreferrer" className="tool-item hover-azure font-mono-tech" style={{ fontSize: "10px", padding: "4px 8px", borderRadius: "6px", border: "1px solid rgba(23,28,30,0.12)", background: "#f7f9f9" }}>
              Azure POC ↗
            </a>
            <span className="tool-item hover-vault font-mono-tech" style={{ fontSize: "10px", padding: "4px 8px", borderRadius: "6px", border: "1px solid rgba(23,28,30,0.12)", background: "#f7f9f9" }}>
              Vault
            </span>
            <span className="tool-item hover-trivy font-mono-tech" style={{ fontSize: "10px", padding: "4px 8px", borderRadius: "6px", border: "1px solid rgba(23,28,30,0.12)", background: "#f7f9f9" }}>
              Trivy
            </span>
          </div>
        </article>

        <article className="card-surface case-card" style={{ padding: "24px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "18px" }}>
          <div>
            <span className="font-mono-tech" style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.06em", color: "#0f766e", fontWeight: 600 }}>
              FinOps · Infrastructure
            </span>
            <h3 className="font-display" style={{ margin: "8px 0 0 0", fontSize: "18px", fontWeight: 700, color: "#171c1e" }}>
              Cloud Cost Optimization &amp; VPS
            </h3>
            <p style={{ marginTop: "10px", fontSize: "14px", color: "#526065" }}>
              Re-architected workloads from AWS EC2 onto Hostinger KVM with Docker &amp; Caddy reverse proxy, cutting recurring cloud spend cleanly.
            </p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", borderTop: "1px solid rgba(23,28,30,0.1)", paddingTop: "14px" }}>
            <span className="tool-item hover-pg font-mono-tech" style={{ fontSize: "10px", padding: "4px 8px", borderRadius: "6px", border: "1px solid rgba(23,28,30,0.12)", background: "#f7f9f9" }}>
              PostgreSQL
            </span>
            <span className="tool-item hover-redis font-mono-tech" style={{ fontSize: "10px", padding: "4px 8px", borderRadius: "6px", border: "1px solid rgba(23,28,30,0.12)", background: "#f7f9f9" }}>
              Redis
            </span>
            <span className="tool-item hover-sonar font-mono-tech" style={{ fontSize: "10px", padding: "4px 8px", borderRadius: "6px", border: "1px solid rgba(23,28,30,0.12)", background: "#f7f9f9" }}>
              SonarQube
            </span>
          </div>
        </article>

        <article className="card-surface case-card case-card-featured" style={{ padding: "24px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "18px" }}>
          <div>
            <span className="font-mono-tech" style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.06em", color: "#0f766e", fontWeight: 600 }}>
              Cloudflare · Live Product
            </span>
            <h3 className="font-display" style={{ margin: "8px 0 0 0", fontSize: "18px", fontWeight: 700, color: "#171c1e" }}>
              SamBhavLabs Practice Hub
            </h3>
            <p style={{ marginTop: "10px", fontSize: "14px", color: "#526065" }}>
              Interactive DevOps troubleshooting arena ({questionCount} real-world scenarios, timed mock interviews, voice-to-text, and Cal.com booking) built on React, Cloudflare Workers &amp; D1.
            </p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", borderTop: "1px solid rgba(23,28,30,0.1)", paddingTop: "14px" }}>
            <Link to="/practice" className="tool-item font-mono-tech" style={{ fontSize: "10px", padding: "4px 8px", borderRadius: "6px", border: "1px solid rgba(15,118,110,0.35)", background: "#f0fdfa", color: "#0f766e", fontWeight: 600 }}>
              Open /practice →
            </Link>
            <span className="tool-item font-mono-tech" style={{ fontSize: "10px", padding: "4px 8px", borderRadius: "6px", border: "1px solid rgba(23,28,30,0.12)", background: "#f7f9f9" }}>
              Workers + D1
            </span>
            <span className="tool-item font-mono-tech" style={{ fontSize: "10px", padding: "4px 8px", borderRadius: "6px", border: "1px solid rgba(23,28,30,0.12)", background: "#f7f9f9" }}>
              {questionCount} Questions
            </span>
          </div>
        </article>
      </section>

      {/* 6. Two-Rail Networking & Observability Dividers */}
      <div style={{ margin: "48px 0", display: "grid", gap: "20px" }}>
        {/* Rail 1: NETWORKING & MESH */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            padding: "8px 0",
          }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 24"
            preserveAspectRatio="none"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: "50%",
              transform: "translateY(-50%)",
              width: "100%",
              height: "24px",
              zIndex: 0,
              pointerEvents: "none",
            }}
          >
            <path
              d="M0 12 L 1200 12"
              fill="none"
              stroke="rgba(15,118,110,0.22)"
              strokeWidth="1"
            />
            <path
              d="M0 12 L 1200 12"
              fill="none"
              stroke="transparent"
              strokeWidth="0"
            />
          </svg>
          <span
            className="font-mono-tech"
            style={{
              position: "relative",
              zIndex: 1,
              background: "#f7f9f9",
              paddingRight: "12px",
              fontSize: "10px",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "rgba(82,96,101,0.9)",
            }}
          >
            Networking &amp; Mesh
          </span>
          <div
            className="font-mono-tech"
            style={{
              position: "relative",
              zIndex: 1,
              background: "#f7f9f9",
              paddingLeft: "12px",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "18px",
              fontSize: "11px",
            }}
          >
            <span className="tool-item hover-nginx" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
              <svg width="16" height="12" viewBox="0 0 20 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M1 7h6M7 7l6-4M7 7l6 4M13 3h4M13 11h4" />
              </svg>
              Nginx
            </span>
            <span className="tool-item hover-caddy" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
              <svg width="12" height="14" viewBox="0 0 14 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="2.5" y="7" width="9" height="7" rx="1.5" />
                <path d="M4.5 7V5a2.5 2.5 0 0 1 5 0v2" />
                <circle className="caddy-blink" cx="7" cy="10.5" r="1" fill="currentColor" stroke="none" />
              </svg>
              Caddy
            </span>
            <span className="tool-item hover-traefik" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M8 2v12M2 8h12" />
                <circle cx="8" cy="8" r="2.2" fill="#f7f9f9" />
              </svg>
              Traefik
            </span>
            <span className="tool-item hover-istio" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
              <svg width="26" height="12" viewBox="0 0 32 14" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="4" cy="7" r="2.5" />
                <line x1="7" y1="7" x2="25" y2="7" strokeDasharray="3 3" />
                <circle className="data-hop" cx="8" cy="7" r="1.5" fill="currentColor" stroke="none" />
                <circle cx="28" cy="7" r="2.5" />
              </svg>
              Istio / Linkerd
            </span>
          </div>
        </div>

        {/* Rail 2: OBSERVABILITY & SCRIPTING */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            padding: "8px 0",
          }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 24"
            preserveAspectRatio="none"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: "50%",
              transform: "translateY(-50%)",
              width: "100%",
              height: "24px",
              zIndex: 0,
              pointerEvents: "none",
            }}
          >
            <path
              d="M0 12 L 1200 12"
              fill="none"
              stroke="rgba(15,118,110,0.22)"
              strokeWidth="1"
            />
            <path
              d="M0 12 L 1200 12"
              fill="none"
              stroke="transparent"
              strokeWidth="0"
            />
          </svg>
          <span
            className="font-mono-tech"
            style={{
              position: "relative",
              zIndex: 1,
              background: "#f7f9f9",
              paddingRight: "12px",
              fontSize: "10px",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "rgba(82,96,101,0.9)",
            }}
          >
            Observability &amp; Scripting
          </span>
          <div
            className="font-mono-tech"
            style={{
              position: "relative",
              zIndex: 1,
              background: "#f7f9f9",
              paddingLeft: "12px",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "18px",
              fontSize: "11px",
            }}
          >
            <span className="tool-item hover-prom" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
              <svg width="28" height="14" viewBox="0 0 36 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path className="prom-ecg" d="M1 9 H9 L12 3 L16 14 L20 6 L23 9 H35" />
              </svg>
              Prom
            </span>
            <span className="tool-item hover-grafana" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
              <span style={{ display: "inline-flex", alignItems: "flex-end", gap: "2px", height: "14px" }}>
                <span className="g-bar-1" style={{ width: "2.5px", height: "5px", background: "currentColor", borderRadius: "1px" }} />
                <span className="g-bar-2" style={{ width: "2.5px", height: "11px", background: "currentColor", borderRadius: "1px" }} />
                <span className="g-bar-3" style={{ width: "2.5px", height: "7px", background: "currentColor", borderRadius: "1px" }} />
                <span className="g-bar-4" style={{ width: "2.5px", height: "4px", background: "currentColor", borderRadius: "1px" }} />
              </span>
              Grafana
            </span>
            <span className="tool-item hover-otel" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
              <svg width="16" height="12" viewBox="0 0 20 14" fill="none" stroke="currentColor" strokeWidth="1.6">
                <rect x="1" y="2" width="14" height="4" rx="1" />
                <rect x="5" y="8" width="14" height="4" rx="1" />
              </svg>
              OTel
            </span>
            <span className="tool-item hover-loki" style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
              <span className="log-tick" style={{ display: "inline-block", fontSize: "9px" }}>▬</span>
              Loki
            </span>
            <span className="tool-item hover-pd" style={{ color: "#06ac38", display: "inline-flex", alignItems: "center", gap: "5px" }}>
              <span className="caddy-blink" style={{ display: "inline-block" }}>●</span>
              0 alerts
            </span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "2px",
                padding: "2px 6px",
                borderRadius: "4px",
                border: "1px solid rgba(23,28,30,0.2)",
                background: "#ffffff",
                color: "#171c1e",
                fontSize: "10px",
              }}
            >
              $_<span className="term-cursor" style={{ display: "inline-block", width: "5px", height: "10px", background: "#171c1e" }} />
            </span>
          </div>
        </div>
      </div>

      {/* 7. What I Build & Fix + Core Stack (2-Column Grid) */}
      <section
        id="experience"
        style={{
          marginTop: "40px",
          marginBottom: "36px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
          gap: "20px",
          scrollMarginTop: "88px",
        }}
      >
        {/* Left: What I Build & Fix */}
        <div className="card-surface" style={{ padding: "24px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "18px" }}>
          <div>
            <div
              className="font-mono-tech"
              style={{
                fontSize: "10px",
                color: "#0f766e",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                fontWeight: 600,
              }}
            >
              Execution Focus
            </div>
            <h2
              className="font-display"
              style={{ fontSize: "22px", margin: "4px 0 18px", color: "#171c1e" }}
            >
              What I Build &amp; Fix
            </h2>

            <div style={{ display: "grid", gap: "14px" }}>
              {[
                {
                  tag: "01 · Migrations",
                  title: "Cloud Migrations & Cutovers",
                  desc: "Refactoring AWS EC2 / DynamoDB stacks to Azure Container Apps, Cosmos DB, or lean Docker Compose setups with zero hardcoded keys.",
                },
                {
                  tag: "02 · Delivery",
                  title: "Production Kubernetes & CI/CD",
                  desc: "Operated 26+ production microservices on Amazon EKS with Helm, Argo CD GitOps, Jenkins, GitHub Actions, and Terraform.",
                },
                {
                  tag: "03 · Reliability & FinOps",
                  title: "Incident Triage & Cost Cleanup",
                  desc: "Fast root-cause isolation for CrashLoopBackOff, Degraded revisions, probe mismatches, and trimming wasted cloud spend.",
                },
              ].map((item) => (
                <div
                  key={item.tag}
                  style={{
                    borderLeft: "2px solid #0f766e",
                    paddingLeft: "14px",
                  }}
                >
                  <div
                    className="font-mono-tech"
                    style={{ fontSize: "10px", color: "#0f766e", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}
                  >
                    {item.tag}
                  </div>
                  <div
                    style={{
                      fontSize: "15px",
                      fontWeight: 700,
                      color: "#171c1e",
                      marginTop: "2px",
                    }}
                  >
                    {item.title}
                  </div>
                  <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#526065", lineHeight: 1.5 }}>
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              paddingTop: "14px",
              borderTop: "1px solid rgba(23,28,30,0.1)",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "10px",
            }}
          >
            <span className="font-mono-tech" style={{ fontSize: "11px", color: "#526065" }}>
              26+ EKS Microservices · 5G Edge CNF Ops
            </span>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <a
                href="/Saikiran_Thummanapally.pdf"
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
                style={{ padding: "6px 12px", fontSize: "11px" }}
              >
                Resume PDF
              </a>
              <a
                href="https://www.linkedin.com/in/thummanapally-saikiran/"
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
                style={{ padding: "6px 12px", fontSize: "11px" }}
              >
                LinkedIn ↗
              </a>
            </div>
          </div>
        </div>

        {/* Right: Capabilities & Core Stack */}
        <div className="card-surface" style={{ padding: "24px" }}>
          <div
            className="font-mono-tech"
            style={{
              fontSize: "10px",
              color: "#0f766e",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              fontWeight: 600,
            }}
          >
            Capabilities
          </div>
          <h2
            className="font-display"
            style={{ fontSize: "22px", margin: "4px 0 18px", color: "#171c1e" }}
          >
            Core Stack &amp; Consulting
          </h2>

          <div style={{ display: "grid", gap: "14px" }}>
            {[
              { label: "Cloud", items: PROFILE.skills.cloud },
              { label: "Platform & K8s", items: PROFILE.skills.platform },
              { label: "CI/CD & GitOps", items: PROFILE.skills.delivery },
              { label: "IaC & Automation", items: PROFILE.skills.iac },
              { label: "Observability", items: PROFILE.skills.observability },
              {
                label: "Languages & AI",
                items: [...PROFILE.skills.languages, ...PROFILE.skills.security],
              },
            ].map((group) => (
              <div key={group.label}>
                <div
                  className="font-mono-tech"
                  style={{ fontSize: "11px", color: "#526065", marginBottom: "6px", fontWeight: 600 }}
                >
                  {group.label}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {group.items.map((skill) => (
                    <span
                      key={skill}
                      className="font-mono-tech"
                      style={{
                        fontSize: "11px",
                        padding: "4px 9px",
                        borderRadius: "6px",
                        background: "#f1f5f9",
                        border: "1px solid rgba(23,28,30,0.1)",
                        color: "#171c1e",
                      }}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Clean Straight Blueprint Divider */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          margin: "8px 0 28px",
        }}
      >
        <div style={{ flex: 1, height: "1px", background: "rgba(23,28,30,0.12)" }} />
        <span
          className="font-mono-tech"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            fontSize: "10px",
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            color: "#0f766e",
            fontWeight: 600,
          }}
        >
          <span
            style={{
              width: "6px",
              height: "6px",
              borderRadius: "999px",
              background: "#0f766e",
              display: "inline-block",
            }}
          />
          Get in Touch
        </span>
        <div style={{ flex: 1, height: "1px", background: "rgba(23,28,30,0.12)" }} />
      </div>

      {/* Compact Architecture Strip */}
      <div className="card-surface arch-strip">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px" }}>
          <span className="font-mono-tech" style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.08em", color: "#0f766e", fontWeight: 700, marginRight: "6px" }}>
            How this site runs
          </span>
          {["React", "Cloudflare Workers", "D1 SQLite", "Cal.com", "Resend"].map((tech, i, arr) => (
            <React.Fragment key={tech}>
              <span className="font-mono-tech arch-pill">{tech}</span>
              {i < arr.length - 1 && (
                <span className="font-mono-tech" style={{ fontSize: "11px", color: "#94a3b8" }}>→</span>
              )}
            </React.Fragment>
          ))}
        </div>
        <span
          className="font-mono-tech"
          style={{
            fontSize: "11px",
            color: "#526065",
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          Edge-hosted · low-cost · zero servers to patch
          <VisitorCounter/>
        </span>
      </div>

      {/* 8. Contact / Footer */}
      <footer id="contact" className="card-surface" style={{ padding: "32px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "20px", scrollMarginTop: "88px" }}>
        <div>
          <span className="font-mono-tech" style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.08em", color: "#0f766e", fontWeight: 600 }}>
            Available for work
          </span>
          <h2 className="font-display" style={{ margin: "4px 0 0 0", fontSize: "22px", fontWeight: 700, color: "#171c1e" }}>
            Let&apos;s build boring, reliable infrastructure.
          </h2>
          <p style={{ margin: "6px 0 0 0", fontSize: "14px", color: "#526065" }}>
            Open to full-time Cloud/DevOps roles and freelance consulting engagements.
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px", alignItems: "flex-start" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            <CalBookingModal
              calLink="thummanapally-saikiran-87mnjy/discovery-call"
              buttonLabel="Book 15-Min Call →"
              buttonClassName="btn-primary"
            />
            <a href={`mailto:${PROFILE.contact.email}`} className="btn-secondary">
              Email Me ↗
            </a>
            <a href="/Saikiran_Thummanapally.pdf" target="_blank" rel="noreferrer" className="btn-secondary">
              Resume PDF
            </a>
            <a href="https://www.linkedin.com/in/thummanapally-saikiran/" target="_blank" rel="noreferrer" className="btn-secondary">
              LinkedIn
            </a>
            <a href="https://github.com/saikirantpy" target="_blank" rel="noreferrer" className="btn-secondary">
              GitHub
            </a>
          </div>

          {!showPhone ? (
            <button
              type="button"
              onClick={() => setShowPhone(true)}
              className="btn-secondary"
              style={{ fontSize: "12px" }}
            >
              Show Phone / Call / WhatsApp
            </button>
          ) : (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "10px",
                padding: "8px 12px",
                borderRadius: "10px",
                background: "#f8fafc",
                border: "1px solid rgba(23,28,30,0.12)",
              }}
            >
              <span className="font-mono-tech" style={{ fontSize: "13px", color: "#0f766e", fontWeight: 600 }}>
                {PROFILE.contact.phone}
              </span>
              <a href="tel:+919177306404" className="btn-secondary" style={{ padding: "5px 10px", fontSize: "11px" }}>
                Call
              </a>
              <a
                href="https://wa.me/919177306404"
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
                style={{ padding: "5px 10px", fontSize: "11px" }}
              >
                WhatsApp ↗
              </a>
            </div>
          )}
        </div>

        <form
          onSubmit={handleInquirySubmit}
          style={{
            width: "100%",
            marginTop: "12px",
            paddingTop: "20px",
            borderTop: "1px solid rgba(23,28,30,0.1)",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "12px",
          }}
        >
          <input
            type="text"
            required
            placeholder="Your name"
            value={inquiryName}
            onChange={(e) => setInquiryName(e.target.value)}
            style={{
              padding: "10px 12px",
              borderRadius: "8px",
              border: "1px solid rgba(23,28,30,0.15)",
              background: "#f8fafc",
              fontSize: "13px",
              color: "#171c1e",
            }}
          />
          <input
            type="email"
            required
            placeholder="Work email"
            value={inquiryEmail}
            onChange={(e) => setInquiryEmail(e.target.value)}
            style={{
              padding: "10px 12px",
              borderRadius: "8px",
              border: "1px solid rgba(23,28,30,0.15)",
              background: "#f8fafc",
              fontSize: "13px",
              color: "#171c1e",
            }}
          />
          <input
            type="text"
            required
            placeholder="Role or freelance project details..."
            value={inquiryMessage}
            onChange={(e) => setInquiryMessage(e.target.value)}
            style={{
              gridColumn: "1 / -1",
              padding: "10px 12px",
              borderRadius: "8px",
              border: "1px solid rgba(23,28,30,0.15)",
              background: "#f8fafc",
              fontSize: "13px",
              color: "#171c1e",
            }}
          />
          <div style={{ gridColumn: "1 / -1", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
            <button
              type="submit"
              disabled={inquiryStatus === "sending"}
              className="btn-primary"
              style={{ fontSize: "13px" }}
            >
              {inquiryStatus === "sending" ? "Sending..." : "Send Inquiry →"}
            </button>
            {inquiryStatus === "sent" && (
              <span className="font-mono-tech" style={{ fontSize: "12px", color: "#0f766e", fontWeight: 600 }}>
                Message saved ✓ I&apos;ll reply shortly.
              </span>
            )}
            {inquiryStatus === "error" && (
              <span className="font-mono-tech" style={{ fontSize: "12px", color: "#b91c1c" }}>
                Could not send right now — please use Copy Email or WhatsApp.
              </span>
            )}
          </div>
        </form>
      </footer>

      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveProject(null)}
          style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(23, 28, 30, 0.45)", backdropFilter: "blur(3px)", display: "flex", justifyContent: "flex-end" }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ width: "100%", maxWidth: "600px", height: "100%", overflowY: "auto", background: "#ffffff", borderLeft: "1px solid rgba(23,28,30,0.12)", padding: "84px 24px 48px", color: "#171c1e", boxShadow: "-12px 0 32px rgba(23,28,30,0.12)" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", marginBottom: "18px" }}>
              <div>
                <div className="font-mono-tech" style={{ fontSize: "11px", color: "#0f766e", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "6px", fontWeight: 600 }}>
                  {activeProject.category} · {activeProject.year}
                </div>
                <h2 className="font-display" style={{ fontSize: "24px", margin: 0, lineHeight: 1.25 }}>
                  {activeProject.title}
                </h2>
              </div>
              <button type="button" onClick={() => setActiveProject(null)} className="btn-secondary" style={{ padding: "6px 12px", fontSize: "12px" }}>
                ✕ Close
              </button>
            </div>

            <p style={{ color: "#526065", fontSize: "14px", marginTop: 0 }}>{activeProject.tagline}</p>

            <div style={{ display: "grid", gap: "12px", margin: "20px 0" }}>
              {[
                { label: "Challenge", text: activeProject.challenge },
                { label: "Architecture & Solution", text: activeProject.solution },
                { label: "Outcome & Impact", text: activeProject.impact },
              ].map((item) => (
                <div key={item.label} style={{ padding: "14px", borderRadius: "12px", background: "#f8fafc", border: "1px solid rgba(23,28,30,0.08)" }}>
                  <div className="font-mono-tech" style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.08em", color: "#0f766e", marginBottom: "6px", fontWeight: 600 }}>
                    {item.label}
                  </div>
                  <p style={{ margin: 0, fontSize: "13px", color: "#334155" }}>{item.text}</p>
                </div>
              ))}
            </div>

            <div style={{ borderTop: "1px solid rgba(23,28,30,0.1)", paddingTop: "20px" }}>
              <div
                style={{
                  padding: "16px",
                  borderRadius: "12px",
                  background: "#f0fdfa",
                  border: "1px solid rgba(15,118,110,0.22)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                <div className="font-mono-tech" style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.08em", color: "#0f766e", fontWeight: 700 }}>
                  Interactive Walkthrough
                </div>
                <p style={{ margin: 0, fontSize: "13px", color: "#334155", lineHeight: 1.5 }}>
                  Google Sites prevents inline embedding on external domains. Open the full animated AWS-to-Azure migration architecture walkthrough directly in a new tab:
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                  <a
                    href={activeProject.poc.url || "https://sites.google.com/view/awstoazuremulti-cloudmigration/full-page-embed"}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary"
                  >
                    Open Architecture Walkthrough ↗
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  </>
  );
};

const PracticePage: React.FC = () => {
  const [tab, setTab] = useState<"quiz" | "mock">("quiz");

  return (
    <main className="page-shell" style={{ paddingTop: "36px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "16px", marginBottom: "24px" }}>
        <div>
          <span className="font-mono-tech" style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.08em", color: "#0f766e", fontWeight: 600 }}>
            SamBhavLabs Practice Lab
          </span>
          <h1 className="font-display" style={{ margin: "4px 0 0 0", fontSize: "28px", fontWeight: 800, color: "#171c1e" }}>
            Quiz Arena &amp; Mock Interviews
          </h1>
        </div>

        <div style={{ display: "flex", gap: "8px" }}>
          <button
            type="button"
            onClick={() => setTab("quiz")}
            className={tab === "quiz" ? "btn-primary" : "btn-secondary"}
          >
            Quiz Arena
          </button>
          <button
            type="button"
            onClick={() => setTab("mock")}
            className={tab === "mock" ? "btn-primary" : "btn-secondary"}
          >
            Mock Interviews
          </button>
        </div>
      </div>

      {/* Compact above-the-fold booking banner */}
      <div
        className="card-surface"
        style={{
          padding: "14px 20px",
          marginBottom: "20px",
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          alignItems: "center",
          justifyContent: "space-between",
          borderLeft: "4px solid #0f766e",
          background: "linear-gradient(90deg, #f0fdfa 0%, #ffffff 60%)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          <span
            className="font-mono-tech"
            style={{
              fontSize: "10px",
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: "#0f766e",
            }}
          >
            Free 1:1 Sessions · Google Meet
          </span>
          <span style={{ fontSize: "14px", fontWeight: 600, color: "#171c1e" }}>
            Need a live mock walkthrough or help with a cloud setup?
          </span>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
          <CalBookingModal
            calLink="thummanapally-saikiran-87mnjy/devops-mock-interview-walkthrough"
            buttonLabel="Book 30-Min Mock →"
            buttonClassName="btn-primary"
          />
          <CalBookingModal
            calLink="thummanapally-saikiran-87mnjy/discovery-call"
            buttonLabel="15-Min Cloud Call"
            buttonClassName="btn-secondary"
          />
        </div>
      </div>

      {tab === "quiz" ? <QuizArena /> : <MockInterviewRunner />}
    </main>
  );
};

const AdminPage: React.FC = () => (
  <main className="page-shell" style={{ paddingTop: "36px" }}>
    <AdminQuestionForm />
  </main>
);

const activeStyle: React.CSSProperties = { color: "#0f766e", fontWeight: 600 };

const HeaderNav: React.FC = () => {
  const { pathname, hash } = useLocation();
  const isProjects = pathname === "/" && hash === "#projects";
  const isContact = pathname === "/" && hash === "#contact";
  const isPortfolio = pathname === "/" && !isProjects && !isContact;

  useEffect(() => {
    if (pathname === "/" && hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    } else if (pathname === "/" && !hash) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [pathname, hash]);

  return (
    <nav
      className="font-mono-tech"
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: "14px",
        fontSize: "12px",
        color: "#526065",
      }}
    >
      <Link to="/" style={isPortfolio ? activeStyle : undefined}>
        Portfolio
      </Link>
      <NavLink
        to="/practice"
        style={({ isActive }) => (isActive ? activeStyle : undefined)}
      >
        Practice
      </NavLink>
      <Link to="/#projects" style={isProjects ? activeStyle : undefined}>
        Projects
      </Link>
      <Link to="/#contact" style={isContact ? activeStyle : undefined}>
        Contact
      </Link>
    </nav>
  );
};

export function App() {
  const [isPaused, setIsPaused] = useState(
    () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
  );
  const [argoText, setArgoText] = useState("prod: healthy");
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("motion-paused", isPaused);
  }, [isPaused]);

  const handleArgoClick = () => {
    if (argoText === "syncing...") return;
    setArgoText("syncing...");
    window.setTimeout(() => {
      setArgoText("synced ✓");
      setShowToast(true);
      window.setTimeout(() => {
        setShowToast(false);
        setArgoText("prod: healthy");
      }, 1900);
    }, 550);
  };

  return (
    <div className="blueprint-bg">
    <BrowserRouter>
      {/* Sticky Top Navbar */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          borderBottom: "1px solid rgba(23,28,30,0.1)",
          background: "rgba(247,249,249,0.88)",
          backdropFilter: "blur(10px)",
        }}
      >
        <div
          style={{
            maxWidth: "1024px",
            margin: "0 auto",
            padding: "10px 16px",
            minHeight: "64px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px",
          }}
        >
          <Link to="/" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span
              className="font-mono-tech"
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "8px",
                background: "#171c1e",
                color: "#f7f9f9",
                fontSize: "12px",
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              SB
            </span>
            <span className="font-display" style={{ fontWeight: 700, fontSize: "18px", color: "#171c1e" }}>
              SamBhavLabs
            </span>
          </Link>

          <HeaderNav />

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px" }}>
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              className="font-mono-tech"
              style={{
                fontSize: "11px",
                padding: "6px 12px",
                borderRadius: "999px",
                border: "1px solid rgba(23,28,30,0.15)",
                background: "rgba(255,255,255,0.85)",
                color: "#171c1e",
                cursor: "pointer",
              }}
            >
              {isPaused ? "Resume" : "Pause All"}
              
            </button>

            <button
              type="button"
              onClick={handleArgoClick}
              className="font-mono-tech"
              style={{
                fontSize: "11px",
                padding: "6px 12px",
                borderRadius: "999px",
                border: "1px solid rgba(15,118,110,0.3)",
                background: "rgba(255,255,255,0.9)",
                color: "#0f766e",
                cursor: "pointer",
              }}
            >
              {argoText}
            </button>
          </div>
        </div>
      </header>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/practice" element={<PracticePage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>

      {/* Argo CD Sync Toast */}
      <div className={`sync-toast ${showToast ? "show" : ""}`} role="status" aria-live="polite">
        argocd: prod synced — 0 drift detected ✓
      </div>
    </BrowserRouter>
    </div>
  );
}

export default App;