
import React from 'react';
import Modal from './Modal';
import { Subject, Grade } from '../types';
import { SUBJECT_CONFIG } from '../constants';

interface MasteryModalProps {
  isOpen: boolean;
  onClose: () => void;
  subject: Subject;
  masteredGrade: Grade;
  nextGrade: Grade | null;
  onAccept: () => void;
}

const MasteryModal: React.FC<MasteryModalProps> = ({
  isOpen,
  onClose,
  subject,
  masteredGrade,
  nextGrade,
  onAccept,
}) => {
  const config = SUBJECT_CONFIG[subject];

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="text-center space-y-6">
        <div className="text-7xl animate-bounce">🏆</div>
        <h2 className="text-3xl font-black text-gray-800">
          Amazing Job!
        </h2>
        <p className="text-xl text-gray-600 font-medium">
          You mastered ALL of <span className="font-black text-blue-600">Grade {masteredGrade}</span>{' '}
          <span className="font-black" style={{ color: config.color.replace('bg-', '').includes('blue') ? '#60A5FA' : config.color.replace('bg-', '').includes('green') ? '#4ADE80' : config.color.replace('bg-', '').includes('orange') ? '#FB923C' : '#F472B6' }}>
            {config.name}
          </span>!
        </p>

        <div className="flex justify-center gap-2 mb-4">
          {[...Array(3)].map((_, i) => (
            <span key={i} className="text-4xl animate-bounce" style={{ animationDelay: `${i * 0.15}s` }}>⭐</span>
          ))}
        </div>

        {nextGrade ? (
          <>
            <p className="text-lg text-gray-500 font-medium">
              Would you like to unlock <span className="font-bold text-purple-600">Grade {nextGrade}</span> challenges?
            </p>
            <div className="flex gap-4 justify-center pt-2">
              <button
                onClick={onClose}
                className="px-8 py-3 border-4 border-gray-200 text-gray-500 rounded-2xl font-bold hover:border-gray-300 transition-all"
              >
                Maybe Later
              </button>
              <button
                onClick={onAccept}
                className="px-8 py-3 bg-green-500 text-white rounded-2xl font-black kids-shadow hover:bg-green-600 transition-all"
              >
                Yes, Challenge Me!
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="text-lg text-gray-500 font-medium">
              You've reached the highest grade! You're a true champion!
            </p>
            <button
              onClick={onClose}
              className="px-8 py-3 bg-blue-500 text-white rounded-2xl font-black kids-shadow hover:bg-blue-600 transition-all"
            >
              Awesome!
            </button>
          </>
        )}
      </div>
    </Modal>
  );
};

export default MasteryModal;
