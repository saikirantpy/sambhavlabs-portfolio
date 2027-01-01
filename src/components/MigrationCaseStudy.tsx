import React from "react";

interface MigrationCaseStudyProps {
  externalUrl?: string;
}

const STAGES = [
  {
    step: "01",
    title: "Source Stack (AWS us-east-1)",
    detail:
      "Ubuntu 24.04 LTS EC2 with passwordless IAM role (EC2-DynamoDB-Lab-Role), 7-container stack (order-service Python Flask API, Nginx gateway, http-echo services, Alpine worker, Redis cache, dashboard), and Amazon DynamoDB (OrdersTable).",
  },
  {
    step: "02",
    title: "Data Migration",
    detail:
      "Custom migrate_data.py script reading items from DynamoDB and writing cleanly into Azure Cosmos DB for NoSQL (rg-migration-lab, centralindia) with zero hardcoded AWS access keys on disk.",
  },
  {
    step: "03",
    title: "Registry & Deploy",
    detail:
      "Images pushed locally to Azure Container Registry (acrlab30995) and all 7 containers deployed to Azure Container Apps (env-migration-lab) with verified HTTPS ingress responses.",
  },
  {
    step: "04",
    title: "Cleanup & Verification",
    detail:
      "Validated live endpoints and decommissioned temporary cloud resources after the POC to avoid idle billing.",
  },
];

export const MigrationCaseStudy: React.FC<MigrationCaseStudyProps> = ({
  externalUrl,
}) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* 4-Stage Pipeline */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "12px",
        }}
      >
        {STAGES.map((stage) => (
          <div
            key={stage.step}
            style={{
              padding: "14px",
              borderRadius: "12px",
              border: "1px solid rgba(23,28,30,0.12)",
              background: "#f7f9f9",
            }}
          >
            <div
              className="font-mono-tech"
              style={{
                fontSize: "10px",
                color: "#0f766e",
                fontWeight: 600,
                marginBottom: "4px",
              }}
            >
              STAGE {stage.step}
            </div>
            <div
              className="font-display"
              style={{
                fontSize: "14px",
                fontWeight: 700,
                color: "#171c1e",
                marginBottom: "6px",
              }}
            >
              {stage.title}
            </div>
            <p
              style={{
                margin: 0,
                fontSize: "12px",
                lineHeight: 1.5,
                color: "#526065",
              }}
            >
              {stage.detail}
            </p>
          </div>
        ))}
      </div>

      {/* Stack Trade-off Comparison */}
      <div
        style={{
          overflowX: "auto",
          borderRadius: "12px",
          border: "1px solid rgba(23,28,30,0.12)",
        }}
      >
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "12px",
            textAlign: "left",
          }}
        >
          <thead>
            <tr style={{ background: "#171c1e", color: "#f7f9f9" }}>
              <th style={{ padding: "10px 12px" }}>Layer</th>
              <th style={{ padding: "10px 12px" }}>AWS (Source)</th>
              <th style={{ padding: "10px 12px" }}>Azure (Target)</th>
              <th style={{ padding: "10px 12px" }}>Lean VPS Alt.</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: "1px solid rgba(23,28,30,0.08)" }}>
              <td style={{ padding: "10px 12px", fontWeight: 600 }}>Compute</td>
              <td style={{ padding: "10px 12px" }}>EC2 (Ubuntu 24.04)</td>
              <td style={{ padding: "10px 12px" }}>Azure Container Apps</td>
              <td style={{ padding: "10px 12px" }}>Hostinger KVM + Docker</td>
            </tr>
            <tr style={{ borderBottom: "1px solid rgba(23,28,30,0.08)" }}>
              <td style={{ padding: "10px 12px", fontWeight: 600 }}>Database</td>
              <td style={{ padding: "10px 12px" }}>DynamoDB (NoSQL)</td>
              <td style={{ padding: "10px 12px" }}>Cosmos DB for NoSQL</td>
              <td style={{ padding: "10px 12px" }}>Self-hosted DB / SQLite</td>
            </tr>
            <tr style={{ borderBottom: "1px solid rgba(23,28,30,0.08)" }}>
              <td style={{ padding: "10px 12px", fontWeight: 600 }}>Ingress</td>
              <td style={{ padding: "10px 12px" }}>Nginx gateway</td>
              <td style={{ padding: "10px 12px" }}>Managed ACA Ingress</td>
              <td style={{ padding: "10px 12px" }}>Caddy reverse proxy</td>
            </tr>
            <tr>
              <td style={{ padding: "10px 12px", fontWeight: 600 }}>Best For</td>
              <td style={{ padding: "10px 12px" }}>Direct VM control</td>
              <td style={{ padding: "10px 12px" }}>Managed scaling &amp; TLS</td>
              <td style={{ padding: "10px 12px" }}>Lowest fixed monthly cost</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Footer Actions */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          paddingTop: "4px",
        }}
      >
        <p style={{ margin: 0, fontSize: "12px", color: "#526065" }}>
          Planning a similar migration or cost cleanup? Use the{" "}
          <strong>15-Min Discovery Call</strong> button on the homepage.
        </p>
        {externalUrl && (
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
            style={{ fontSize: "12px", padding: "6px 12px" }}
          >
            Open Full Animated Walkthrough ↗
          </a>
        )}
      </div>
    </div>
  );
};