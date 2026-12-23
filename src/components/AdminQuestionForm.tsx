import React, { useState } from "react";
import { api } from "../lib/api";
import type { Difficulty, QuestionType } from "../types/quiz";

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 14px",
  borderRadius: "10px",
  border: "1px solid rgba(23,28,30,0.15)",
  background: "#f7f9f9",
  color: "#171c1e",
  fontSize: "13px",
  outline: "none",
};

export const AdminQuestionForm: React.FC = () => {
  const [adminKey, setAdminKey] = useState("");
  const [type, setType] = useState<QuestionType>("mcq");
  const [category, setCategory] = useState("Kubernetes");
  const [difficulty, setDifficulty] = useState<Difficulty>("intermediate");
  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [starterCode, setStarterCode] = useState("");
  const [solutionCode, setSolutionCode] = useState("");
  const [explanation, setExplanation] = useState("");
  const [isFree, setIsFree] = useState(true);
  const [status, setStatus] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("Saving...");

    try {
      const res = await api.createQuestion(adminKey, {
        type,
        category,
        difficulty,
        title,
        prompt,
        options: type === "mcq" ? options.filter(Boolean) : undefined,
        correct_answer:
          type === "mcq" || type === "direct" ? correctAnswer : undefined,
        starter_code: type === "script" ? starterCode : undefined,
        solution_code:
          type === "script" || type === "scenario" ? solutionCode : undefined,
        explanation,
        is_free: isFree ? 1 : 0,
        is_published: 1,
      });

      setStatus(`Saved question #${res.id} successfully.`);
      setTitle("");
      setPrompt("");
      setOptions(["", "", "", ""]);
      setCorrectAnswer("");
      setStarterCode("");
      setSolutionCode("");
      setExplanation("");
    } catch (err) {
      setStatus(`Error: ${(err as Error).message}`);
    }
  };

  return (
    <section
      className="card-surface"
      style={{
        padding: "28px",
        maxWidth: "760px",
        margin: "0 auto",
      }}
    >
      <h2
        className="font-display"
        style={{ margin: 0, fontSize: "24px", fontWeight: 700, color: "#171c1e" }}
      >
        Admin — Add Question
      </h2>
      <p style={{ margin: "6px 0 0 0", fontSize: "14px", color: "#526065" }}>
        Authenticated per request via{" "}
        <code className="font-mono-tech" style={{ fontSize: "12px" }}>
          X-Admin-Key
        </code>{" "}
        (kept only in memory).
      </p>

      <form
        onSubmit={handleSubmit}
        style={{
          marginTop: "24px",
          display: "grid",
          gap: "14px",
        }}
      >
        <input
          type="password"
          placeholder="Admin API Key"
          value={adminKey}
          onChange={(e) => setAdminKey(e.target.value)}
          required
          className="font-mono-tech"
          style={inputStyle}
        />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: "10px",
          }}
        >
          <select
            value={type}
            onChange={(e) => setType(e.target.value as QuestionType)}
            className="font-mono-tech"
            style={inputStyle}
          >
            <option value="mcq">MCQ</option>
            <option value="direct">Direct Q&amp;A</option>
            <option value="scenario">Scenario-Based</option>
            <option value="script">Script / Code</option>
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="font-mono-tech"
            style={inputStyle}
          >
            <option>AWS</option>
            <option>Azure</option>
            <option>Docker</option>
            <option>Kubernetes</option>
            <option>Terraform</option>
            <option>CI/CD</option>
            <option>Linux / Bash</option>
            <option>Python</option>
          </select>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty)}
            className="font-mono-tech"
            style={inputStyle}
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="senior">Senior</option>
          </select>
        </div>

        <input
          type="text"
          placeholder="Question Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          style={inputStyle}
        />

        <textarea
          rows={4}
          placeholder="Full prompt / incident scenario..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          required
          style={inputStyle}
        />

        {type === "mcq" && (
          <div style={{ display: "grid", gap: "8px" }}>
            {options.map((opt, idx) => (
              <input
                key={idx}
                type="text"
                placeholder={`Option ${idx + 1}`}
                value={opt}
                onChange={(e) => {
                  const next = [...options];
                  next[idx] = e.target.value;
                  setOptions(next);
                }}
                required
                style={{ ...inputStyle, background: "#ffffff" }}
              />
            ))}
            <input
              type="text"
              placeholder="Exact correct option text"
              value={correctAnswer}
              onChange={(e) => setCorrectAnswer(e.target.value)}
              required
              style={{
                ...inputStyle,
                background: "#ffffff",
                borderColor: "rgba(15,118,110,0.45)",
              }}
            />
          </div>
        )}

        {type === "direct" && (
          <textarea
            rows={3}
            placeholder="Expected key answer points..."
            value={correctAnswer}
            onChange={(e) => setCorrectAnswer(e.target.value)}
            required
            style={inputStyle}
          />
        )}

        {(type === "script" || type === "scenario") && (
          <>
            {type === "script" && (
              <textarea
                rows={4}
                placeholder="Starter code (optional)..."
                value={starterCode}
                onChange={(e) => setStarterCode(e.target.value)}
                className="font-mono-tech"
                style={{ ...inputStyle, fontSize: "12px" }}
              />
            )}
            <textarea
              rows={5}
              placeholder="Reference solution script or triage commands..."
              value={solutionCode}
              onChange={(e) => setSolutionCode(e.target.value)}
              className="font-mono-tech"
              style={{ ...inputStyle, fontSize: "12px" }}
            />
          </>
        )}

        <textarea
          rows={3}
          placeholder="Engineering explanation / rubric..."
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          required
          style={inputStyle}
        />

        <label
          className="font-mono-tech"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "12px",
            color: "#526065",
            cursor: "pointer",
          }}
        >
          <input
            type="checkbox"
            checked={isFree}
            onChange={(e) => setIsFree(e.target.checked)}
          />
          Mark as Free (unchecked = gated Pro question)
        </label>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <button type="submit" className="btn-primary">
            Publish Question
          </button>
          {status && (
            <span
              className="font-mono-tech"
              style={{
                fontSize: "12px",
                color: status.startsWith("Error") ? "#b91c1c" : "#0f766e",
              }}
            >
              {status}
            </span>
          )}
        </div>
      </form>
    </section>
  );
};