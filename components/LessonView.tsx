
import React, { useState, useEffect } from 'react';
import { Subject, Grade, UserProgress, QuizQuestion } from '../types';
import { generateLessonContent } from '../services/geminiService';
import { SUBJECT_CONFIG } from '../constants';
import { ArrowLeft, Sparkles, CheckCircle2, XCircle, Star, Rocket } from 'lucide-react';

interface LessonViewProps {
  subject: Subject;
  grade: Grade;
  topic: string;
  onBack: () => void;
  onComplete: (stars: number, lessonId: string) => void;
}

const LessonView: React.FC<LessonViewProps> = ({ subject, grade, topic, onBack, onComplete }) => {
  const [content, setContent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(-1); // -1 means viewing lesson content
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const config = SUBJECT_CONFIG[subject];

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await generateLessonContent(subject, grade, topic);
      setContent(data);
      setLoading(false);
    };
    load();
  }, [subject, grade, topic]);

  const handleAnswer = (option: string) => {
    if (selectedOption) return;
    setSelectedOption(option);
    const isCorrect = option === content.quiz[currentQuizIndex].correctAnswer;
    if (isCorrect) setQuizScore(prev => prev + 1);
    
    setTimeout(() => {
      if (currentQuizIndex < content.quiz.length - 1) {
        setCurrentQuizIndex(prev => prev + 1);
        setSelectedOption(null);
      } else {
        setShowResult(true);
      }
    }, 2000);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <div className="w-16 h-16 border-8 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
        <div className="text-2xl font-bold text-gray-600 animate-pulse">Sparky is building your lesson...</div>
      </div>
    );
  }

  if (!content) return <div className="p-8 text-center">Failed to load lesson. Please try again!</div>;

  if (showResult) {
    const earnedStars = Math.max(1, quizScore);
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-3xl p-10 text-center shadow-xl border-4 border-green-400">
        <TrophyAnimation />
        <h2 className="text-4xl font-black text-gray-800 mb-4">Lesson Complete!</h2>
        <div className="flex justify-center gap-2 mb-6">
          {[...Array(earnedStars)].map((_, i) => <Star key={i} className="w-12 h-12 text-yellow-400 fill-current animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />)}
        </div>
        <p className="text-2xl font-medium text-gray-600 mb-8">
          You got <span className="text-green-500 font-bold">{quizScore}</span> out of {content.quiz.length} right!
        </p>
        <button
          onClick={() => onComplete(earnedStars, `${subject}_${topic}`)}
          className="bg-green-500 text-white text-xl font-black px-12 py-4 rounded-full kids-shadow transition-all"
        >
          Collect Your Stars!
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8">
      <button onClick={onBack} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 font-bold mb-8 group">
        <ArrowLeft className="group-hover:-translate-x-1 transition-transform" /> Back to Map
      </button>

      {currentQuizIndex === -1 ? (
        /* LESSON TEXT MODE */
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className={`${config.color} p-10 rounded-[3rem] text-white shadow-xl relative overflow-hidden`}>
            <div className="absolute top-0 right-0 p-4 opacity-10">
              {config.icon}
            </div>
            <h1 className="text-4xl md:text-5xl font-black mb-6">{topic}</h1>
            <div className="text-xl md:text-2xl leading-relaxed font-medium bg-white/10 p-6 rounded-2xl backdrop-blur-sm">
              {content.lessonText}
            </div>
          </div>

          <div className="bg-yellow-100 p-8 rounded-[2rem] border-b-8 border-yellow-200 flex items-start gap-4">
            <div className="bg-yellow-400 p-2 rounded-xl text-white">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-lg font-black text-yellow-700 uppercase tracking-wider">Sparky's Fun Fact!</h4>
              <p className="text-xl text-yellow-800 leading-relaxed italic">{content.funFact}</p>
            </div>
          </div>

          <div className="flex justify-center pt-6">
            <button
              onClick={() => setCurrentQuizIndex(0)}
              className="bg-blue-500 hover:bg-blue-600 text-white text-2xl font-black px-12 py-5 rounded-full kids-shadow transition-all flex items-center gap-3"
            >
              Start Quiz Challenge! <Rocket className="w-6 h-6" />
            </button>
          </div>
        </div>
      ) : (
        /* QUIZ MODE */
        <div className="animate-in zoom-in-95 duration-300">
          <div className="bg-white rounded-[3rem] p-8 md:p-12 shadow-2xl border-b-8 border-gray-100">
            <div className="flex justify-between items-center mb-10">
              <span className="text-blue-500 font-black text-xl">Question {currentQuizIndex + 1} of {content.quiz.length}</span>
              <div className="flex gap-1">
                {content.quiz.map((_: any, i: number) => (
                  <div key={i} className={`h-3 w-8 rounded-full ${i < currentQuizIndex ? 'bg-green-400' : i === currentQuizIndex ? 'bg-blue-400 animate-pulse' : 'bg-gray-200'}`} />
                ))}
              </div>
            </div>

            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-10 text-center leading-tight">
              {content.quiz[currentQuizIndex].question}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {content.quiz[currentQuizIndex].options.map((option: string, idx: number) => {
                const isSelected = selectedOption === option;
                const isCorrect = option === content.quiz[currentQuizIndex].correctAnswer;
                let btnClass = "bg-gray-50 border-4 border-gray-100 hover:border-blue-400 hover:bg-blue-50";
                
                if (isSelected) {
                  btnClass = isCorrect ? "bg-green-100 border-green-500 text-green-700" : "bg-red-100 border-red-500 text-red-700";
                }

                return (
                  <button
                    key={idx}
                    disabled={!!selectedOption}
                    onClick={() => handleAnswer(option)}
                    className={`${btnClass} p-6 rounded-3xl text-xl font-bold transition-all flex items-center justify-between group`}
                  >
                    <span>{option}</span>
                    {isSelected && (isCorrect ? <CheckCircle2 className="text-green-500" /> : <XCircle className="text-red-500" />)}
                  </button>
                );
              })}
            </div>

            {selectedOption && (
              <div className="mt-8 p-6 bg-blue-50 rounded-2xl border-l-4 border-blue-400 animate-in fade-in slide-in-from-left-4">
                <p className="text-blue-800 font-medium">
                  {selectedOption === content.quiz[currentQuizIndex].correctAnswer ? "Great job! " : "Not quite! "}
                  {content.quiz[currentQuizIndex].explanation}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const TrophyAnimation = () => (
  <div className="relative inline-block mb-6">
    <div className="text-7xl">🏆</div>
    <div className="absolute -top-4 -left-4 animate-ping text-yellow-400 text-2xl">⭐</div>
    <div className="absolute -bottom-4 -right-4 animate-ping text-yellow-400 text-2xl" style={{ animationDelay: '0.5s' }}>⭐</div>
  </div>
);

export default LessonView;
