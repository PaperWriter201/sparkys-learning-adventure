
import React, { useState, useEffect } from 'react';
import { Subject, Grade, AssessmentQuestion } from '../types';
import { generateAssessmentQuestions } from '../services/geminiService';
import { SUBJECT_CONFIG } from '../constants';
import { ArrowLeft, CheckCircle2, XCircle, ClipboardCheck } from 'lucide-react';

interface AssessmentQuizProps {
  subject: Subject;
  grade: Grade;
  onBack: () => void;
  onComplete: (
    score: number,
    totalQuestions: number,
    gradeScores: Record<number, { correct: number; total: number }>
  ) => void;
}

const AssessmentQuiz: React.FC<AssessmentQuizProps> = ({ subject, grade, onBack, onComplete }) => {
  const [questions, setQuestions] = useState<AssessmentQuestion[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [gradeScores, setGradeScores] = useState<Record<number, { correct: number; total: number }>>({});
  const config = SUBJECT_CONFIG[subject];

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await generateAssessmentQuestions(subject, grade);
      setQuestions(data);
      setLoading(false);
    };
    load();
  }, [subject, grade]);

  const handleAnswer = (option: string) => {
    if (selectedOption || !questions) return;
    setSelectedOption(option);

    const question = questions[currentIndex];
    const isCorrect = option === question.correctAnswer;
    const gl = question.gradeLevel;

    if (isCorrect) setScore(prev => prev + 1);

    setGradeScores(prev => {
      const existing = prev[gl] || { correct: 0, total: 0 };
      return {
        ...prev,
        [gl]: {
          correct: existing.correct + (isCorrect ? 1 : 0),
          total: existing.total + 1,
        },
      };
    });

    setTimeout(() => {
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(prev => prev + 1);
        setSelectedOption(null);
      } else {
        const finalScore = score + (isCorrect ? 1 : 0);
        const finalGradeScores = { ...gradeScores };
        const existingGl = finalGradeScores[gl] || { correct: 0, total: 0 };
        finalGradeScores[gl] = {
          correct: existingGl.correct + (isCorrect ? 1 : 0),
          total: existingGl.total + 1,
        };
        onComplete(finalScore, questions.length, finalGradeScores);
      }
    }, 2000);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <div className="w-16 h-16 border-8 border-purple-400 border-t-transparent rounded-full animate-spin" />
        <div className="text-2xl font-bold text-gray-600 animate-pulse">
          Sparky is preparing your assessment...
        </div>
      </div>
    );
  }

  if (!questions || questions.length === 0) {
    return (
      <div className="p-8 text-center">
        <p className="text-xl font-bold text-gray-600 mb-4">Failed to load assessment. Please try again!</p>
        <button onClick={onBack} className="text-blue-500 font-bold hover:underline">Go Back</button>
      </div>
    );
  }

  const question = questions[currentIndex];

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8">
      <button onClick={onBack} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 font-bold mb-8 group">
        <ArrowLeft className="group-hover:-translate-x-1 transition-transform" /> Back to Map
      </button>

      <div className="animate-in zoom-in-95 duration-300">
        <div className="bg-white rounded-[3rem] p-8 md:p-12 shadow-2xl border-b-8 border-gray-100">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="text-purple-500" />
              <span className="text-purple-500 font-black text-lg">{config.name} Assessment</span>
            </div>
            <span className="text-sm font-bold text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
              Grade {question.gradeLevel} Level
            </span>
          </div>

          {/* Progress */}
          <div className="flex justify-between items-center mb-10">
            <span className="text-blue-500 font-black text-xl">Question {currentIndex + 1} of {questions.length}</span>
            <div className="flex gap-1">
              {questions.map((_, i) => (
                <div
                  key={i}
                  className={`h-3 w-6 rounded-full ${
                    i < currentIndex ? 'bg-green-400' :
                    i === currentIndex ? 'bg-purple-400 animate-pulse' :
                    'bg-gray-200'
                  }`}
                />
              ))}
            </div>
          </div>

          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-10 text-center leading-tight">
            {question.question}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {question.options.map((option, idx) => {
              const isSelected = selectedOption === option;
              const isCorrect = option === question.correctAnswer;
              let btnClass = "bg-gray-50 border-4 border-gray-100 hover:border-purple-400 hover:bg-purple-50";

              if (selectedOption) {
                if (isSelected) {
                  btnClass = isCorrect
                    ? "bg-green-100 border-green-500 text-green-700"
                    : "bg-red-100 border-red-500 text-red-700";
                } else if (isCorrect) {
                  btnClass = "bg-green-50 border-green-300 text-green-600";
                }
              }

              return (
                <button
                  key={idx}
                  disabled={!!selectedOption}
                  onClick={() => handleAnswer(option)}
                  className={`${btnClass} p-6 rounded-3xl text-xl font-bold transition-all flex items-center justify-between group`}
                >
                  <span>{option}</span>
                  {selectedOption && isSelected && (
                    isCorrect ? <CheckCircle2 className="text-green-500" /> : <XCircle className="text-red-500" />
                  )}
                </button>
              );
            })}
          </div>

          {selectedOption && (
            <div className="mt-8 p-6 bg-purple-50 rounded-2xl border-l-4 border-purple-400 animate-in fade-in slide-in-from-left-4">
              <p className="text-purple-800 font-medium">
                {selectedOption === question.correctAnswer ? "Great job! " : "Not quite! "}
                {question.explanation}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AssessmentQuiz;
