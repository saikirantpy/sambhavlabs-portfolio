import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import type { Question } from "../types/quiz";

const CATEGORIES = [
  "all",
  "AWS",
  "Azure",
  "Docker",
  "Kubernetes",
  "Terraform",
  "CI/CD",
  "Linux / Bash",
  "Python",
];

const FORMATS = [
  { id: "all", label: "All Formats" },
  { id: "mcq", label: "MCQ" },
  { id: "direct", label: "Direct Q&A" },
  { id: "scenario", label: "Scenario" },
  { id: "script", label: "Script" },
];

export const QuizArena: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const initialParams =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search)
      : new URLSearchParams();

  const [category, setCategory] = useState(
    () => initialParams.get("category") || "all"
  );
  const [type, setType] = useState(() => initialParams.get("type") || "all");
  const [difficulty, setDifficulty] = useState(
    () => initialParams.get("difficulty") || "all"
  );
  const [copiedId, setCopiedId] = useState<string | number | null>(null);
  const [copiedScore, setCopiedScore] = useState(false);

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<
    Record<string | number, { selectedOption: string | null; userInput: string; revealed: boolean }>
  >({});

  const currentQuestion = questions[index];
  const currentKey = currentQuestion?.id ?? index;
  const currentAnswer = answers[currentKey];

  const selectedOption = currentAnswer?.selectedOption ?? null;
  const userInput = currentAnswer?.userInput ?? "";
  const revealed = currentAnswer?.revealed ?? false;

  const updateCurrentAnswer = (
    patch: Partial<{ selectedOption: string | null; userInput: string; revealed: boolean }>
  ) => {
    setAnswers((prev) => ({
      ...prev,
      [currentKey]: {
        selectedOption: prev[currentKey]?.selectedOption ?? null,
        userInput: prev[currentKey]?.userInput ?? "",
        revealed: prev[currentKey]?.revealed ?? false,
        ...patch,
      },
    }));
  };
  const [score, setScore] = useState(0);

  useEffect(() => {
    setLoading(true);
    setError("");
    api
      .listQuestions({ category, type, difficulty })
      .then((list) => {
        setQuestions(list);
        const qParam = new URLSearchParams(window.location.search).get("q");
        const foundIdx = qParam
          ? list.findIndex((item) => String(item.id) === qParam)
          : -1;
        setIndex(foundIdx >= 0 ? foundIdx : 0);
        setAnswers({});
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [category, type, difficulty]);

  const current = questions[index];
  const options: string[] = current?.options_json
    ? JSON.parse(current.options_json)
    : [];

    const goTo = (nextIndex: number) => {
        setIndex(nextIndex);
    };
    const handleCopyScore = () => {
    const topicLabel = category === "all" ? "Cloud & DevOps" : category;
    const url = new URL(window.location.origin + "/practice");
    if (category !== "all") url.searchParams.set("category", category);

    const mcqIds = new Set(
      questions.filter((q) => q.type === "mcq").map((q) => q.id)
    );
    const attemptedMcq = Object.entries(answers).filter(
      ([id, a]) => a.revealed && mcqIds.has(Number(id))
    ).length;
    const scoreText =
      attemptedMcq > 0 ? `${score}/${attemptedMcq}` : `${score}/${mcqIds.size}`;

    const text = `I just scored ${scoreText} on the ${topicLabel} troubleshooting arena at SamBhavLabs!\n\nTry the scenarios here: ${url.toString()}`;
    navigator.clipboard.writeText(text);
    setCopiedScore(true);
    setTimeout(() => setCopiedScore(false), 2000);
  };

  const handleCopyLink = () => {
        if (!current) return;
        const url = new URL(window.location.href);
        url.searchParams.set("q", String(current.id));
        if (category !== "all") url.searchParams.set("category", category);
        else url.searchParams.delete("category");
        if (type !== "all") url.searchParams.set("type", type);
        else url.searchParams.delete("type");
        if (difficulty !== "all") url.searchParams.set("difficulty", difficulty);
        else url.searchParams.delete("difficulty");

        navigator.clipboard.writeText(url.toString());
        setCopiedId(current.id);
        setTimeout(() => setCopiedId(null), 2000);
    };
    const handleCheckMcq = () => {
        if (!selectedOption || !current || revealed) return;
        updateCurrentAnswer({ revealed: true });
        if (selectedOption === current.correct_answer) {
        setScore((s) => s + 1);
        }
    };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Filter Bar */}
      <div
        className="card-surface"
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "12px",
          padding: "16px",
        }}
      >
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="font-mono-tech"
          style={{
            fontSize: "12px",
            padding: "8px 12px",
            borderRadius: "8px",
            border: "1px solid rgba(23,28,30,0.15)",
            background: "#f7f9f9",
            color: "#171c1e",
          }}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c === "all" ? "All Categories" : c}
            </option>
          ))}
        </select>

        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          className="font-mono-tech"
          style={{
            fontSize: "12px",
            padding: "8px 12px",
            borderRadius: "8px",
            border: "1px solid rgba(23,28,30,0.15)",
            background: "#f7f9f9",
            color: "#171c1e",
          }}
        >
          <option value="all">All Levels</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="senior">Senior</option>
        </select>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "6px",
            marginLeft: "auto",
          }}
        >
          {FORMATS.map((f) => {
            const active = type === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setType(f.id)}
                className="font-mono-tech"
                style={{
                  fontSize: "11px",
                  padding: "6px 12px",
                  borderRadius: "999px",
                  border: active
                    ? "1px solid #171c1e"
                    : "1px solid rgba(23,28,30,0.15)",
                  background: active ? "#171c1e" : "#ffffff",
                  color: active ? "#f7f9f9" : "#526065",
                  cursor: "pointer",
                }}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* States */}
      {loading && (
        <p className="font-mono-tech" style={{ fontSize: "12px", color: "#526065" }}>
          Loading questions from API...
        </p>
      )}
      {error && (
        <p className="font-mono-tech" style={{ fontSize: "12px", color: "#b91c1c" }}>
          Error: {error}
        </p>
      )}
      {!loading && !error && questions.length === 0 && (
        <div
          className="card-surface"
          style={{ padding: "32px", textAlign: "center" }}
        >
          <p className="font-mono-tech" style={{ fontSize: "12px", color: "#526065" }}>
            No questions match these filters yet.
          </p>
        </div>
      )}

      {/* Active Question Card */}
      {!loading && current && (
        <article
          className="card-surface"
          style={{
            padding: "28px",
            display: "flex",
            flexDirection: "column",
            gap: "20px",
          }}
        >
          {/* Meta Header */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "8px",
              borderBottom: "1px solid rgba(23,28,30,0.1)",
              paddingBottom: "12px",
            }}
          >
            <div
              className="font-mono-tech"
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "8px",
                fontSize: "10px",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              <span
                style={{
                  padding: "3px 8px",
                  borderRadius: "6px",
                  background: "rgba(15,118,110,0.1)",
                  color: "#0f766e",
                  fontWeight: 600,
                }}
              >
                {current.category}
              </span>
              <span
                style={{
                  padding: "3px 8px",
                  borderRadius: "6px",
                  border: "1px solid rgba(23,28,30,0.15)",
                  color: "#526065",
                }}
              >
                {current.type}
              </span>
              {current.type !== "mcq" && (
                <span
                  className="font-mono-tech"
                  style={{
                    fontSize: "10px",
                    color: "#526065",
                    padding: "2px 6px",
                    borderRadius: "4px",
                    background: "rgba(23,28,30,0.05)",
                  }}
                >
                  Self-review
                </span>
              )}
              <span
                style={{
                  padding: "3px 8px",
                  borderRadius: "6px",
                  border: "1px solid rgba(23,28,30,0.15)",
                  color: "#526065",
                }}
              >
                {current.difficulty}
              </span>
              {current.is_free === 0 && (
                <span
                  style={{
                    padding: "3px 8px",
                    borderRadius: "6px",
                    background: "#171c1e",
                    color: "#f7f9f9",
                  }}
                >
                  Pro
                </span>
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span className="font-mono-tech" style={{ fontSize: "12px", color: "#526065" }}>
                Q {index + 1} / {questions.length} · Score: {score}
              </span>
              <button
                type="button"
                onClick={handleCopyLink}
                className="font-mono-tech"
                style={{
                  fontSize: "10px",
                  padding: "4px 8px",
                  borderRadius: "6px",
                  border: "1px solid rgba(23,28,30,0.15)",
                  background: copiedId === current.id ? "#0f766e" : "#ffffff",
                  color: copiedId === current.id ? "#f7f9f9" : "#526065",
                  cursor: "pointer",
                }}
              >
                {copiedId === current.id ? "Copied!" : "Copy Link"}
              </button>
              {questions.some((q) => q.type === "mcq") && (
              <button
                type="button"
                onClick={handleCopyScore}
                className="font-mono-tech"
                style={{
                  fontSize: "10px",
                  padding: "4px 8px",
                  borderRadius: "6px",
                  border: "1px solid rgba(15,118,110,0.3)",
                  background: copiedScore ? "#0f766e" : "rgba(15,118,110,0.08)",
                  color: copiedScore ? "#f7f9f9" : "#0f766e",
                  cursor: "pointer",
                }}
              >
                {copiedScore ? "Score Copied!" : "Share Score"}
              </button>
              )}
            </div>
          </div>

          {/* Prompt */}
          <div>
            <h3
              className="font-display"
              style={{ margin: 0, fontSize: "20px", fontWeight: 700, color: "#171c1e" }}
            >
              {current.title}
            </h3>
            <p
              style={{
                marginTop: "8px",
                fontSize: "15px",
                color: "#526065",
                whiteSpace: "pre-wrap",
              }}
            >
              {current.prompt}
            </p>
          </div>

          {/* MCQ Options */}
          {current.type === "mcq" && (
            <div style={{ display: "grid", gap: "10px" }}>
              {options.map((opt) => {
                const isSelected = selectedOption === opt;
                const isRight = revealed && opt === current.correct_answer;
                const isWrong =
                  revealed && isSelected && opt !== current.correct_answer;

                let borderColor = "rgba(23,28,30,0.15)";
                let background = "#ffffff";
                let color = "#171c1e";

                if (isRight) {
                  borderColor = "#0f766e";
                  background = "rgba(15,118,110,0.1)";
                } else if (isWrong) {
                  borderColor = "#ef4444";
                  background = "#fef2f2";
                  color = "#7f1d1d";
                } else if (isSelected) {
                  borderColor = "#171c1e";
                  background = "rgba(23,28,30,0.05)";
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={revealed}
                    onClick={() => !revealed && updateCurrentAnswer({ selectedOption: opt })}
                    style={{
                      textAlign: "left",
                      padding: "12px 16px",
                      borderRadius: "12px",
                      border: `1px solid ${borderColor}`,
                      background,
                      color,
                      fontSize: "14px",
                      cursor: revealed ? "default" : "pointer",
                    }}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          )}

          {/* Direct / Scenario / Script Textarea */}
          {(current.type === "direct" ||
            current.type === "scenario" ||
            current.type === "script") && (
            <textarea
              rows={current.type === "script" ? 8 : 4}
              value={userInput}
              onChange={(e) => updateCurrentAnswer({ userInput: e.target.value })}
              placeholder={
                current.type === "script"
                  ? "Write your Bash / Python / Dockerfile / Terraform solution..."
                  : "Write your answer or troubleshooting triage steps..."
              }
              className={current.type === "script" ? "font-mono-tech" : ""}
              style={{
                width: "100%",
                padding: "14px",
                borderRadius: "12px",
                border: "1px solid rgba(23,28,30,0.15)",
                background: "#f7f9f9",
                fontSize: current.type === "script" ? "12px" : "14px",
                color: "#171c1e",
                outline: "none",
              }}
            />
          )}

          {/* Action Buttons */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              paddingTop: "8px",
            }}
          >
            <div>
              {current.type === "mcq" ? (
                <button
                  type="button"
                  disabled={!selectedOption || revealed}
                  onClick={handleCheckMcq}
                  className="btn-primary"
                >
                  Check Answer
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => updateCurrentAnswer({ revealed: !revealed })}
                  className="btn-primary"
                >
                  {revealed ? "Hide Solution" : "Reveal Explanation & Solution"}
                </button>
              )}
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
              <button
                type="button"
                disabled={index === 0}
                onClick={() => goTo(index - 1)}
                className="btn-secondary"
              >
                ← Prev
              </button>
              <button
                type="button"
                disabled={index >= questions.length - 1}
                onClick={() => goTo(index + 1)}
                className="btn-secondary"
              >
                Next →
              </button>
            </div>
          </div>

          {/* Solution & Explanation Box */}
          {revealed && (
            <div
              style={{
                marginTop: "8px",
                borderRadius: "12px",
                border: "1px solid rgba(15,118,110,0.25)",
                background: "rgba(15,118,110,0.05)",
                padding: "20px",
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              {current.solution_code && (
                <div>
                  <p
                    className="font-mono-tech"
                    style={{
                      margin: "0 0 6px 0",
                      fontSize: "10px",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      color: "#0f766e",
                      fontWeight: 600,
                    }}
                  >
                    Reference Solution
                  </p>
                  <pre
                    className="font-mono-tech"
                    style={{
                      overflowX: "auto",
                      borderRadius: "8px",
                      background: "#171c1e",
                      color: "#f7f9f9",
                      padding: "16px",
                      fontSize: "12px",
                      margin: 0,
                    }}
                  >
                    {current.solution_code}
                  </pre>
                </div>
              )}

              <div>
                <p
                  className="font-mono-tech"
                  style={{
                    margin: "0 0 4px 0",
                    fontSize: "10px",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    color: "#0f766e",
                    fontWeight: 600,
                  }}
                >
                  Engineering Explanation
                </p>
                <p
                  style={{
                    margin: 0,
                    fontSize: "14px",
                    color: "#171c1e",
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {current.explanation ||
                    "Upgrade to Launch Pass to unlock full explanations and reference scripts."}
                </p>
              </div>
            </div>
          )}
        </article>
      )}
    </div>
  );
};