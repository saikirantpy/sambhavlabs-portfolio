import React, { useEffect, useMemo, useRef, useState } from "react";
import { api } from "../lib/api";
import type { MockInterview } from "../types/quiz";

type RunnerMode = "learning" | "interview";

interface LoadedQuestion {
  id: number;
  type: string;
  category: string;
  difficulty: string;
  title: string;
  prompt: string;
  options_json?: string | null;
  starter_code?: string | null;
  correct_answer?: string | null;
  solution_code?: string | null;
  explanation?: string | null;
  tags?: string | null;
}

interface AnswerDraft {
  selectedOption: string;
  firstCheck: string;
  rootCause: string;
  verification: string;
  hintsUnlocked: number;
  submitted: boolean;
  isCorrect: boolean | null;
  revealedCorrectAnswer: string | null;
  revealedSolution: string | null;
  revealedExplanation: string | null;
  checklist: Record<string, boolean>;
}

interface SavedSession {
  interviewId: number;
  mode: RunnerMode;
  currentIndex: number;
  startedAt: number;
  pausedElapsedMs: number;
  drafts: Record<number, AnswerDraft>;
}

const STORAGE_KEY = "sambhavlabs_mock_session_v1";

const CHECKLIST_ITEMS = [
  { id: "no-blind-restart", label: "Avoided restarting blindly before checking evidence" },
  { id: "exact-command", label: "Named at least one exact diagnostic command or log source" },
  { id: "root-cause", label: "Explained the likely root cause clearly" },
  { id: "verify-step", label: "Defined how to verify the fix in production" },
];

const EMPTY_DRAFT: AnswerDraft = {
  selectedOption: "",
  firstCheck: "",
  rootCause: "",
  verification: "",
  hintsUnlocked: 0,
  submitted: false,
  isCorrect: null,
  revealedCorrectAnswer: null,
  revealedSolution: null,
  revealedExplanation: null,
  checklist: {},
};

