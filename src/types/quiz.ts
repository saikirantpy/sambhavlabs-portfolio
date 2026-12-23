export type QuestionType = "mcq" | "direct" | "scenario" | "script";
export type Difficulty = "beginner" | "intermediate" | "senior";

export interface Question {
  id: number;
  type: QuestionType;
  category: string;
  difficulty: Difficulty;
  title: string;
  prompt: string;
  options_json?: string | null;
  correct_answer?: string | null;
  starter_code?: string | null;
  solution_code?: string | null;
  explanation?: string | null;
  tags?: string | null;
  is_free: number;
  is_published: number;
  created_at?: string;
}

export interface MockInterview {
  id: number;
  title: string;
  role_level: string;
  duration_minutes: number;
  question_ids_json: string;
  notes?: string | null;
  is_published: number;
}

export interface CreateQuestionInput {
  type: QuestionType;
  category: string;
  difficulty: Difficulty;
  title: string;
  prompt: string;
  options?: string[];
  correct_answer?: string;
  starter_code?: string;
  solution_code?: string;
  explanation: string;
  tags?: string;
  is_free?: number;
  is_published?: number;
}