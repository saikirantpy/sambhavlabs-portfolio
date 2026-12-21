import { BrowserRouter, Routes, Route, Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowLeft, Mail, Github, Linkedin, Phone, Calendar, FileText } from 'lucide-react';
import { PROFILE } from './content/profile';
import { PocEmbed } from './components/PocEmbed';

function Navbar() {
  return (
    <nav className="nav">
      <div className="container nav-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">{PROFILE.brand.mark}</span>
          <span>{PROFILE.brand.name}</span>
        </Link>
        <div className="nav-links">
          <a href="/#projects" className="hide-sm">Projects</a>
          <a href="/#experience" className="hide-sm">Experience</a>
          <a href="/#skills" className="hide-sm">Skills</a>
          <a href={PROFILE.contact.resumeUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
            <FileText size={14} /> Resume
          </a>
        </div>
      </div>
    </nav>
  );
}

function HomePage() {
  return (
    <main>
      <header className="hero">
        <svg className="hero-bg-svg" viewBox="0 0 1200 500" fill="none" aria-hidden="true">
          <path
            className="signal-path signal-teal"
            d="M-50 380 Q 300 180 620 260 T 1250 120"
            stroke="#0F5C66"
            strokeWidth="1.5"
            strokeDasharray="8 8"
          />
          <path
            className="signal-path signal-copper"
            d="M-50 220 Q 420 420 780 180 T 1250 340"
            stroke="#B85D3B"
            strokeWidth="1.2"
            strokeDasharray="6 8"
          />
          <circle cx="620" cy="260" r="5" fill="#0F5C66" opacity="0.65" />
          <circle cx="780" cy="180" r="4.5" fill="#B85D3B" opacity="0.65" />
          <circle cx="300" cy="270" r="4" fill="#0F5C66" opacity="0.5" />
        </svg>
        <div className="container hero-content">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
            <div className="hero-kicker"><span className="dot" /> {PROFILE.brand.availability}</div>
            <h1 className="hero-brand">{PROFILE.brand.name}</h1>
            <div className="hero-role">{PROFILE.brand.personName} · {PROFILE.brand.role} ({PROFILE.brand.yearsExperience})</div>
            <p className="hero-tagline">“{PROFILE.brand.tagline}”</p>
            <p className="hero-summary">{PROFILE.brand.summary}</p>
            <div className="hero-cta">
              <a href="#projects" className="btn btn-primary">Explore Case Studies <ArrowRight size={15} /></a>
              <a href="#contact" className="btn btn-outline">Get in Touch</a>
            </div>
          </motion.div>
        </div>
      </header>

      <div className="metrics-strip">
        {PROFILE.socialProof.map((m, idx) => (
          <motion.div
            key={m.label}
            className="metric-cell"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.06, duration: 0.35 }}
          >
            <div className="metric-val">{m.value}</div>
            <div className="metric-lbl">{m.label}</div>
          </motion.div>
        ))}
      </div>

      <section id="about">
        <div className="container grid-2">
          <div>
            <div className="section-label">About</div>
            <h2 className="section-title">{PROFILE.about.headline}</h2>
            {PROFILE.about.body.map((p, i) => (
              <p key={i} style={{ color: 'var(--ink-muted)', marginBottom: 14, fontSize: '0.94rem' }}>{p}</p>
            ))}
          </div>
          <div>
            <div className="section-label">Core Focus</div>
            <ul style={{ listStyle: 'none', marginTop: 16 }}>
              {PROFILE.about.focus.map((item) => (
                <li key={item} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)', fontSize: '0.9rem' }}>
                  → {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="projects">
        <div className="container">
          <div className="section-label">Selected Work</div>
          <h2 className="section-title">Production Case Studies</h2>
          {PROFILE.projects.map((p) => (
            <Link key={p.slug} to={`/projects/${p.slug}`} className="project-row">
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--copper)', marginBottom: 4 }}>
                  {p.category} · {p.year}
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', marginBottom: 6 }}>{p.title}</h3>
                <p style={{ color: 'var(--ink-muted)', fontSize: '0.88rem', marginBottom: 10 }}>{p.tagline}</p>
                <div>{p.stack.map((t) => <span key={t} className="tag">{t}</span>)}</div>
              </div>
              <span className="btn btn-outline">View <ArrowRight size={14} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section id="experience">
        <div className="container">
          <div className="section-label">Career</div>
          <h2 className="section-title">Experience Timeline</h2>
          {PROFILE.experience.map((job) => (
            <div key={job.company} className="timeline-item">
              <div style={{ fontSize: '0.78rem', color: 'var(--copper)' }}>{job.period} · {job.location}</div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem' }}>{job.role} — {job.company}</h3>
              <ul style={{ marginTop: 8, paddingLeft: 18, color: 'var(--ink-muted)', fontSize: '0.88rem' }}>
                {job.highlights.map((h) => <li key={h} style={{ marginBottom: 4 }}>{h}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="skills">
        <div className="container">
          <div className="section-label">Toolchain</div>
          <h2 className="section-title">Skills & Education</h2>
          <div className="grid-2" style={{ marginBottom: 32 }}>
            {Object.entries(PROFILE.skills).map(([group, items]) => (
              <div key={group}>
                <strong style={{ textTransform: 'uppercase', fontSize: '0.78rem', color: 'var(--teal)' }}>{group}</strong>
                <div style={{ marginTop: 6 }}>{items.map((i) => <span key={i} className="tag">{i}</span>)}</div>
              </div>
            ))}
          </div>
          <div>
            {PROFILE.certifications.map((c) => <span key={c} className="tag" style={{ borderColor: 'var(--teal)' }}>{c}</span>)}
          </div>
        </div>
      </section>

      <section id="contact">
        <div className="container grid-2">
          <div>
            <div className="section-label">Contact</div>
            <h2 className="section-title">Let’s build reliable systems.</h2>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem', marginBottom: 20 }}>{PROFILE.brand.location}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: '0.9rem' }}>
              <a href={`mailto:${PROFILE.contact.email}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Mail size={15} /> {PROFILE.contact.email}</a>
              <a href={`tel:${PROFILE.contact.phone}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Phone size={15} /> {PROFILE.contact.phone}</a>
              <a href={PROFILE.contact.github} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Github size={15} /> github.com/saikirantpy</a>
              <a href={PROFILE.contact.linkedin} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Linkedin size={15} /> LinkedIn</a>
              <a href={PROFILE.contact.calendar} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Calendar size={15} /> Book a call</a>
            </div>
          </div>
          <form action={`mailto:${PROFILE.contact.email}`} method="post" encType="text/plain">
            <input className="input" name="name" placeholder="Your name" required />
            <input className="input" type="email" name="email" placeholder="Your email" required />
            <textarea className="input" name="message" rows={4} placeholder="Role, freelance project, or inquiry details..." required />
            <button type="submit" className="btn btn-primary">Send Message</button>
          </form>
        </div>
      </section>
    </main>
  );
}

function ProjectDetailPage() {
  const { slug } = useParams();
  const project = PROFILE.projects.find((p) => p.slug === slug);

  if (!project) {
    return (
      <div className="container" style={{ padding: '80px 24px' }}>
        <h2>Project not found</h2>
        <Link to="/" className="btn btn-outline" style={{ marginTop: 16 }}>Back home</Link>
      </div>
    );
  }

  return (
    <main>
      <div style={{ background: project.coverGradient, color: '#fff', padding: '64px 0' }}>
        <div className="container">
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', marginBottom: 24, opacity: 0.9 }}>
            <ArrowLeft size={14} /> Back to portfolio
          </Link>
          <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.85 }}>
            {project.category} · {project.year}
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.2rem, 5vw, 3.6rem)', margin: '8px 0 12px' }}>
            {project.title}
          </h1>
          <p style={{ maxWidth: 640, fontSize: '1rem', opacity: 0.92 }}>{project.tagline}</p>
        </div>
      </div>

      <div className="metrics-strip">
        {project.metrics.map((m) => (
          <div key={m.label} className="metric-cell">
            <div className="metric-val">{m.value}</div>
            <div className="metric-lbl">{m.label}</div>
          </div>
        ))}
      </div>

      <section>
        <div className="container grid-2">
          <div>
            <div className="section-label">Challenge</div>
            <p style={{ fontSize: '0.94rem', color: 'var(--ink-muted)', marginBottom: 24 }}>{project.challenge}</p>
            <div className="section-label">Solution</div>
            <p style={{ fontSize: '0.94rem', color: 'var(--ink-muted)' }}>{project.solution}</p>
          </div>
          <div>
            <div className="section-label">Impact</div>
            <p style={{ fontSize: '0.94rem', color: 'var(--ink-muted)', marginBottom: 24 }}>{project.impact}</p>
            <div className="section-label">Stack</div>
            <div>{project.stack.map((s) => <span key={s} className="tag">{s}</span>)}</div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="section-label">Live Sandbox / POC</div>
          <h2 className="section-title">Hosted Demo Embed</h2>
          <PocEmbed poc={project.poc} />
        </div>
      </section>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/projects/:slug" element={<ProjectDetailPage />} />
      </Routes>
      <footer>
        <div className="container">© {new Date().getFullYear()} {PROFILE.brand.name} · {PROFILE.brand.personName}</div>
      </footer>
    </BrowserRouter>
  );
}
