
import React, { useState, useEffect, useCallback } from 'react';
import { UserProgress, Grade, Subject, LearningPlan, AssessmentResult } from './types';
import { APP_STORAGE_KEY, SUBJECT_CONFIG, BADGES } from './constants';
import { getUnlockedTopics, getAssessmentTopics, TOPICS_BY_GRADE, TopicEntry } from './data/topics';
import { useAuth } from './hooks/useAuth';
import { loadProgress, saveProgress, migrateLocalToFirestore, loadProgressLocal, saveProgressLocal } from './services/progressService';
import GradeSelector from './components/GradeSelector';
import Dashboard from './components/Dashboard';
import LessonView from './components/LessonView';
import SparkyChat from './components/SparkyChat';
import LoginPage from './components/LoginPage';
import HomePage from './components/HomePage';
import Modal from './components/Modal';
import MasteryModal from './components/MasteryModal';
import AssessmentQuiz from './components/AssessmentQuiz';
import LearningPlanView from './components/LearningPlanView';
import { Home, Trophy, LogOut, Sparkles, Heart, ClipboardCheck, Lock } from 'lucide-react';

const DONATE_URL = 'https://buy.stripe.com/fZubJ3eAt2cl1728EV3gk00';

type ViewState = 'home' | 'login' | 'setup' | 'map' | 'lesson' | 'dashboard' | 'assessment' | 'learningPlan';

