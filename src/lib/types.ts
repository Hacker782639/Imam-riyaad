export type Assignment = {
  id: string;
  title: string;
  instructions: string;
  due_at: string | null;
  max_score: number;
  created_at: string;
};

export type Submission = {
  id: string;
  assignment_id: string;
  student_id: string;
  text_answer: string;
  files: string[];
  created_at: string;
  score: number | null;
  corrections: string;
  feedback: string;
  marked_at: string | null;
};
