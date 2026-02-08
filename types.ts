
export type Grade = 1 | 2 | 3 | 4 | 5;

export type Subject = 'math' | 'science' | 'reading' | 'art';

export interface LearningPlan {
  subject: Subject;
  recommendedGrade: Grade;
  message: string;
  topics: string[];
  createdAt: number;
}

export interface AssessmentResult {
  subject: Subject;
  statedGrade: Grade;
  recommendedGrade: Grade;
  score: number;
  totalQuestions: number;
  gradeScores: Record<number, { correct: number; total: number }>;
  completedAt: number;
}

export interface UserProgress {
  grade: Grade;
  name: string;
  stars: number;
  completedLessons: string[];
  badges: string[];
  unlockedGrades?: Partial<Record<Subject, Grade[]>>;
  masteredGrades?: Partial<Record<Subject, Grade[]>>;
  learningPlans?: Partial<Record<Subject, LearningPlan>>;
  assessments?: Partial<Record<Subject, AssessmentResult>>;
}

export interface Lesson {
  id: string;
  title: string;
  subject: Subject;
  grade: Grade;
  description: string;
  difficulty: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface AssessmentQuestion extends QuizQuestion {
  gradeLevel: Grade;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
}
