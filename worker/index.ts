/// <reference types="@cloudflare/workers-types" />
export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  ADMIN_API_KEY: string;
  RESEND_API_KEY?: string;
}

const VALID_DIFFICULTIES = new Set(["beginner", "intermediate", "senior"]);

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, X-Admin-Key",
    },
  });

function parseQuestionIds(raw: unknown): number[] {
  if (typeof raw !== "string") return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((id) => Number(id))
      .filter((id) => Number.isInteger(id) && id > 0);
  } catch {
    return [];
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname, searchParams } = url;

    // Handle browser preflight requests
    if (request.method === "OPTIONS") {
      return json({ ok: true });
    }

    try {
      // 1. GET /api/questions — Public filtered list
      if (pathname === "/api/questions" && request.method === "GET") {
        const type = searchParams.get("type");
        const category = searchParams.get("category");
        const difficulty = searchParams.get("difficulty");

        const clauses: string[] = ["is_published = 1"];
        const params: string[] = [];

        if (type && type !== "all") {
          clauses.push("type = ?");
          params.push(type);
        }
        if (category && category !== "all") {
          clauses.push("category = ?");
          params.push(category);
        }
        if (difficulty && difficulty !== "all") {
          clauses.push("difficulty = ?");
          params.push(difficulty);
        }

        const sql = `SELECT * FROM questions WHERE ${clauses.join(" AND ")} ORDER BY id DESC`;
        const { results } = await env.DB.prepare(sql).bind(...params).all();
        return json({ questions: results ?? [] });
      }

      // 2. GET /api/mock-interviews — Public mock interview rounds
      if (pathname === "/api/mock-interviews" && request.method === "GET") {
        const { results } = await env.DB.prepare(
          "SELECT * FROM mock_interviews WHERE is_published = 1 ORDER BY id DESC"
        ).all();
        return json({ interviews: results ?? [] });
      }

      // 2a. GET /api/mock-interviews/:id — Load track + ordered questions
      const interviewDetailMatch = pathname.match(/^\/api\/mock-interviews\/(\d+)$/);
      if (interviewDetailMatch && request.method === "GET") {
        const interviewId = Number(interviewDetailMatch[1]);
        const mode = searchParams.get("mode") === "learning" ? "learning" : "interview";

        const interview = await env.DB.prepare(
          "SELECT * FROM mock_interviews WHERE id = ? AND is_published = 1"
        )
          .bind(interviewId)
          .first<Record<string, unknown>>();

        if (!interview) {
          return json({ error: "Mock interview not found." }, 404);
        }

        const questionIds = parseQuestionIds(interview.question_ids_json);
        let orderedQuestions: Record<string, unknown>[] = [];

        if (questionIds.length > 0) {
          const placeholders = questionIds.map(() => "?").join(", ");
          const columns =
            mode === "learning"
              ? "id, type, category, difficulty, title, prompt, options_json, correct_answer, starter_code, solution_code, explanation, tags"
              : "id, type, category, difficulty, title, prompt, options_json, starter_code, tags";

          const { results } = await env.DB.prepare(
            `SELECT ${columns} FROM questions WHERE id IN (${placeholders}) AND is_published = 1`
          )
            .bind(...questionIds)
            .all<Record<string, unknown>>();

          const byId = new Map<number, Record<string, unknown>>();
          for (const row of results ?? []) {
            byId.set(Number(row.id), row);
          }

          // Preserve exact order from question_ids_json
          orderedQuestions = questionIds
            .map((id) => byId.get(id))
            .filter((row): row is Record<string, unknown> => Boolean(row));
        }

        return json({
          interview,
          mode,
          questions: orderedQuestions,
        });
      }

      // 2b. POST /api/mock-interviews/check — Reveal answer/explanation after submit
      if (pathname === "/api/mock-interviews/check" && request.method === "POST") {
        const body = (await request.json()) as {
          question_id?: number;
          selected_answer?: string;
        };

        const questionId = Number(body.question_id);
        if (!Number.isInteger(questionId) || questionId <= 0) {
          return json({ error: "Valid question_id is required." }, 400);
        }

        const question = await env.DB.prepare(
          "SELECT id, type, correct_answer, solution_code, explanation FROM questions WHERE id = ? AND is_published = 1"
        )
          .bind(questionId)
          .first<{
            id: number;
            type: string;
            correct_answer: string | null;
            solution_code: string | null;
            explanation: string | null;
          }>();

        if (!question) {
          return json({ error: "Question not found." }, 404);
        }

        const isMcq = question.type === "mcq";
        const isCorrect =
          isMcq && typeof body.selected_answer === "string"
            ? body.selected_answer.trim() === (question.correct_answer ?? "").trim()
            : null;

        return json({
          question_id: question.id,
          is_correct: isCorrect,
          correct_answer: question.correct_answer,
          solution_code: question.solution_code,
          explanation: question.explanation,
        });
      }

      // 2c. POST /api/mock-interviews/attempts — Save completed round (1 D1 write)
      if (pathname === "/api/mock-interviews/attempts" && request.method === "POST") {
        const body = (await request.json()) as {
          interview_id?: number;
          mode?: string;
          score_percent?: number;
          elapsed_seconds?: number;
          answers_json?: unknown;
        };

        const interviewId = Number(body.interview_id);
        const mode = body.mode === "learning" ? "learning" : "interview";
        const scorePercent = Math.min(100, Math.max(0, Math.round(Number(body.score_percent ?? 0))));
        const elapsedSeconds = Math.max(0, Math.round(Number(body.elapsed_seconds ?? 0)));

        if (!Number.isInteger(interviewId) || interviewId <= 0) {
          return json({ error: "Valid interview_id is required." }, 400);
        }

        const serializedAnswers = JSON.stringify(body.answers_json ?? {});
        if (serializedAnswers.length > 20000) {
          return json({ error: "Answers payload too large." }, 413);
        }

        const result = await env.DB.prepare(
          `INSERT INTO user_attempts
            (interview_id, mode, score_percent, elapsed_seconds, answers_json)
           VALUES (?, ?, ?, ?, ?)`
        )
          .bind(interviewId, mode, scorePercent, elapsedSeconds, serializedAnswers)
          .run();

        return json({ ok: true, id: result.meta.last_row_id }, 201);
      }

      // 2c. GET / POST /api/visits — Visitor counter in D1
      if (pathname === "/api/visits") {
        if (request.method === "POST") {
          const row = await env.DB.prepare(
            `UPDATE site_stats SET value = value + 1 WHERE key = 'visitors' RETURNING value`
          ).first<{ value: number }>();

          return Response.json({ count: row?.value ?? 1 });
        }

        const row = await env.DB.prepare(
          `SELECT value FROM site_stats WHERE key = 'visitors'`
        ).first<{ value: number }>();

        return Response.json({ count: row?.value ?? 0 });
      }

      // 2d. POST /api/contact — Save portfolio inquiry to D1
      if (pathname === "/api/contact" && request.method === "POST") {
        const body = (await request.json()) as {
          name?: string;
          email?: string;
          message?: string;
        };

        const name = body.name?.trim() ?? "";
        const email = body.email?.trim() ?? "";
        const message = body.message?.trim() ?? "";

        if (!name || !email || !message) {
          return json({ error: "Name, email, and message are required." }, 400);
        }

        const result = await env.DB.prepare(
          "INSERT INTO inquiries (name, email, message) VALUES (?, ?, ?)"
        )
          .bind(name, email, message)
          .run();

        // Optional: forward a notification email via Resend
        if (env.RESEND_API_KEY) {
          try {
            await fetch("https://api.resend.com/emails", {
              method: "POST",
              headers: {
                Authorization: `Bearer ${env.RESEND_API_KEY}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                from: "Portfolio Contact <hello@sambhavlabs.cloud>",
                to: ["hello@sambhavlabs.cloud"],
                reply_to: email,
                subject: `New inquiry from ${name} — sambhavlabs.cloud`,
                text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
              }),
            });
          } catch {
            // Inquiry is already saved in D1; don't fail the user's request if email fails
          }
        }

        return json({ ok: true, id: result.meta.last_row_id }, 201);
      }

      // 3. Admin Auth Check for all /api/admin/* routes
      if (pathname.startsWith("/api/admin/")) {
        const providedKey = request.headers.get("X-Admin-Key");
        if (!env.ADMIN_API_KEY || providedKey !== env.ADMIN_API_KEY) {
          return json({ error: "Unauthorized: invalid X-Admin-Key" }, 401);
        }

        // GET /api/admin/inquiries — List contact form submissions
        if (pathname === "/api/admin/inquiries" && request.method === "GET") {
          const { results } = await env.DB.prepare(
            "SELECT * FROM inquiries ORDER BY id DESC"
          ).all();
          return json({ inquiries: results ?? [] });
        }

        // POST /api/admin/questions — Create a new question
        if (pathname === "/api/admin/questions" && request.method === "POST") {
          const body = (await request.json()) as {
            type: string;
            category: string;
            difficulty: string;
            title: string;
            prompt: string;
            options?: string[];
            correct_answer?: string;
            starter_code?: string;
            solution_code?: string;
            explanation?: string;
            tags?: string;
            is_free?: number;
            is_published?: number;
          };

          const difficulty = (body.difficulty ?? "").toLowerCase();
          if (!VALID_DIFFICULTIES.has(difficulty)) {
            return json(
              { error: "difficulty must be beginner, intermediate, or senior." },
              400
            );
          }

          const optionsJson = body.options ? JSON.stringify(body.options) : null;

          const result = await env.DB.prepare(
            `INSERT INTO questions
              (type, category, difficulty, title, prompt, options_json, correct_answer, starter_code, solution_code, explanation, tags, is_free, is_published)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
            .bind(
              body.type,
              body.category,
              difficulty,
              body.title,
              body.prompt,
              optionsJson,
              body.correct_answer ?? null,
              body.starter_code ?? null,
              body.solution_code ?? null,
              body.explanation ?? null,
              body.tags ?? null,
              body.is_free ?? 1,
              body.is_published ?? 1
            )
            .run();

          return json({ id: result.meta.last_row_id }, 201);
        }

        // DELETE /api/admin/questions/:id — Delete a question
        const deleteMatch = pathname.match(/^\/api\/admin\/questions\/(\d+)$/);
        if (deleteMatch && request.method === "DELETE") {
          const id = Number(deleteMatch[1]);
          await env.DB.prepare("DELETE FROM questions WHERE id = ?").bind(id).run();
          return json({ deleted: id });
        }
      }

      // 4. Everything else -> serve your React frontend static files
      return env.ASSETS.fetch(request);
    } catch (err) {
      return json({ error: (err as Error).message || "Internal server error" }, 500);
    }
  },
};