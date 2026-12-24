export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  ADMIN_API_KEY: string;
}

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

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname, searchParams } = url;

    if (request.method === "OPTIONS") {
      return json({ ok: true });
    }

    try {
      // 1. GET /api/questions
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

      // 2. GET /api/mock-interviews
      if (pathname === "/api/mock-interviews" && request.method === "GET") {
        const { results } = await env.DB.prepare(
          "SELECT * FROM mock_interviews WHERE is_published = 1 ORDER BY id DESC"
        ).all();
        return json({ interviews: results ?? [] });
      }

      // 3. POST /api/contact — Save contact form message to D1
      if (pathname === "/api/contact" && request.method === "POST") {
        const body = (await request.json()) as {
          name?: string;
          email?: string;
          inquiry_type?: string;
          message?: string;
        };

        const name = (body.name ?? "").trim();
        const email = (body.email ?? "").trim();
        const inquiryType = (body.inquiry_type ?? "General").trim();
        const message = (body.message ?? "").trim();

        if (!name || !email || !message) {
          return json({ error: "Please fill in name, email, and message." }, 400);
        }

        await env.DB.prepare(
          `INSERT INTO contact_messages (name, email, inquiry_type, message)
           VALUES (?, ?, ?, ?)`
        )
          .bind(name, email, inquiryType, message)
          .run();

        return json({ ok: true, message: "Message saved" }, 201);
      }

      // 4. Admin Auth Check for all /api/admin/* routes
      if (pathname.startsWith("/api/admin/")) {
        const providedKey = request.headers.get("X-Admin-Key");
        if (!env.ADMIN_API_KEY || providedKey !== env.ADMIN_API_KEY) {
          return json({ error: "Unauthorized: invalid X-Admin-Key" }, 401);
        }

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

          const optionsJson = body.options ? JSON.stringify(body.options) : null;

          const result = await env.DB.prepare(
            `INSERT INTO questions
              (type, category, difficulty, title, prompt, options_json, correct_answer, starter_code, solution_code, explanation, tags, is_free, is_published)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
            .bind(
              body.type,
              body.category,
              body.difficulty,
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

        const deleteMatch = pathname.match(/^\/api\/admin\/questions\/(\d+)$/);
        if (deleteMatch && request.method === "DELETE") {
          const id = Number(deleteMatch[1]);
          await env.DB.prepare("DELETE FROM questions WHERE id = ?").bind(id).run();
          return json({ deleted: id });
        }
      }

      // 5. Everything else -> serve React frontend
      return env.ASSETS.fetch(request);
    } catch (err) {
      return json({ error: (err as Error).message || "Internal server error" }, 500);
    }
  },
};