
import React, { useState, useEffect } from 'react';
import { Subject, Grade } from '../types';
import { generateLearningPlan } from '../services/geminiService';
import { SUBJECT_CONFIG } from '../constants';
import { BookOpen, Sparkles, ArrowRight, TrendingUp } from 'lucide-react';

interface LearningPlanViewProps {
  subject: Subject;
  statedGrade: Grade;
  score: number;
  totalQuestions: number;
  gradeScores: Record<number, { correct: number; total: number }>;
  onComplete: (recommendedGrade: Grade, message: string, topics: string[]) => void;
  onBack: () => void;
}

const LearningPlanView: React.FC<LearningPlanViewProps> = ({
  subject,
  statedGrade,
  score,
  totalQuestions,
  gradeScores,
  onComplete,
  onBack,
}) => {
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState<{ recommendedGrade: Grade; message: string; topics: string[] } | null>(null);
  const config = SUBJECT_CONFIG[subject];

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const result = await generateLearningPlan(subject, statedGrade, score, totalQuestions, gradeScores);
      setPlan(result);
      setLoading(false);
    };
    load();
  }, [subject, statedGrade, score, totalQuestions]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <div className="w-16 h-16 border-8 border-green-400 border-t-transparent rounded-full animate-spin" />
        <div className="text-2xl font-bold text-gray-600 animate-pulse">
          Sparky is building your learning plan...
        </div>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="p-8 text-center">
        <p className="text-xl font-bold text-gray-600 mb-4">Failed to generate learning plan. Please try again!</p>
        <button onClick={onBack} className="text-blue-500 font-bold hover:underline">Go Back</button>
      </div>
    );
  }

  const isAboveGrade = plan.recommendedGrade > statedGrade;

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8 space-y-8">
      {/* Score Card */}
      <div className="bg-white rounded-[3rem] p-8 shadow-xl border-b-8 border-gray-100 text-center space-y-4">
        <div className="text-6xl mb-2">📊</div>
        <h2 className="text-3xl font-black text-gray-800">Assessment Complete!</h2>
        <div className="flex justify-center gap-2 items-baseline">
          <span className="text-5xl font-black text-blue-600">{score}</span>
          <span className="text-2xl font-bold text-gray-400">/ {totalQuestions}</span>
        </div>
        <p className="text-lg text-gray-500 font-medium">questions answered correctly</p>
      </div>

      {/* Learning Plan */}
      <div className="bg-white rounded-[3rem] p-8 shadow-xl border-b-8 border-gray-100 space-y-6">
        <div className="flex items-center gap-3">
          <div className="bg-purple-500 p-2 rounded-xl text-white">
            <BookOpen />
          </div>
          <h3 className="text-2xl font-black text-gray-800">Your Learning Plan</h3>
        </div>

        {/* Recommended Grade */}
        <div className={`p-6 rounded-2xl ${isAboveGrade ? 'bg-green-50 border-2 border-green-200' : 'bg-blue-50 border-2 border-blue-200'}`}>
          <div className="flex items-center gap-2 mb-2">
            {isAboveGrade && <TrendingUp className="text-green-600" />}
            <span className="text-lg font-black text-gray-700">
              Recommended Level: <span className={isAboveGrade ? 'text-green-600' : 'text-blue-600'}>Grade {plan.recommendedGrade}</span>
            </span>
          </div>
          {isAboveGrade && (
            <p className="text-green-700 font-bold text-sm mt-1">
              You're performing above average! Your learning plan has been set to challenge you!
            </p>
          )}
        </div>

        {/* AI Message */}
        <div className="bg-yellow-50 p-6 rounded-2xl border-2 border-yellow-200 flex items-start gap-3">
          <Sparkles className="text-yellow-500 mt-1 flex-shrink-0" />
          <p className="text-lg text-gray-700 font-medium leading-relaxed">{plan.message}</p>
        </div>

        {/* Topics */}
        <div className="space-y-3">
          <h4 className="text-lg font-black text-gray-600 uppercase tracking-wider">Focus Topics</h4>
          {plan.topics.map((topic, idx) => (
            <div key={idx} className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl border-2 border-gray-100">
              <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-black text-sm">
                {idx + 1}
              </div>
              <span className="text-lg font-bold text-gray-700">{topic}</span>
            </div>
          ))}
        </div>

        {/* Start Button */}
        <div className="flex justify-center pt-4">
          <button
            onClick={() => onComplete(plan.recommendedGrade, plan.message, plan.topics)}
            className="bg-green-500 hover:bg-green-600 text-white text-xl font-black px-12 py-4 rounded-full kids-shadow transition-all flex items-center gap-3"
          >
            Start Learning! <ArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
};

export default LearningPlanView;
