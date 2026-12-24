import { useEffect, useState, FormEvent } from "react";
import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import { PROFILE, Project } from "./content/profile";
import { PocEmbed } from "./components/PocEmbed";

const GITHUB_AVATAR = "https://github.com/saikirantpy.png";
const PHONE_TEL = "tel:+919177306404";
const PHONE_WA = "https://wa.me/919177306404";

/* ── Shared Two-Rail DNA Double-Helix Divider SVG ── */
function DnaRailTrack() {
  return (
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
        className="dna-strand-a"
        d="M0 12 Q 75 2, 150 12 T 300 12 T 450 12 T 600 12 T 750 12 T 900 12 T 1050 12 T 1200 12"
        fill="none"
        stroke="rgba(6, 182, 212, 0.35)"
        strokeWidth="1.2"
      />
      <path
        className="dna-strand-b"
        d="M0 12 Q 75 22, 150 12 T 300 12 T 450 12 T 600 12 T 750 12 T 900 12 T 1050 12 T 1200 12"
        fill="none"
        stroke="rgba(148, 163, 184, 0.25)"
        strokeWidth="1.2"
      />
    </svg>
  );
}

/* ── Sticky Header Navbar ── */
function HeaderNav({
  isPaused,
  onTogglePause,
  onArgoSync,
}: {
  isPaused: boolean;
  onTogglePause: () => void;
  onArgoSync: () => void;
}) {
  const location = useLocation();
  const isHome = location.pathname === "/";

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 40,
        background: "rgba(11, 17, 32, 0.82)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid #1e293b",
      }}
    >
      <div
        style={{
          maxWidth: "1040px",
          margin: "0 auto",
          padding: "12px 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        <Link to="/" style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
          <span
            className="font-mono-tech"
            style={{
              width: "30px",
              height: "30px",
              borderRadius: "8px",
              background: "rgba(6, 182, 212, 0.14)",
              border: "1px solid rgba(6, 182, 212, 0.45)",
              color: "#22d3ee",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: "12px",
            }}
          >
            {PROFILE.brand.mark}
          </span>
          <span className="font-display" style={{ fontWeight: 700, fontSize: "18px", color: "#f1f5f9" }}>
            SamBhavLabs
          </span>
        </Link>

        <nav
          className="font-mono-tech"
          style={{ display: "flex", alignItems: "center", gap: "14px", fontSize: "12px", flexWrap: "wrap" }}
        >
          {isHome ? (
            <>
              <a href="#projects" style={{ color: "#94a3b8" }}>
                Case Studies
              </a>
              <a href="#experience" style={{ color: "#94a3b8" }}>
                Experience
              </a>
              <a href="#contact" style={{ color: "#94a3b8" }}>
                Contact
              </a>
            </>
          ) : (
            <Link to="/" style={{ color: "#94a3b8" }}>
              ← Home
            </Link>
          )}
          <Link to="/practice" style={{ color: "#22d3ee", fontWeight: 600 }}>
            Practice Lab
          </Link>
          <button
            type="button"
            onClick={onArgoSync}
            className="tool-item hover-argo"
            style={{
              background: "transparent",
              border: "1px solid #334155",
              borderRadius: "999px",
              padding: "4px 10px",
              fontSize: "11px",
              fontFamily: "var(--font-mono)",
              cursor: "pointer",
            }}
          >
            sync ✓
          </button>
          <button
            type="button"
            onClick={onTogglePause}
            style={{
              background: "#0f172a",
              color: "#e2e8f0",
              border: "1px solid #334155",
              borderRadius: "999px",
              padding: "4px 12px",
              fontSize: "11px",
              fontFamily: "var(--font-mono)",
              cursor: "pointer",
            }}
          >
            {isPaused ? "Resume" : "Pause All"}
          </button>
        </nav>
      </div>
    </header>
  );
}

