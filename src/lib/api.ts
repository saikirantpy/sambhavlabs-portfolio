import type { CreateQuestionInput, MockInterview, Question } from "../types/quiz";

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || "/api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    const payload = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((payload as { error?: string }).error || `Request failed (${res.status})`);
  }

  return res.json() as Promise<T>;
}

export const api = {
  async listQuestions(filters?: {
    type?: string;
    category?: string;
    difficulty?: string;
  }): Promise<Question[]> {
    const params = new URLSearchParams();
    if (filters?.type && filters.type !== "all") params.set("type", filters.type);
    if (filters?.category && filters.category !== "all") params.set("category", filters.category);
    if (filters?.difficulty && filters.difficulty !== "all") params.set("difficulty", filters.difficulty);
    const qs = params.toString() ? `?${params.toString()}` : "";
    const data = await request<{ questions: Question[] }>(`/questions${qs}`);
    return data.questions ?? [];
  },

  async listMockInterviews(): Promise<MockInterview[]> {
    const data = await request<{ interviews: MockInterview[] }>("/mock-interviews");
    return data.interviews ?? [];
  },

  async createQuestion(adminKey: string, body: CreateQuestionInput): Promise<{ id: number }> {
    return request<{ id: number }>("/admin/questions", {
      method: "POST",
      headers: { "X-Admin-Key": adminKey },
      body: JSON.stringify(body),
    });
  },

  async deleteQuestion(adminKey: string, id: number): Promise<void> {
    await request(`/admin/questions/${id}`, {
      method: "DELETE",
      headers: { "X-Admin-Key": adminKey },
    });
  },
};