const App: React.FC = () => {
  const { user, loading: authLoading, error: authError, clearError, signInWithGoogle, signInWithEmail, signUpWithEmail, logout: authLogout } = useAuth();

  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>('home');
  const [activeLesson, setActiveLesson] = useState<{ subject: Subject; topic: string; grade: Grade } | null>(null);
  const [userName, setUserName] = useState('');
  const [isGuest, setIsGuest] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);

  // Logout modal state
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [logoutPhase, setLogoutPhase] = useState<'confirm' | 'saving'>('confirm');

  // Mastery modal state
  const [masteryModal, setMasteryModal] = useState<{
    isOpen: boolean;
    subject: Subject;
    masteredGrade: Grade;
    nextGrade: Grade | null;
  }>({ isOpen: false, subject: 'math', masteredGrade: 1, nextGrade: null });

  // Assessment state
  const [assessmentSubject, setAssessmentSubject] = useState<Subject | null>(null);
  const [assessmentResults, setAssessmentResults] = useState<{
    score: number;
    totalQuestions: number;
    gradeScores: Record<number, { correct: number; total: number }>;
  } | null>(null);

  // Persist progress helper
  const persistProgress = useCallback(async (newProgress: UserProgress) => {
    setProgress(newProgress);
    if (user && !isGuest) {
      await saveProgress(user.uid, newProgress);
    } else {
      saveProgressLocal(newProgress);
    }
  }, [user, isGuest]);

  // Load progress when auth state changes
  useEffect(() => {
    if (authLoading) return;

    const load = async () => {
      if (user && !isGuest) {
        setDataLoading(true);
        const migrated = await migrateLocalToFirestore(user.uid);
        if (migrated) {
          setProgress(migrated);
          setCurrentView('map');
        } else {
          const loaded = await loadProgress(user.uid);
          if (loaded) {
            setProgress(loaded);
            setCurrentView('map');
          } else {
            setCurrentView('setup');
          }
        }
        setDataLoading(false);
      } else if (isGuest) {
        const local = loadProgressLocal();
        if (local) {
          setProgress(local);
          setCurrentView('map');
        } else {
          setCurrentView('setup');
        }
      } else {
        setCurrentView('home');
      }
    };

    load();
  }, [user, authLoading, isGuest]);

  const [nameError, setNameError] = useState(false);

  const handleStart = async (grade: Grade) => {
    if (!userName.trim()) {
      setNameError(true);
      return;
    }
    setNameError(false);
    const newProgress: UserProgress = {
      grade,
      name: userName.trim(),
      stars: 0,
      completedLessons: [],
      badges: [],
      unlockedGrades: {},
      masteredGrades: {},
    };
    await persistProgress(newProgress);
    setCurrentView('map');
  };

  const handleCompleteLesson = async (stars: number, lessonId: string) => {
    if (!progress) return;

    let updatedBadges = [...progress.badges];
    const updatedLessons = [...progress.completedLessons];
    if (!updatedLessons.includes(lessonId)) {
      updatedLessons.push(lessonId);
    }

    // Badge Logic
    if (updatedLessons.length === 1 && !updatedBadges.includes('first_step')) {
      updatedBadges.push('first_step');
    }
    const mathCount = updatedLessons.filter(l => l.startsWith('math')).length;
    if (mathCount >= 5 && !updatedBadges.includes('math_wiz')) {
      updatedBadges.push('math_wiz');
    }
    const newStars = progress.stars + stars;
    if (newStars >= 10 && !updatedBadges.includes('ten_stars')) {
      updatedBadges.push('ten_stars');
    }

    const newProgress: UserProgress = {
      ...progress,
      stars: newStars,
      completedLessons: updatedLessons,
      badges: updatedBadges,
    };

    await persistProgress(newProgress);
    setCurrentView('map');
    setActiveLesson(null);

    // Mastery detection: check if all topics for the completed lesson's subject + grade are done
    if (activeLesson) {
      const { subject, grade: lessonGrade } = activeLesson;
      const topicsForGrade = TOPICS_BY_GRADE[lessonGrade][subject];
      const allDone = topicsForGrade.every(t => updatedLessons.includes(`${subject}_${t}`));

      if (allDone) {
        const nextGrade = lessonGrade < 5 ? ((lessonGrade + 1) as Grade) : null;
        const alreadyMastered = newProgress.masteredGrades?.[subject]?.includes(lessonGrade);
        if (!alreadyMastered) {
          setMasteryModal({
            isOpen: true,
            subject,
            masteredGrade: lessonGrade,
            nextGrade,
          });
        }
      }
    }
  };

  const handleMasteryAccept = async () => {
    if (!progress) return;

    const { subject, masteredGrade, nextGrade } = masteryModal;
    const updatedMastered = { ...progress.masteredGrades };
    const updatedUnlocked = { ...progress.unlockedGrades };

    // Add to mastered
    if (!updatedMastered[subject]) updatedMastered[subject] = [];
    if (!updatedMastered[subject]!.includes(masteredGrade)) {
      updatedMastered[subject]!.push(masteredGrade);
    }

    // Unlock next grade
    if (nextGrade) {
      if (!updatedUnlocked[subject]) updatedUnlocked[subject] = [];
      if (!updatedUnlocked[subject]!.includes(nextGrade)) {
        updatedUnlocked[subject]!.push(nextGrade);
      }
    }

    const newProgress: UserProgress = {
      ...progress,
      masteredGrades: updatedMastered,
      unlockedGrades: updatedUnlocked,
    };

    await persistProgress(newProgress);
    setMasteryModal(prev => ({ ...prev, isOpen: false }));
  };

  // Assessment completion handler
  const handleAssessmentComplete = (
    score: number,
    totalQuestions: number,
    gradeScores: Record<number, { correct: number; total: number }>
  ) => {
    setAssessmentResults({ score, totalQuestions, gradeScores });
    setCurrentView('learningPlan');
  };

  // Learning plan completion handler
  const handleLearningPlanComplete = async (recommendedGrade: Grade, message: string, topics: string[]) => {
    if (!progress || !assessmentSubject) return;

    const plan: LearningPlan = {
      subject: assessmentSubject,
      recommendedGrade,
      message,
      topics,
      createdAt: Date.now(),
    };

    const result: AssessmentResult = {
      subject: assessmentSubject,
      statedGrade: progress.grade,
      recommendedGrade,
      score: assessmentResults!.score,
      totalQuestions: assessmentResults!.totalQuestions,
      gradeScores: assessmentResults!.gradeScores,
      completedAt: Date.now(),
    };

    const updatedPlans = { ...progress.learningPlans, [assessmentSubject]: plan };
    const updatedAssessments = { ...progress.assessments, [assessmentSubject]: result };

    // Auto-unlock higher grades if recommended
    const updatedUnlocked = { ...progress.unlockedGrades };
    if (recommendedGrade > progress.grade) {
      if (!updatedUnlocked[assessmentSubject]) updatedUnlocked[assessmentSubject] = [];
      for (let g = progress.grade + 1; g <= recommendedGrade; g++) {
        const grade = g as Grade;
        if (!updatedUnlocked[assessmentSubject]!.includes(grade)) {
          updatedUnlocked[assessmentSubject]!.push(grade);
        }
      }
    }

    const newProgress: UserProgress = {
      ...progress,
      learningPlans: updatedPlans,
      assessments: updatedAssessments,
      unlockedGrades: updatedUnlocked,
    };

    await persistProgress(newProgress);
    setCurrentView('map');
    setAssessmentSubject(null);
    setAssessmentResults(null);
  };

  // Logout flow
  const handleLogoutClick = () => {
    setShowLogoutModal(true);
    setLogoutPhase('confirm');
  };

  const handleLogoutConfirm = async () => {
    setLogoutPhase('saving');
    await new Promise(resolve => setTimeout(resolve, 1500));

    if (isGuest) {
      localStorage.removeItem(APP_STORAGE_KEY);
    }
    setProgress(null);
    setIsGuest(false);
    setShowLogoutModal(false);
    setLogoutPhase('confirm');

    if (!isGuest) {
      await authLogout();
    }
    setCurrentView('home');
  };

  const handleGuestContinue = () => {
    setIsGuest(true);
  };

  // Loading state
  if (authLoading || dataLoading) {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-8 border-yellow-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-2xl font-bold text-gray-500 animate-pulse">Loading Sparky's World...</p>
        </div>
      </div>
    );
  }

  // Home page (landing)
  if (currentView === 'home' && !user && !isGuest) {
    return <HomePage onGetStarted={() => setCurrentView('login')} />;
  }

  // Login view
  if (currentView === 'login' && !user && !isGuest) {
    return (
      <LoginPage
        onGoogleSignIn={signInWithGoogle}
        onEmailSignIn={signInWithEmail}
        onEmailSignUp={signUpWithEmail}
        onGuestContinue={handleGuestContinue}
        error={authError}
        clearError={clearError}
      />
    );
  }

  // Setup view
  if (currentView === 'setup' || !progress) {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center p-6">
        <div className="max-w-xl w-full bg-white rounded-[3rem] shadow-2xl p-10 text-center border-b-8 border-gray-100">
          <div className="w-24 h-24 bg-yellow-400 rounded-3xl mx-auto mb-6 flex items-center justify-center text-5xl shadow-lg kids-shadow">
            🚀
          </div>
          <h1 className="text-4xl font-black text-blue-600 mb-2">Sparky's World</h1>
          <p className="text-xl text-gray-500 mb-8 font-medium italic">Your Awesome Learning Adventure Awaits!</p>

          <div className="mb-8">
            <label className="block text-left text-sm font-black text-gray-400 uppercase tracking-widest mb-2 ml-2">What's your name?</label>
            <input
              type="text"
              value={userName}
              onChange={(e) => { setUserName(e.target.value); setNameError(false); }}
              placeholder="Type your name here..."
              className={`w-full px-6 py-4 bg-gray-50 border-4 rounded-2xl text-xl text-blue-600 font-bold focus:outline-none focus:border-yellow-400 transition-colors ${nameError ? 'border-red-400 bg-red-50' : 'border-gray-100'}`}
            />
            {nameError && (
              <p className="text-left text-sm font-bold text-red-500 mt-2 ml-2">Please enter the student's name first!</p>
            )}
          </div>

          <GradeSelector onSelect={handleStart} />

          <div className="mt-8 pt-6 border-t-2 border-gray-100">
            <a href={DONATE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-6 py-3 bg-pink-50 text-pink-500 rounded-2xl font-bold hover:bg-pink-100 transition-colors border-2 border-pink-200">
              <Heart size={18} /> Support Sparky — Keep Learning Free!
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Get topics for the map — assessment-adjusted per subject
  const getSubjectTopics = (subject: Subject): TopicEntry[] => {
    const assessment = progress.assessments?.[subject];
    if (assessment) {
      // Use assessment-adjusted topics (recommended grade + weak grades for repetitive learning)
      return getAssessmentTopics(subject, assessment.recommendedGrade, assessment.gradeScores);
    }
    // Fallback to base grade topics (but these will be locked)
    return TOPICS_BY_GRADE[progress.grade][subject].map(name => ({ name, grade: progress.grade, subject }));
  };

  const isSubjectAssessed = (subject: Subject) => !!progress.assessments?.[subject];

  const hasMultipleGrades = (subject: Subject) => {
    const topics = getSubjectTopics(subject);
    const grades = new Set(topics.map(t => t.grade));
    return grades.size > 1;
  };

  // Assessment view
  if (currentView === 'assessment' && assessmentSubject) {
    return (
      <div className="min-h-screen pb-24">
        <nav className="bg-white border-b-4 border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <div className="bg-blue-500 p-2 rounded-xl text-white shadow-md"><Sparkles /></div>
            <span className="text-2xl font-black text-blue-600 hidden md:block">Sparky Academy</span>
          </div>
        </nav>
        <main className="container mx-auto p-6">
          <AssessmentQuiz
            subject={assessmentSubject}
            grade={progress.grade}
            onBack={() => { setCurrentView('map'); setAssessmentSubject(null); }}
            onComplete={handleAssessmentComplete}
          />
        </main>
      </div>
    );
  }

  // Learning plan view
  if (currentView === 'learningPlan' && assessmentSubject && assessmentResults) {
    return (
      <div className="min-h-screen pb-24">
        <nav className="bg-white border-b-4 border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <div className="bg-blue-500 p-2 rounded-xl text-white shadow-md"><Sparkles /></div>
            <span className="text-2xl font-black text-blue-600 hidden md:block">Sparky Academy</span>
          </div>
        </nav>
        <main className="container mx-auto p-6">
          <LearningPlanView
            subject={assessmentSubject}
            statedGrade={progress.grade}
            score={assessmentResults.score}
            totalQuestions={assessmentResults.totalQuestions}
            gradeScores={assessmentResults.gradeScores}
            onComplete={handleLearningPlanComplete}
            onBack={() => { setCurrentView('map'); setAssessmentSubject(null); setAssessmentResults(null); }}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24">
      {/* Navigation */}
      <nav className="bg-white border-b-4 border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="bg-blue-500 p-2 rounded-xl text-white shadow-md">
            <Sparkles />
          </div>
          <span className="text-2xl font-black text-blue-600 hidden md:block">Sparky Academy</span>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-2 bg-yellow-50 px-4 py-2 rounded-full border-2 border-yellow-200">
            <div className="text-yellow-500 text-xl font-black">⭐ {progress.stars}</div>
          </div>
          <button onClick={() => setCurrentView('map')} className={`p-2 rounded-xl transition-colors ${currentView === 'map' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-blue-500'}`}><Home /></button>
          <button onClick={() => setCurrentView('dashboard')} className={`p-2 rounded-xl transition-colors ${currentView === 'dashboard' ? 'bg-purple-100 text-purple-600' : 'text-gray-400 hover:text-purple-500'}`}><Trophy /></button>
          <a href={DONATE_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 px-4 py-2 bg-pink-500 text-white rounded-full font-bold text-sm hover:bg-pink-600 transition-colors shadow-md"><Heart size={16} /> Support Sparky</a>
          <button onClick={handleLogoutClick} className="p-2 text-gray-400 hover:text-red-500"><LogOut /></button>
        </div>
      </nav>

      <main className="container mx-auto p-6 animate-in fade-in duration-500">
        {currentView === 'dashboard' ? (
          <Dashboard progress={progress} />
        ) : currentView === 'lesson' && activeLesson ? (
          <LessonView
            subject={activeLesson.subject}
            topic={activeLesson.topic}
            grade={activeLesson.grade}
            onBack={() => { setCurrentView('map'); setActiveLesson(null); }}
            onComplete={handleCompleteLesson}
          />
        ) : (
          <div className="max-w-6xl mx-auto space-y-12">
            <header className="text-center space-y-4">
              <h2 className="text-4xl md:text-5xl font-black text-gray-800">Hi {progress.name}, choose a Quest!</h2>
              <p className="text-xl text-gray-500 font-medium">Click on a topic to start your adventure!</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {(Object.keys(SUBJECT_CONFIG) as Subject[]).map((subject) => {
                const assessed = isSubjectAssessed(subject);
                const subjectTopics = getSubjectTopics(subject);
                const showGradeBadge = hasMultipleGrades(subject);

                return (
                  <div key={subject} className="space-y-6">
                    <div className={`${SUBJECT_CONFIG[subject].color} p-6 rounded-[2.5rem] shadow-lg flex items-center gap-4 text-white kids-shadow transition-transform hover:scale-105 cursor-default`}>
                      {SUBJECT_CONFIG[subject].icon}
                      <h3 className="text-2xl font-black">{SUBJECT_CONFIG[subject].name}</h3>
                    </div>

                    {/* Take Assessment Button */}
                    <button
                      onClick={() => {
                        setAssessmentSubject(subject);
                        setCurrentView('assessment');
                      }}
                      className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl font-bold transition-all text-sm ${
                        assessed
                          ? 'bg-purple-50 border-2 border-purple-200 text-purple-600 hover:bg-purple-100 hover:border-purple-300'
                          : 'bg-purple-500 text-white border-2 border-purple-600 hover:bg-purple-600 kids-shadow animate-pulse'
                      }`}
                    >
                      <ClipboardCheck size={16} />
                      {assessed ? 'Retake Assessment' : 'Take Assessment to Unlock!'}
                    </button>

                    {/* Locked state: show greyed-out topics */}
                    {!assessed && (
                      <div className="space-y-4 px-2 relative">
                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/60 backdrop-blur-[2px] rounded-2xl">
                          <Lock className="text-gray-400 mb-2" size={32} />
                          <p className="text-sm font-bold text-gray-400 text-center px-4">Complete the assessment to unlock lessons</p>
                        </div>
                        {subjectTopics.map((topicEntry: TopicEntry, idx: number) => (
                          <div
                            key={idx}
                            className="w-full bg-gray-100 border-4 border-gray-200 p-5 rounded-[1.8rem] text-left opacity-50 grayscale"
                          >
                            <div className="font-bold text-gray-500 text-lg">{topicEntry.name}</div>
                            <div className="text-xs font-black uppercase tracking-wider text-gray-400 mt-1">Locked</div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Unlocked state: assessment-adjusted topics */}
                    {assessed && (
                      <div className="space-y-4 px-2">
                        {subjectTopics.map((topicEntry: TopicEntry, idx: number) => {
                          const lessonId = `${subject}_${topicEntry.name}`;
                          const isDone = progress.completedLessons.includes(lessonId);
                          const assessment = progress.assessments![subject]!;
                          const isWeakGrade = assessment.gradeScores[topicEntry.grade] &&
                            assessment.gradeScores[topicEntry.grade].total > 0 &&
                            (assessment.gradeScores[topicEntry.grade].correct / assessment.gradeScores[topicEntry.grade].total) < 0.5;

                          return (
                            <button
                              key={idx}
                              onClick={() => {
                                setActiveLesson({ subject, topic: topicEntry.name, grade: topicEntry.grade });
                                setCurrentView('lesson');
                              }}
                              className={`w-full group bg-white border-4 p-5 rounded-[1.8rem] text-left transition-all hover:border-blue-400 hover:shadow-xl relative overflow-hidden ${
                                isDone ? 'border-gray-100 opacity-80' : isWeakGrade ? 'border-orange-200 bg-orange-50' : 'border-gray-100'
                              }`}
                            >
                              {isDone && (
                                <div className="absolute top-2 right-2 text-yellow-400 text-xl animate-bounce">⭐</div>
                              )}
                              {isWeakGrade && !isDone && (
                                <div className="absolute top-2 right-2 bg-orange-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                                  Practice
                                </div>
                              )}
                              {showGradeBadge && (
                                <div className="absolute top-2 left-2 bg-blue-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                                  G{topicEntry.grade}
                                </div>
                              )}
                              <div className={`font-bold text-gray-800 text-lg group-hover:text-blue-500 transition-colors ${showGradeBadge || (isWeakGrade && !isDone) ? 'mt-4' : ''}`}>
                                {topicEntry.name}
                              </div>
                              <div className="text-xs font-black uppercase tracking-wider text-gray-400 mt-1">
                                {isDone ? 'Completed!' : isWeakGrade ? 'Needs practice' : 'Ready to start'}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      <SparkyChat grade={progress.grade} />

      {/* Mobile Stats Bar */}
      <div className="md:hidden fixed bottom-4 left-4 right-4 bg-white/90 backdrop-blur-md rounded-2xl p-4 shadow-xl border-2 border-gray-100 flex justify-around items-center z-40">
        <div className="text-center">
          <div className="text-xl font-black text-yellow-500">⭐ {progress.stars}</div>
          <div className="text-[10px] uppercase font-bold text-gray-400">Stars</div>
        </div>
        <div className="h-8 w-px bg-gray-200" />
        <div className="text-center">
          <div className="text-xl font-black text-blue-500">{progress.completedLessons.length}</div>
          <div className="text-[10px] uppercase font-bold text-gray-400">Lessons</div>
        </div>
        <div className="h-8 w-px bg-gray-200" />
        <div className="text-center">
          <div className="text-xl font-black text-purple-500">{progress.badges.length}</div>
          <div className="text-[10px] uppercase font-bold text-gray-400">Badges</div>
        </div>
      </div>

      {/* Logout Modal */}
      <Modal isOpen={showLogoutModal} onClose={() => setShowLogoutModal(false)}>
        {logoutPhase === 'confirm' ? (
          <div className="text-center space-y-6">
            <div className="text-6xl">👋</div>
            <h2 className="text-2xl font-black text-gray-800">Leaving Already?</h2>
            <p className="text-lg text-gray-500 font-medium">Are you sure you want to log out?</p>
            <div className="flex gap-4 justify-center pt-2">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="px-8 py-3 bg-green-500 text-white rounded-2xl font-black kids-shadow hover:bg-green-600 transition-all"
              >
                Stay
              </button>
              <button
                onClick={handleLogoutConfirm}
                className="px-8 py-3 border-4 border-red-200 text-red-500 rounded-2xl font-bold hover:bg-red-50 hover:border-red-300 transition-all"
              >
                Leave
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center space-y-6 py-4">
            <div className="w-12 h-12 border-8 border-yellow-400 border-t-transparent rounded-full animate-spin mx-auto" />
            <h2 className="text-2xl font-black text-gray-800">Saving your progress!</h2>
            <p className="text-lg text-gray-500 font-medium">See you next time, {progress.name}!</p>
          </div>
        )}
      </Modal>

      {/* Mastery Modal */}
      <MasteryModal
        isOpen={masteryModal.isOpen}
        onClose={() => setMasteryModal(prev => ({ ...prev, isOpen: false }))}
        subject={masteryModal.subject}
        masteredGrade={masteryModal.masteredGrade}
        nextGrade={masteryModal.nextGrade}
        onAccept={handleMasteryAccept}
      />
    </div>
  );
};

export default App;