/* ── Case Study Slide-Over Drawer ── */
function ProjectDrawer({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 60,
        background: "rgba(2, 6, 23, 0.78)",
        backdropFilter: "blur(4px)",
        display: "flex",
        justifyContent: "flex-end",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "620px",
          height: "100%",
          overflowY: "auto",
          background: "#0f172a",
          borderLeft: "1px solid #1e293b",
          padding: "28px 24px 48px",
          color: "#f1f5f9",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", marginBottom: "20px" }}>
          <div>
            <div className="font-mono-tech" style={{ fontSize: "11px", color: "#22d3ee", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "6px" }}>
              {project.category} · {project.year}
            </div>
            <h2 className="font-display" style={{ fontSize: "24px", margin: 0, lineHeight: 1.25 }}>
              {project.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary"
            style={{ padding: "6px 12px", fontSize: "12px" }}
          >
            ✕ Close
          </button>
        </div>

        <p style={{ color: "#cbd5e1", fontSize: "14px", marginTop: 0 }}>{project.tagline}</p>

        {/* Metrics Strip */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
            gap: "10px",
            margin: "20px 0",
          }}
        >
          {project.metrics.map((m) => (
            <div
              key={m.label}
              style={{
                padding: "12px",
                borderRadius: "10px",
                background: "#0b1120",
                border: "1px solid #1e293b",
              }}
            >
              <div className="font-mono-tech" style={{ fontSize: "13px", color: "#22d3ee", fontWeight: 600 }}>
                {m.value}
              </div>
              <div style={{ fontSize: "11px", color: "#94a3b8", marginTop: "2px" }}>{m.label}</div>
            </div>
          ))}
        </div>

        {/* Challenge / Solution / Impact */}
        <div style={{ display: "grid", gap: "14px", marginBottom: "22px" }}>
          {[
            { label: "Challenge", text: project.challenge },
            { label: "Architecture & Solution", text: project.solution },
            { label: "Outcome & Impact", text: project.impact },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                padding: "14px",
                borderRadius: "12px",
                background: "rgba(11, 17, 32, 0.7)",
                border: "1px solid #1e293b",
              }}
            >
              <div className="font-mono-tech" style={{ fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.08em", color: "#06b6d4", marginBottom: "6px" }}>
                {item.label}
              </div>
              <p style={{ margin: 0, fontSize: "13px", color: "#e2e8f0" }}>{item.text}</p>
            </div>
          ))}
        </div>

        {/* Stack Badges */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "22px" }}>
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="font-mono-tech"
              style={{
                fontSize: "11px",
                padding: "4px 10px",
                borderRadius: "999px",
                background: "rgba(6, 182, 212, 0.1)",
                border: "1px solid rgba(6, 182, 212, 0.3)",
                color: "#67e8f9",
              }}
            >
              {tech}
            </span>
          ))}
        </div>

        {/* Links */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "24px" }}>
          {project.repoUrl && (
            <a href={project.repoUrl} target="_blank" rel="noreferrer" className="btn-secondary">
              View GitHub Repo ↗
            </a>
          )}
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noreferrer" className="btn-primary">
              Open Live App ↗
            </a>
          )}
        </div>

        {/* PocEmbed Slot */}
        <div style={{ borderTop: "1px solid #1e293b", paddingTop: "20px" }}>
          <PocEmbed poc={project.poc} />
        </div>
      </div>
    </div>
  );
}

