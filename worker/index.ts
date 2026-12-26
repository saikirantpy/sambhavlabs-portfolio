export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  ADMIN_API_KEY: string;
  RESEND_API_KEY?: string;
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

      // 2b. POST /api/contact — Save portfolio inquiry to D1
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