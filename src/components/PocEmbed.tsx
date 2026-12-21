import { ExternalLink, Layers } from 'lucide-react';
import { Project } from '../content/profile';

export function PocEmbed({ poc }: { poc: Project['poc'] }) {
  if (!poc.url) {
    return (
      <div className="poc-box">
        <Layers size={28} color="#0F5C66" style={{ marginBottom: 12 }} />
        <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 8 }}>{poc.title} — Slot Ready</h3>
        <p style={{ color: 'var(--ink-muted)', fontSize: '0.88rem', maxWidth: 520, margin: '0 auto' }}>
          {poc.placeholderNote}
        </p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <strong style={{ fontSize: '0.9rem' }}>{poc.title}</strong>
        <a href={poc.url} target="_blank" rel="noreferrer" className="btn btn-outline">
          Open in new tab <ExternalLink size={14} />
        </a>
      </div>
      <iframe
        src={poc.url}
        title={poc.title}
        height={poc.height}
        className="poc-frame"
        sandbox="allow-scripts allow-same-origin allow-forms"
      />
    </div>
  );
}
