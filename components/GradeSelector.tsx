
import React from 'react';
import { Grade } from '../types';

interface GradeSelectorProps {
  onSelect: (grade: Grade) => void;
  selectedGrade?: Grade;
}

const GradeSelector: React.FC<GradeSelectorProps> = ({ onSelect, selectedGrade }) => {
  const grades: Grade[] = [1, 2, 3, 4, 5];
  const colors = [
    'bg-red-400',
    'bg-orange-400',
    'bg-yellow-400',
    'bg-green-400',
    'bg-blue-400',
  ];

  return (
    <div className="flex flex-col items-center gap-6 p-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-4">Pick Your Grade!</h2>
      <div className="flex flex-wrap justify-center gap-6">
        {grades.map((g, idx) => (
          <button
            key={g}
            onClick={() => onSelect(g)}
            className={`${colors[idx]} ${
              selectedGrade === g ? 'ring-8 ring-white scale-110 shadow-xl' : 'opacity-90 hover:opacity-100 hover:scale-105'
            } w-24 h-24 md:w-32 md:h-32 rounded-3xl flex items-center justify-center text-4xl md:text-5xl font-black text-white kids-shadow transition-all duration-200`}
          >
            {g}
          </button>
        ))}
      </div>
    </div>
  );
};

export default GradeSelector;