function parseOptions(raw?: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function getHintLadder(q: LoadedQuestion): [string, string] {
  const cat = (q.category || "DevOps").toLowerCase();
  if (cat.includes("k8s") || cat.includes("kubernetes")) {
    return [
      "Concept nudge: Check whether the problem is inside the container itself, the readiness/liveness probe, or the Service/Ingress routing to it.",
      "Command nudge: Think about kubectl describe pod, kubectl logs --previous, or kubectl get endpoints.",
    ];
  }
  if (cat.includes("linux")) {
    return [
      "Concept nudge: Separate resource exhaustion (CPU/RAM/disk/inodes) from permissions or network socket issues.",
      "Command nudge: Start with systemctl status, journalctl -xe, df -h / df -i, or ss -tulpn.",
    ];
  }
  return [
    `Concept nudge: Start by isolating the exact layer failing in ${q.category} before changing anything in production.`,
    "Area nudge: Gather logs, status codes, and recent deployment changes first—then verify your fix with a health check or curl.",
  ];
}

export const MockInterviewRunner: React.FC = () => {
  const [interviews, setInterviews] = useState<MockInterview[]>([]);
  const [selectedMode, setSelectedMode] = useState<RunnerMode>("learning");

  const [active, setActive] = useState<MockInterview | null>(null);
  const [mode, setMode] = useState<RunnerMode>("learning");
  const [questions, setQuestions] = useState<LoadedQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [drafts, setDrafts] = useState<Record<number, AnswerDraft>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Drift-free timer state
  const [startedAt, setStartedAt] = useState<number>(0);
  const [pausedElapsedMs, setPausedElapsedMs] = useState<number>(0);
  const [nowTick, setNowTick] = useState<number>(Date.now());
  const [running, setRunning] = useState(false);

  // Round completion state
  const [finished, setFinished] = useState(false);
  const [savingAttempt, setSavingAttempt] = useState(false);
  const [attemptSaved, setAttemptSaved] = useState(false);

  // Voice-to-text state
  const [listeningField, setListeningField] = useState<
    "firstCheck" | "rootCause" | "verification" | null
  >(null);
  const recognitionRef = useRef<any>(null);

  const speechSupported = useMemo(() => {
    if (typeof window === "undefined") return false;
    return Boolean(
      (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition
    );
  }, []);

  useEffect(() => {
    api
      .listMockInterviews()
      .then(setInterviews)
      .catch(() => setInterviews([]));
  }, []);

  // Tick UI clock every second while running
  useEffect(() => {
    if (!running || finished || mode === "learning") return;
    const id = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [running, finished, mode]);

  // Persist active session to localStorage (0 D1 writes while typing)
  useEffect(() => {
    if (!active || finished) return;
    const payload: SavedSession = {
      interviewId: active.id,
      mode,
      currentIndex,
      startedAt,
      pausedElapsedMs,
      drafts,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [active, mode, currentIndex, startedAt, pausedElapsedMs, drafts, finished]);

  const elapsedSeconds = useMemo(() => {
    if (!active) return 0;
    const activeMs = running ? Math.max(0, nowTick - startedAt) : 0;
    return Math.floor((pausedElapsedMs + activeMs) / 1000);
  }, [active, running, nowTick, startedAt, pausedElapsedMs]);

  const totalDurationSeconds = (active?.duration_minutes ?? 20) * 60;
  const secondsLeft = Math.max(0, totalDurationSeconds - elapsedSeconds);
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const startSession = async (item: MockInterview, chosenMode: RunnerMode) => {
    setLoading(true);
    setError(null);
    setFinished(false);
    setAttemptSaved(false);
    setMode(chosenMode);
    setActive(item);

    try {
      const res = await fetch(
        `/api/mock-interviews/${item.id}?mode=${chosenMode}`
      );
      if (!res.ok) {
        throw new Error("Could not load mock interview questions.");
      }
      const data = (await res.json()) as {
        interview: MockInterview;
        questions: LoadedQuestion[];
      };

      // Restore draft from localStorage if same interview & mode
      let restored: SavedSession | null = null;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as SavedSession;
          if (parsed.interviewId === item.id && parsed.mode === chosenMode) {
            restored = parsed;
          }
        }
      } catch {
        restored = null;
      }

      setQuestions(data.questions ?? []);
      setCurrentIndex(restored?.currentIndex ?? 0);
      setDrafts(restored?.drafts ?? {});
      setPausedElapsedMs(restored?.pausedElapsedMs ?? 0);
      setStartedAt(Date.now());
      setNowTick(Date.now());
      setRunning(chosenMode === "interview");
    } catch (err) {
      setError((err as Error).message || "Failed to start session.");
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  const togglePause = () => {
    if (running) {
      setPausedElapsedMs((prev) => prev + Math.max(0, Date.now() - startedAt));
      setRunning(false);
    } else {
      setStartedAt(Date.now());
      setNowTick(Date.now());
      setRunning(true);
    }
  };

  const exitSession = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setListeningField(null);
    setActive(null);
    setQuestions([]);
    setRunning(false);
    setFinished(false);
  };

  const currentQuestion = questions[currentIndex] ?? null;
  const currentDraft: AnswerDraft = currentQuestion
    ? drafts[currentQuestion.id] ?? { ...EMPTY_DRAFT }
    : { ...EMPTY_DRAFT };

  const updateCurrentDraft = (patch: Partial<AnswerDraft>) => {
    if (!currentQuestion) return;
    setDrafts((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        ...(prev[currentQuestion.id] ?? { ...EMPTY_DRAFT }),
        ...patch,
      },
    }));
  };

  const startVoice = (field: "firstCheck" | "rootCause" | "verification") => {
    if (!speechSupported) return;
    if (listeningField === field && recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
      setListeningField(null);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? "";
      if (transcript) {
        const existing = currentDraft[field] ?? "";
        updateCurrentDraft({
          [field]: existing ? `${existing} ${transcript}` : transcript,
        });
      }
    };
    recognition.onend = () => {
      setListeningField(null);
      recognitionRef.current = null;
    };
    recognition.onerror = () => {
      setListeningField(null);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    setListeningField(field);
    recognition.start();
  };

  const submitCurrentQuestion = async () => {
    if (!currentQuestion) return;
    try {
      const res = await fetch("/api/mock-interviews/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question_id: currentQuestion.id,
          selected_answer: currentDraft.selectedOption,
        }),
      });
      if (!res.ok) throw new Error("Failed to check answer.");
      const data = (await res.json()) as {
        is_correct: boolean | null;
        correct_answer: string | null;
        solution_code: string | null;
        explanation: string | null;
      };
      updateCurrentDraft({
        submitted: true,
        isCorrect: data.is_correct,
        revealedCorrectAnswer: data.correct_answer,
        revealedSolution: data.solution_code,
        revealedExplanation: data.explanation,
      });
    } catch {
      updateCurrentDraft({
        submitted: true,
        revealedCorrectAnswer: currentQuestion.correct_answer ?? null,
        revealedSolution: currentQuestion.solution_code ?? null,
        revealedExplanation: currentQuestion.explanation ?? null,
      });
    }
  };

  const calculateScorePercent = () => {
    if (questions.length === 0) return 0;
    let total = 0;
    for (const q of questions) {
      const d = drafts[q.id];
      if (!d) continue;
      if (q.type === "mcq") {
        total += d.isCorrect ? 100 : 0;
      } else {
        const checked = CHECKLIST_ITEMS.filter((c) => d.checklist?.[c.id]).length;
        total += Math.round((checked / CHECKLIST_ITEMS.length) * 100);
      }
    }
    return Math.round(total / questions.length);
  };

  const finishRound = async () => {
    if (!active) return;
    setRunning(false);
    setFinished(true);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }

    const scorePercent = calculateScorePercent();
    setSavingAttempt(true);
    try {
      const res = await fetch("/api/mock-interviews/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interview_id: active.id,
          mode,
          score_percent: scorePercent,
          elapsed_seconds: elapsedSeconds,
          answers_json: drafts,
        }),
      });
      if (res.ok) setAttemptSaved(true);
    } catch {
      // Keep scorecard visible even if network drops
    } finally {
      setSavingAttempt(false);
    }
  };

  // --- VIEW 1: Track Selection Grid ---
  if (!active) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div
          className="card-surface"
          style={{
            padding: "16px 20px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
          }}
        >
          <div>
            <span
              className="font-mono-tech"
              style={{ fontSize: "11px", color: "#0f766e", fontWeight: 600 }}
            >
              CHOOSE YOUR MODE
            </span>
            <p style={{ margin: "2px 0 0 0", fontSize: "13px", color: "#526065" }}>
              New to DevOps? Start with <strong>Learning Mode</strong> (untimed, hints & instant feedback).
            </p>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              type="button"
              onClick={() => setSelectedMode("learning")}
              className={selectedMode === "learning" ? "btn-primary" : "btn-secondary"}
              style={{ padding: "8px 14px", fontSize: "13px" }}
            >
              Learning Mode
            </button>
            <button
              type="button"
              onClick={() => setSelectedMode("interview")}
              className={selectedMode === "interview" ? "btn-primary" : "btn-secondary"}
              style={{ padding: "8px 14px", fontSize: "13px" }}
            >
              Interview Mode (Timed)
            </button>
          </div>
        </div>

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
                No mock interview packs published yet. Add one from /admin or run seed.sql.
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
                  onClick={() => startSession(item, selectedMode)}
                  className="btn-primary"
                  style={{ alignSelf: "flex-start" }}
                >
                  {selectedMode === "learning"
                    ? "Start Learning Round →"
                    : "Start Timed Round →"}
                </button>
              </article>
            ))
          )}
        </div>
      </div>
    );
  }

  // --- VIEW 2: Scorecard Summary ---
  if (finished) {
    const score = calculateScorePercent();
    const spentMins = Math.floor(elapsedSeconds / 60);
    const spentSecs = String(elapsedSeconds % 60).padStart(2, "0");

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
        <div>
          <span
            className="font-mono-tech"
            style={{ fontSize: "11px", color: "#0f766e", textTransform: "uppercase" }}
          >
            Round Complete · {mode === "learning" ? "Learning Mode" : "Interview Mode"}
          </span>
          <h3
            className="font-display"
            style={{ margin: "4px 0 0 0", fontSize: "24px", color: "#171c1e" }}
          >
            {active.title} — {score}%
          </h3>
          <p style={{ margin: "6px 0 0 0", fontSize: "14px", color: "#526065" }}>
            Time spent: {spentMins}:{spentSecs} ·{" "}
            {savingAttempt
              ? "Saving attempt..."
              : attemptSaved
              ? "Attempt saved."
              : "Completed locally."}
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {questions.map((q, idx) => {
            const d = drafts[q.id];
            const status =
              q.type === "mcq"
                ? d?.isCorrect
                  ? "Correct"
                  : "Needs Review"
                : `${CHECKLIST_ITEMS.filter((c) => d?.checklist?.[c.id]).length}/${CHECKLIST_ITEMS.length} rubric checks`;
            return (
              <div
                key={q.id}
                style={{
                  padding: "12px 16px",
                  borderRadius: "10px",
                  background: "#f7f9f9",
                  border: "1px solid rgba(23,28,30,0.1)",
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "12px",
                  fontSize: "13px",
                }}
              >
                <span style={{ color: "#171c1e", fontWeight: 600 }}>
                  Q{idx + 1}. {q.title}
                </span>
                <span className="font-mono-tech" style={{ color: "#0f766e" }}>
                  {status}
                </span>
              </div>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            type="button"
            className="btn-primary"
            onClick={() => startSession(active, mode)}
          >
            Retry Round
          </button>
          <button type="button" className="btn-secondary" onClick={exitSession}>
            Back to All Tracks
          </button>
        </div>
      </div>
    );
  }

  // --- VIEW 3: Active Interview / Learning Runner ---
  const hints = currentQuestion ? getHintLadder(currentQuestion) : ["", ""];
  const options = currentQuestion ? parseOptions(currentQuestion.options_json) : [];
  const isLast = currentIndex >= questions.length - 1;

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
      {/* Header */}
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
            {active.role_level} · {mode === "learning" ? "Learning Mode" : "Interview Mode"}
            {questions.length > 0 ? ` · Question ${currentIndex + 1} of ${questions.length}` : ""}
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
          {mode === "interview" && (
            <>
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
                onClick={togglePause}
                className="btn-secondary"
                style={{ padding: "6px 12px" }}
              >
                {running ? "Pause" : "Resume"}
              </button>
            </>
          )}
          <button
            type="button"
            onClick={exitSession}
            className="btn-secondary"
            style={{ padding: "6px 12px" }}
          >
            Exit
          </button>
        </div>
      </div>

      {loading && (
        <p className="font-mono-tech" style={{ fontSize: "13px", color: "#526065" }}>
          Loading questions from D1...
        </p>
      )}

      {error && (
        <p className="font-mono-tech" style={{ fontSize: "13px", color: "#b91c1c" }}>
          {error}
        </p>
      )}

      {!loading && !error && !currentQuestion && (
        <p className="font-mono-tech" style={{ fontSize: "13px", color: "#526065" }}>
          No published questions are linked to this mock interview pack yet.
        </p>
      )}

      {!loading && currentQuestion && (
        <>
          {/* Question Prompt */}
          <div>
            <span
              className="font-mono-tech"
              style={{ fontSize: "11px", color: "#526065", textTransform: "uppercase" }}
            >
              {currentQuestion.category} · {currentQuestion.difficulty}
            </span>
            <h4
              className="font-display"
              style={{ margin: "4px 0 8px 0", fontSize: "18px", color: "#171c1e" }}
            >
              {currentQuestion.title}
            </h4>
            <p style={{ margin: 0, fontSize: "14px", color: "#334147", whiteSpace: "pre-wrap" }}>
              {currentQuestion.prompt}
            </p>
          </div>

          {/* 2-Step Hint Ladder */}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              {currentDraft.hintsUnlocked < 2 && (
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: "6px 12px", fontSize: "12px" }}
                  onClick={() =>
                    updateCurrentDraft({
                      hintsUnlocked: Math.min(2, currentDraft.hintsUnlocked + 1),
                    })
                  }
                >
                  {currentDraft.hintsUnlocked === 0
                    ? "Need a hint? (Step 1 of 2)"
                    : "Show stronger hint (Step 2 of 2)"}
                </button>
              )}
            </div>
            {currentDraft.hintsUnlocked >= 1 && (
              <div
                style={{
                  padding: "10px 14px",
                  borderRadius: "10px",
                  background: "#f0fdfa",
                  border: "1px solid rgba(15,118,110,0.2)",
                  fontSize: "13px",
                  color: "#115e59",
                }}
              >
                <strong>Hint 1:</strong> {hints[0]}
              </div>
            )}
            {currentDraft.hintsUnlocked >= 2 && (
              <div
                style={{
                  padding: "10px 14px",
                  borderRadius: "10px",
                  background: "#f0fdfa",
                  border: "1px solid rgba(15,118,110,0.2)",
                  fontSize: "13px",
                  color: "#115e59",
                }}
              >
                <strong>Hint 2:</strong> {hints[1]}
              </div>
            )}
          </div>

          {/* MCQ Options */}
          {currentQuestion.type === "mcq" && options.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {options.map((opt) => {
                const selected = currentDraft.selectedOption === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={currentDraft.submitted}
                    onClick={() => updateCurrentDraft({ selectedOption: opt })}
                    style={{
                      textAlign: "left",
                      padding: "12px 16px",
                      borderRadius: "10px",
                      border: selected
                        ? "2px solid #0f766e"
                        : "1px solid rgba(23,28,30,0.15)",
                      background: selected ? "#f0fdfa" : "#f7f9f9",
                      color: "#171c1e",
                      fontSize: "14px",
                      cursor: currentDraft.submitted ? "default" : "pointer",
                    }}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          ) : (
            /* Guided 3-Part Scenario Response */
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {(
                [
                  {
                    key: "firstCheck" as const,
                    label: "1. First Check / Evidence",
                    placeholder:
                      "Example: I would run kubectl get pods and kubectl describe pod ... to check status, events, and probe failures before restarting anything.",
                  },
                  {
                    key: "rootCause" as const,
                    label: "2. Likely Root Cause & Fix",
                    placeholder:
                      "Example: Because the readiness probe points to the wrong port, traffic never routes to the pod. I would fix the probe path/port and redeploy.",
                  },
                  {
                    key: "verification" as const,
                    label: "3. How to Verify in Production",
                    placeholder:
                      "Example: Confirm endpoints are populated, curl the health route, and watch 5xx error rates for 5 minutes.",
                  },
                ] as const
              ).map((field) => (
                <div key={field.key} style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <label
                      className="font-mono-tech"
                      style={{ fontSize: "12px", fontWeight: 600, color: "#171c1e" }}
                    >
                      {field.label}
                    </label>
                    {speechSupported && (
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: "4px 10px", fontSize: "11px" }}
                        onClick={() => startVoice(field.key)}
                      >
                        {listeningField === field.key
                          ? "Stop Mic"
                          : "Speak Your Answer"}
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={3}
                    value={currentDraft[field.key]}
                    onChange={(e) =>
                      updateCurrentDraft({ [field.key]: e.target.value })
                    }
                    placeholder={field.placeholder}
                    className="font-mono-tech"
                    style={{
                      width: "100%",
                      padding: "12px 14px",
                      borderRadius: "10px",
                      border: "1px solid rgba(23,28,30,0.15)",
                      background: "#f7f9f9",
                      fontSize: "12px",
                      color: "#171c1e",
                      outline: "none",
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Reference Answer & Self-Grade Rubric (shown after submit) */}
          {currentDraft.submitted && (
            <div
              style={{
                padding: "16px",
                borderRadius: "12px",
                background: "#f7f9f9",
                border: "1px solid rgba(23,28,30,0.15)",
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              {currentQuestion.type === "mcq" && (
                <div
                  className="font-mono-tech"
                  style={{
                    fontSize: "12px",
                    fontWeight: 600,
                    color: currentDraft.isCorrect ? "#0f766e" : "#b91c1c",
                  }}
                >
                  {currentDraft.isCorrect
                    ? "Correct answer!"
                    : `Not quite. Expected: ${currentDraft.revealedCorrectAnswer ?? "See explanation below"}`}
                </div>
              )}

              {(currentDraft.revealedExplanation ?? currentQuestion.explanation) && (
                <p style={{ margin: 0, fontSize: "14px", color: "#171c1e", whiteSpace: "pre-wrap" }}>
                  <strong>Reference Answer:</strong>{" "}
                  {currentDraft.revealedExplanation ?? currentQuestion.explanation}
                </p>
              )}

              {(currentDraft.revealedSolution ?? currentQuestion.solution_code) && (
                <pre
                  className="font-mono-tech"
                  style={{
                    margin: 0,
                    padding: "12px",
                    borderRadius: "8px",
                    background: "#171c1e",
                    color: "#f7f9f9",
                    fontSize: "12px",
                    overflowX: "auto",
                  }}
                >
                  {currentDraft.revealedSolution ?? currentQuestion.solution_code}
                </pre>
              )}

              {currentQuestion.type !== "mcq" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <span
                    className="font-mono-tech"
                    style={{ fontSize: "11px", fontWeight: 600, color: "#526065" }}
                  >
                    SELF-GRADE CHECKLIST
                  </span>
                  {CHECKLIST_ITEMS.map((item) => (
                    <label
                      key={item.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        fontSize: "13px",
                        color: "#171c1e",
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(currentDraft.checklist?.[item.id])}
                        onChange={(e) =>
                          updateCurrentDraft({
                            checklist: {
                              ...(currentDraft.checklist ?? {}),
                              [item.id]: e.target.checked,
                            },
                          })
                        }
                      />
                      {item.label}
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Action Footer */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: "8px",
            }}
          >
            <button
              type="button"
              className="btn-secondary"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            >
              ← Previous
            </button>

            <div style={{ display: "flex", gap: "10px" }}>
              {!currentDraft.submitted ? (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={submitCurrentQuestion}
                >
                  {currentQuestion.type === "mcq"
                    ? "Check Answer"
                    : "Submit & Reveal Rubric"}
                </button>
              ) : isLast ? (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={finishRound}
                >
                  Finish Round & View Scorecard →
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() =>
                    setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))
                  }
                >
                  Next Question →
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};