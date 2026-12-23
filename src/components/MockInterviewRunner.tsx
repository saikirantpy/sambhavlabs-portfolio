import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import type { MockInterview } from "../types/quiz";

export const MockInterviewRunner: React.FC = () => {
  const [interviews, setInterviews] = useState<MockInterview[]>([]);
  const [active, setActive] = useState<MockInterview | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    api
      .listMockInterviews()
      .then(setInterviews)
      .catch(() => setInterviews([]));
  }, []);

  useEffect(() => {
    if (!running || secondsLeft <= 0) return;
    const id = window.setInterval(
      () => setSecondsLeft((s) => Math.max(0, s - 1)),
      1000
    );
    return () => window.clearInterval(id);
  }, [running, secondsLeft]);

  const startSession = (item: MockInterview) => {
    setActive(item);
    setSecondsLeft(item.duration_minutes * 60);
    setRunning(true);
    setNotes("");
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  if (!active) {
    return (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "20px",
        }}
      >
        {interviews.length === 0 ? (
          <div
            className="card-surface"
            style={{
              padding: "32px",
              textAlign: "center",
              gridColumn: "1 / -1",
            }}
          >
            <p
              className="font-mono-tech"
              style={{ margin: 0, fontSize: "12px", color: "#526065" }}
            >
              No mock interview packs published yet. Add one from /admin or run
              seed.sql.
            </p>
          </div>
        ) : (
          interviews.map((item) => (
            <article
              key={item.id}
              className="card-surface"
              style={{
                padding: "24px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "16px",
              }}
            >
              <div>
                <span
                  className="font-mono-tech"
                  style={{
                    fontSize: "10px",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    color: "#0f766e",
                    fontWeight: 500,
                  }}
                >
                  {item.role_level} · {item.duration_minutes} mins
                </span>
                <h3
                  className="font-display"
                  style={{
                    margin: "6px 0 0 0",
                    fontSize: "18px",
                    fontWeight: 700,
                    color: "#171c1e",
                  }}
                >
                  {item.title}
                </h3>
                {item.notes && (
                  <p
                    style={{
                      marginTop: "8px",
                      fontSize: "14px",
                      color: "#526065",
                    }}
                  >
                    {item.notes}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => startSession(item)}
                className="btn-primary"
                style={{ alignSelf: "flex-start" }}
              >
                Start Timed Round →
              </button>
            </article>
          ))
        )}
      </div>
    );
  }

  return (
    <div
      className="card-surface"
      style={{
        padding: "28px",
        display: "flex",
        flexDirection: "column",
        gap: "20px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          borderBottom: "1px solid rgba(23,28,30,0.1)",
          paddingBottom: "16px",
        }}
      >
        <div>
          <span
            className="font-mono-tech"
            style={{
              fontSize: "10px",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              color: "#0f766e",
            }}
          >
            {active.role_level}
          </span>
          <h3
            className="font-display"
            style={{
              margin: "2px 0 0 0",
              fontSize: "20px",
              fontWeight: 700,
              color: "#171c1e",
            }}
          >
            {active.title}
          </h3>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span
            className="font-mono-tech"
            style={{
              fontSize: "14px",
              fontWeight: 600,
              padding: "6px 12px",
              borderRadius: "8px",
              background: "#171c1e",
              color: "#f7f9f9",
            }}
          >
            {mins}:{secs}
          </span>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="btn-secondary"
            style={{ padding: "6px 12px" }}
          >
            {running ? "Pause" : "Resume"}
          </button>
          <button
            type="button"
            onClick={() => {
              setActive(null);
              setRunning(false);
            }}
            className="btn-secondary"
            style={{ padding: "6px 12px" }}
          >
            Exit
          </button>
        </div>
      </div>

      <p style={{ margin: 0, fontSize: "14px", color: "#526065" }}>
        Structure your response covering architecture diagram, failure modes,
        monitoring/alerting, and rollback plan.
      </p>

      <textarea
        rows={8}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Scratchpad: write your design notes, tradeoffs, commands, and rollback steps..."
        className="font-mono-tech"
        style={{
          width: "100%",
          padding: "16px",
          borderRadius: "12px",
          border: "1px solid rgba(23,28,30,0.15)",
          background: "#f7f9f9",
          fontSize: "12px",
          color: "#171c1e",
          outline: "none",
        }}
      />
    </div>
  );
};