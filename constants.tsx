
import React from 'react';
import { BookOpen, Calculator, Beaker, Palette, Star, Rocket, Trophy, Heart } from 'lucide-react';
import { Subject, Badge } from './types';

export const SUBJECT_CONFIG: Record<Subject, { name: string; color: string; icon: React.ReactNode }> = {
  math: { 
    name: 'Math Magic', 
    color: 'bg-blue-400', 
    icon: <Calculator className="w-8 h-8 text-white" /> 
  },
  science: { 
    name: 'Science Lab', 
    color: 'bg-green-400', 
    icon: <Beaker className="w-8 h-8 text-white" /> 
  },
  reading: { 
    name: 'Reading Quest', 
    color: 'bg-orange-400', 
    icon: <BookOpen className="w-8 h-8 text-white" /> 
  },
  art: { 
    name: 'Art Studio', 
    color: 'bg-pink-400', 
    icon: <Palette className="w-8 h-8 text-white" /> 
  },
};

export const BADGES: Badge[] = [
  { id: 'first_step', name: 'Explorer', icon: '🚀', color: 'bg-yellow-100', description: 'Finished your first lesson!' },
  { id: 'math_wiz', name: 'Math Wiz', icon: '🔢', color: 'bg-blue-100', description: 'Mastered 5 Math lessons!' },
  { id: 'science_star', name: 'Scientist', icon: '🔬', color: 'bg-green-100', description: 'Explored the world of science!' },
  { id: 'ten_stars', name: 'Star Collector', icon: '⭐', color: 'bg-purple-100', description: 'Collected 10 shiny stars!' },
];

export const APP_STORAGE_KEY = 'sparky_learning_progress';