/* ── Home Page ── */
function HomePage() {
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [showPhone, setShowPhone] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Contact Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [inquiryType, setInquiryType] = useState("Full-Time / Lead Role");
  const [message, setMessage] = useState("");
  const [formStatus, setFormStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [formError, setFormError] = useState("");

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.contact.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const jumpToFreelance = () => {
    setInquiryType("Freelance Project");
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormStatus("sending");
    setFormError("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          inquiry_type: inquiryType,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to send message.");
      }
      setFormStatus("sent");
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setFormStatus("error");
      setFormError((err as Error).message || "Could not send message. Please try again.");
    }
  };

  return (
    <main className="page-shell">
      {/* 1. Hero Card with GitHub Auto-Sync Avatar + 3-Way Audience Routing */}
      <section
        className="card-surface"
        style={{
          marginTop: "28px",
          padding: "32px 24px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Swimming Docker whale bottom border accent */}
        <div className="docker-border-runner" style={{ opacity: 0.45, pointerEvents: "none" }}>
          <div className="docker-bob-inner font-mono-tech" style={{ fontSize: "11px", color: "#38bdf8" }}>
            🐳
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "24px",
          }}
        >
          <div style={{ flex: "1 1 320px" }}>
            <div
              className="font-mono-tech"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "4px 12px",
                borderRadius: "999px",
                border: "1px solid rgba(6, 182, 212, 0.35)",
                background: "rgba(6, 182, 212, 0.1)",
                color: "#22d3ee",
                fontSize: "11px",
                marginBottom: "14px",
              }}
            >
              <span className="caddy-blink" style={{ display: "inline-block", width: "7px", height: "7px", borderRadius: "999px", background: "#22c55e" }} />
              {PROFILE.brand.availability}
            </div>

            <h1 className="font-display" style={{ fontSize: "clamp(28px, 4.2vw, 40px)", margin: "0 0 10px", lineHeight: 1.15, color: "#f8fafc" }}>
              {PROFILE.brand.personName}
            </h1>
            <p className="font-mono-tech" style={{ fontSize: "13px", color: "#22d3ee", margin: "0 0 12px" }}>
              {PROFILE.brand.role} · {PROFILE.brand.location}
            </p>
            <p style={{ color: "#cbd5e1", fontSize: "15px", maxWidth: "600px", margin: "0 0 22px" }}>
              {PROFILE.brand.summary}
            </p>
          </div>

          {/* GitHub Auto-Sync Avatar */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
            <div
              style={{
                width: "126px",
                height: "126px",
                borderRadius: "24px",
                padding: "3px",
                background: "linear-gradient(135deg, #06b6d4, #3b82f6, #14b8a6)",
                boxShadow: "0 0 28px rgba(6, 182, 212, 0.25)",
              }}
            >
              <img
                src={GITHUB_AVATAR}
                alt={PROFILE.brand.personName}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  borderRadius: "21px",
                  display: "block",
                  background: "#0f172a",
                }}
              />
            </div>
            <span className="font-mono-tech" style={{ fontSize: "10px", color: "#94a3b8" }}>
              @saikirantpy
            </span>
          </div>
        </div>

        {/* 3-Way Audience Routing Right Above the Fold */}
        <div
          style={{
            marginTop: "20px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "12px",
          }}
        >
          <a
            href="#experience"
            style={{
              padding: "14px 16px",
              borderRadius: "12px",
              border: "1px solid #334155",
              background: "rgba(15, 23, 42, 0.85)",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              transition: "border-color 0.2s ease",
            }}
          >
            <span className="font-mono-tech" style={{ fontSize: "11px", color: "#22d3ee", fontWeight: 600 }}>
              01 · Hiring a DevOps Lead?
            </span>
            <span style={{ fontSize: "12px", color: "#94a3b8" }}>
              Jump to ~7 yrs experience, EKS scale &amp; Resume PDF →
            </span>
          </a>

          <button
            type="button"
            onClick={jumpToFreelance}
            style={{
              padding: "14px 16px",
              borderRadius: "12px",
              border: "1px solid #334155",
              background: "rgba(15, 23, 42, 0.85)",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              textAlign: "left",
              cursor: "pointer",
            }}
          >
            <span className="font-mono-tech" style={{ fontSize: "11px", color: "#34d399", fontWeight: 600 }}>
              02 · Need Freelance Help?
            </span>
            <span style={{ fontSize: "12px", color: "#94a3b8" }}>
              AWS/Azure migrations, K8s &amp; CI/CD consulting →
            </span>
          </button>

          <Link
            to="/practice"
            style={{
              padding: "14px 16px",
              borderRadius: "12px",
              border: "1px solid #334155",
              background: "rgba(15, 23, 42, 0.85)",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
            }}
          >
            <span className="font-mono-tech" style={{ fontSize: "11px", color: "#fbbf24", fontWeight: 600 }}>
              03 · Learning DevOps?
            </span>
            <span style={{ fontSize: "12px", color: "#94a3b8" }}>
              Open the Quiz Arena &amp; troubleshooting Practice Lab →
            </span>
          </Link>
        </div>
      </section>

      {/* 2. Compact Impact Strip */}
      <section
        className="card-surface"
        style={{
          marginTop: "20px",
          padding: "18px 20px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "16px",
        }}
      >
        {PROFILE.socialProof.map((item) => (
          <div key={item.label} style={{ borderLeft: "2px solid #06b6d4", paddingLeft: "12px" }}>
            <div className="font-display" style={{ fontSize: "24px", fontWeight: 700, color: "#f8fafc", lineHeight: 1.1 }}>
              {item.value}
            </div>
            <div style={{ fontSize: "12px", color: "#94a3b8", marginTop: "4px" }}>{item.label}</div>
          </div>
        ))}
      </section>

      {/* 3. Expandable Case Study Cards */}
      <section id="projects" style={{ marginTop: "44px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "12px", marginBottom: "18px" }}>
          <div>
            <div className="font-mono-tech" style={{ fontSize: "11px", color: "#06b6d4", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Proof of Work
            </div>
            <h2 className="font-display" style={{ fontSize: "26px", margin: "4px 0 0", color: "#f8fafc" }}>
              Case Studies &amp; Live POCs
            </h2>
          </div>
          <span className="font-mono-tech" style={{ fontSize: "11px", color: "#94a3b8" }}>
            Click any card to open architecture &amp; details →
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "16px",
          }}
        >
          {PROFILE.projects.map((project) => (
            <button
              key={project.slug}
              type="button"
              onClick={() => setActiveProject(project)}
              className="card-surface"
              style={{
                padding: "22px",
                textAlign: "left",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "14px",
                transition: "border-color 0.2s ease, transform 0.2s ease",
              }}
            >
              <div>
                <div className="font-mono-tech" style={{ fontSize: "10px", color: "#22d3ee", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "8px" }}>
                  {project.category} · {project.year}
                </div>
                <h3 className="font-display" style={{ fontSize: "18px", margin: "0 0 8px", color: "#f8fafc" }}>
                  {project.title}
                </h3>
                <p style={{ fontSize: "13px", color: "#94a3b8", margin: 0 }}>{project.tagline}</p>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {project.stack.slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="font-mono-tech"
                      style={{
                        fontSize: "10px",
                        padding: "3px 8px",
                        borderRadius: "6px",
                        background: "#0b1120",
                        border: "1px solid #334155",
                        color: "#cbd5e1",
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <span className="font-mono-tech" style={{ fontSize: "11px", color: "#22d3ee" }}>
                  Inspect →
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. Two-Column Experience & Capabilities Section */}
      <section
        id="experience"
        style={{
          marginTop: "48px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "20px",
        }}
      >
        {/* Left: Experience Timeline */}
        <div className="card-surface" style={{ padding: "24px" }}>
          <div className="font-mono-tech" style={{ fontSize: "11px", color: "#06b6d4", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Career Track
          </div>
          <h2 className="font-display" style={{ fontSize: "22px", margin: "4px 0 18px", color: "#f8fafc" }}>
            Experience
          </h2>

          <div style={{ display: "grid", gap: "18px" }}>
            {PROFILE.experience.map((exp) => (
              <div key={exp.company} style={{ borderLeft: "2px solid #1e293b", paddingLeft: "14px" }}>
                <div className="font-mono-tech" style={{ fontSize: "11px", color: "#22d3ee" }}>
                  {exp.period}
                </div>
                <div style={{ fontSize: "15px", fontWeight: 600, color: "#f8fafc", marginTop: "2px" }}>
                  {exp.role}
                </div>
                <div style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "6px" }}>
                  {exp.company} · {exp.location}
                </div>
                <ul style={{ margin: 0, paddingLeft: "16px", color: "#cbd5e1", fontSize: "12.5px", display: "grid", gap: "4px" }}>
                  {exp.highlights.slice(0, 3).map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Capabilities & Core Stack */}
        <div className="card-surface" style={{ padding: "24px" }}>
          <div className="font-mono-tech" style={{ fontSize: "11px", color: "#06b6d4", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Capabilities
          </div>
          <h2 className="font-display" style={{ fontSize: "22px", margin: "4px 0 18px", color: "#f8fafc" }}>
            Core Stack &amp; Consulting
          </h2>

          <div style={{ display: "grid", gap: "14px" }}>
            {[
              { label: "Cloud", items: PROFILE.skills.cloud },
              { label: "Platform & K8s", items: PROFILE.skills.platform },
              { label: "CI/CD & GitOps", items: PROFILE.skills.delivery },
              { label: "IaC & Automation", items: PROFILE.skills.iac },
              { label: "Observability", items: PROFILE.skills.observability },
              { label: "Languages & AI", items: [...PROFILE.skills.languages, ...PROFILE.skills.security] },
            ].map((group) => (
              <div key={group.label}>
                <div className="font-mono-tech" style={{ fontSize: "11px", color: "#94a3b8", marginBottom: "6px" }}>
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
                        background: "#0b1120",
                        border: "1px solid #1e293b",
                        color: "#e2e8f0",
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

      {/* 5. Two-Rail DNA Double-Helix Networking & Observability Dividers */}
      <section style={{ margin: "48px 0", display: "grid", gap: "20px" }}>
        {/* Rail 1: NETWORKING & MESH */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            padding: "10px 0",
          }}
        >
          <DnaRailTrack />
          <span
            className="font-mono-tech"
            style={{
              position: "relative",
              zIndex: 1,
              background: "#0b1120",
              padding: "2px 12px 2px 0",
              fontSize: "10px",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "#94a3b8",
            }}
          >
            Networking &amp; Mesh
          </span>
          <div
            className="font-mono-tech"
            style={{
              position: "relative",
              zIndex: 1,
              background: "#0b1120",
              padding: "2px 0 2px 12px",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "18px",
              fontSize: "11px",
            }}
          >
            <span className="tool-item hover-nginx">Nginx</span>
            <span className="tool-item hover-caddy" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
              <span className="caddy-blink" style={{ width: "6px", height: "6px", borderRadius: "999px", background: "currentColor", display: "inline-block" }} />
              Caddy
            </span>
            <span className="tool-item hover-traefik">Traefik</span>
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
            padding: "10px 0",
          }}
        >
          <DnaRailTrack />
          <span
            className="font-mono-tech"
            style={{
              position: "relative",
              zIndex: 1,
              background: "#0b1120",
              padding: "2px 12px 2px 0",
              fontSize: "10px",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "#94a3b8",
            }}
          >
            Observability &amp; Scripting
          </span>
          <div
            className="font-mono-tech"
            style={{
              position: "relative",
              zIndex: 1,
              background: "#0b1120",
              padding: "2px 0 2px 12px",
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
            <span className="tool-item hover-otel">OTel</span>
            <span className="tool-item hover-loki" style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
              <span className="log-tick" style={{ display: "inline-block", fontSize: "9px" }}>▬</span>
              Loki
            </span>
            <span className="tool-item hover-pd" style={{ color: "#22c55e", display: "inline-flex", alignItems: "center", gap: "5px" }}>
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
                border: "1px solid #334155",
                background: "#0f172a",
                color: "#22d3ee",
                fontSize: "10px",
              }}
            >
              $_<span className="term-cursor" style={{ display: "inline-block", width: "5px", height: "10px", background: "#22d3ee" }} />
            </span>
          </div>
        </div>
      </section>

      {/* 6. Split Contact Command Center (1-Click Phone Reveal + D1 Inquiry Form) */}
      <section
        id="contact"
        className="card-surface"
        style={{
          padding: "28px 24px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
          gap: "28px",
        }}
      >
        {/* Left: Direct Channels & 1-Click Phone Reveal */}
        <div>
          <div
            className="font-mono-tech"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "10px",
              color: "#22c55e",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              marginBottom: "8px",
            }}
          >
            <span className="caddy-blink" style={{ width: "6px", height: "6px", borderRadius: "999px", background: "#22c55e", display: "inline-block" }} />
            Available · IST (UTC+5:30)
          </div>
          <h2 className="font-display" style={{ fontSize: "26px", margin: "0 0 10px", color: "#f8fafc" }}>
            Let&apos;s work together
          </h2>
          <p style={{ color: "#94a3b8", fontSize: "13.5px", margin: "0 0 20px" }}>
            Reach out for Senior DevOps / SRE roles, AWS-to-Azure migrations, Kubernetes delivery, or hands-on Practice Lab feedback.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "18px" }}>
            <button type="button" onClick={handleCopyEmail} className="btn-primary">
              {copiedEmail ? "Email Copied ✓" : "Copy Email"}
            </button>
            <a href={PROFILE.contact.resumeUrl} target="_blank" rel="noreferrer" className="btn-secondary">
              Resume PDF ↓
            </a>
            <a href={PROFILE.contact.linkedin} target="_blank" rel="noreferrer" className="btn-secondary">
              LinkedIn ↗
            </a>
            <a href={PROFILE.contact.github} target="_blank" rel="noreferrer" className="btn-secondary">
              GitHub ↗
            </a>
          </div>

          {/* 1-Click Phone Reveal (Spam-Bot Protection) */}
          <div
            style={{
              padding: "14px",
              borderRadius: "12px",
              background: "#0b1120",
              border: "1px solid #1e293b",
            }}
          >
            {!showPhone ? (
              <button
                type="button"
                onClick={() => setShowPhone(true)}
                className="btn-secondary"
                style={{ width: "100%", justifyContent: "center" }}
              >
                Show Phone / Call / WhatsApp
              </button>
            ) : (
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
                <span className="font-mono-tech" style={{ fontSize: "13px", color: "#22d3ee", fontWeight: 600 }}>
                  {PROFILE.contact.phone}
                </span>
                <div style={{ display: "flex", gap: "8px" }}>
                  <a href={PHONE_TEL} className="btn-secondary" style={{ padding: "6px 12px", fontSize: "11px" }}>
                    Call
                  </a>
                  <a
                    href={PHONE_WA}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary"
                    style={{ padding: "6px 12px", fontSize: "11px" }}
                  >
                    WhatsApp ↗
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: D1-Backed Inquiry Form */}
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "12px" }}>
          <div className="font-mono-tech" style={{ fontSize: "11px", color: "#06b6d4", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Send a quick message
          </div>
          <input
            type="text"
            required
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="slate-input"
          />
          <input
            type="email"
            required
            placeholder="Your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="slate-input"
          />
          <select
            value={inquiryType}
            onChange={(e) => setInquiryType(e.target.value)}
            className="slate-input"
          >
            <option value="Full-Time / Lead Role">Full-Time / Lead Role</option>
            <option value="Freelance Project">Freelance Project</option>
            <option value="General / Practice Lab">General / Practice Lab</option>
          </select>
          <textarea
            required
            rows={3}
            placeholder="Tell me about the role, project, or question..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="slate-input"
          />
          <button type="submit" disabled={formStatus === "sending"} className="btn-primary" style={{ justifyContent: "center" }}>
            {formStatus === "sending" ? "Sending..." : "Send Message →"}
          </button>

          {formStatus === "sent" && (
            <div className="font-mono-tech" style={{ fontSize: "12px", color: "#22c55e" }}>
              Message saved ✓ — I&apos;ll reply soon.
            </div>
          )}
          {formStatus === "error" && (
            <div className="font-mono-tech" style={{ fontSize: "12px", color: "#f87171" }}>
              {formError}
            </div>
          )}
        </form>
      </section>

      <footer
        className="font-mono-tech"
        style={{
          marginTop: "32px",
          textAlign: "center",
          fontSize: "11px",
          color: "#64748b",
        }}
      >
        {PROFILE.brand.name} · Built with React, Cloudflare Workers &amp; D1
      </footer>

      {/* Expandable Case Study Drawer */}
      <ProjectDrawer project={activeProject} onClose={() => setActiveProject(null)} />
    </main>
  );
}

/* ── Practice Lab Route (Lightweight D1 Quiz Viewer) ── */
function PracticePage() {
  const [questions, setQuestions] = useState<Array<{ id: number; title: string; category: string; difficulty: string; prompt: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/questions")
      .then((r) => r.json())
      .then((d) => setQuestions(d.questions ?? []))
      .catch(() => setQuestions([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="page-shell" style={{ paddingTop: "28px" }}>
      <div className="card-surface" style={{ padding: "28px 24px" }}>
        <div className="font-mono-tech" style={{ fontSize: "11px", color: "#22d3ee", textTransform: "uppercase", letterSpacing: "0.08em" }}>
          SamBhavLabs Practice Lab
        </div>
        <h1 className="font-display" style={{ fontSize: "28px", margin: "6px 0 12px", color: "#f8fafc" }}>
          DevOps Quiz &amp; Troubleshooting Arena
        </h1>
        <p style={{ color: "#94a3b8", fontSize: "14px", marginBottom: "22px" }}>
          Live scenarios served straight from Cloudflare D1.
        </p>

        {loading ? (
          <div className="font-mono-tech" style={{ fontSize: "12px", color: "#94a3b8" }}>
            Loading questions...
          </div>
        ) : questions.length === 0 ? (
          <div className="font-mono-tech" style={{ fontSize: "12px", color: "#94a3b8" }}>
            No published questions yet.
          </div>
        ) : (
          <div style={{ display: "grid", gap: "12px" }}>
            {questions.map((q) => (
              <div
                key={q.id}
                style={{
                  padding: "16px",
                  borderRadius: "12px",
                  background: "#0b1120",
                  border: "1px solid #1e293b",
                }}
              >
                <div className="font-mono-tech" style={{ fontSize: "10px", color: "#22d3ee", textTransform: "uppercase" }}>
                  {q.category} · {q.difficulty}
                </div>
                <div style={{ fontSize: "15px", fontWeight: 600, color: "#f8fafc", margin: "4px 0" }}>{q.title}</div>
                <p style={{ fontSize: "13px", color: "#cbd5e1", margin: 0 }}>{q.prompt}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

/* ── Root App ── */
export default function App() {
  const [isPaused, setIsPaused] = useState(
    () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
  );
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("motion-paused", isPaused);
  }, [isPaused]);

  const triggerArgoSync = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2600);
  };

  return (
    <div className="blueprint-bg">
      <BrowserRouter>
        <HeaderNav
          isPaused={isPaused}
          onTogglePause={() => setIsPaused((p) => !p)}
          onArgoSync={triggerArgoSync}
        />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/practice" element={<PracticePage />} />
        </Routes>

        <div className={`sync-toast ${showToast ? "show" : ""}`} role="status" aria-live="polite">
          argocd: prod synced — 0 drift detected ✓
        </div>
      </BrowserRouter>
    </div>
  );
}