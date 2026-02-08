
import { Grade, Subject } from '../types';

export interface TopicEntry {
  name: string;
  grade: Grade;
  subject: Subject;
}

export const TOPICS_BY_GRADE: Record<Grade, Record<Subject, string[]>> = {
  1: {
    math: ['Counting to 20', 'Addition Shapes', 'Pattern Magic'],
    science: ['My Five Senses', 'Weather Watch', 'Living vs Non-Living'],
    reading: ['Letter Sounds', 'Sight Words Fun', 'Story Time Basics'],
    art: ['Primary Colors', 'Finger Painting', 'Shape Art'],
  },
  2: {
    math: ['Number Adventure', 'Measurement Mystery', 'Quick Addition'],
    science: ['The Water Cycle', 'Plants and Sun', 'Animal Habitats'],
    reading: ['Story Elements', 'Rhyme Time', 'Reading Comprehension'],
    art: ['Color Mixing', 'Drawing Animals', 'Paper Crafts'],
  },
  3: {
    math: ['Multiplication Intro', 'Telling Time', 'Fraction Basics'],
    science: ['The Solar System', 'Forces and Motion', 'Life Cycles'],
    reading: ['Punctuation Power', 'Writing Paragraphs', 'Poetry Fun'],
    art: ['Abstract Shapes', 'Landscape Drawing', 'Texture Exploration'],
  },
  4: {
    math: ['Long Division', 'Decimals Discovery', 'Area and Perimeter'],
    science: ['Electricity Basics', 'Ecosystems', 'Rock and Minerals'],
    reading: ['Creative Writing', 'Book Reports', 'Figurative Language'],
    art: ['Perspective Drawing', 'Art History', 'Mixed Media'],
  },
  5: {
    math: ['Fractions Master', 'Algebra Basics', 'Geometry Quest'],
    science: ['Animal Kingdom', 'Chemistry Intro', 'Earth Science'],
    reading: ['Essay Writing', 'Literary Analysis', 'Debate Skills'],
    art: ['3D Drawing', 'Digital Art Basics', 'Art Portfolio'],
  },
};

export function getTopicsForGrade(grade: Grade): Record<Subject, string[]> {
  return TOPICS_BY_GRADE[grade];
}

/**
 * Build a study-plan-adjusted topic list for a subject after assessment.
 * Includes the recommended grade's topics PLUS topics from weak grades
 * (where the student scored below 50%) for repetitive learning.
 */
export function getAssessmentTopics(
  subject: Subject,
  recommendedGrade: Grade,
  gradeScores: Record<number, { correct: number; total: number }>,
): TopicEntry[] {
  const result: TopicEntry[] = [];
  const gradesToInclude = new Set<Grade>([recommendedGrade]);

  // Add weak grades (scored < 50%) for repetitive practice
  for (const [g, score] of Object.entries(gradeScores)) {
    const gradeNum = Number(g) as Grade;
    if (gradeNum >= 1 && gradeNum <= 5 && score.total > 0) {
      const pct = score.correct / score.total;
      if (pct < 0.5) {
        gradesToInclude.add(gradeNum);
      }
    }
  }

  // Sort grades and build topic list
  const sorted = Array.from(gradesToInclude).sort((a, b) => a - b);
  for (const grade of sorted) {
    const topics = TOPICS_BY_GRADE[grade][subject];
    for (const name of topics) {
      result.push({ name, grade, subject });
    }
  }

  return result;
}

export function getUnlockedTopics(
  baseGrade: Grade,
  unlockedGrades?: Partial<Record<Subject, Grade[]>>
): Record<Subject, TopicEntry[]> {
  const subjects: Subject[] = ['math', 'science', 'reading', 'art'];
  const result: Record<Subject, TopicEntry[]> = {
    math: [],
    science: [],
    reading: [],
    art: [],
  };

  for (const subject of subjects) {
    const grades: Grade[] = [baseGrade];
    const extraGrades = unlockedGrades?.[subject] || [];
    for (const g of extraGrades) {
      if (!grades.includes(g)) {
        grades.push(g);
      }
    }
    grades.sort((a, b) => a - b);

    for (const grade of grades) {
      const topics = TOPICS_BY_GRADE[grade][subject];
      for (const name of topics) {
        result[subject].push({ name, grade, subject });
      }
    }
  }

  return result;
}
