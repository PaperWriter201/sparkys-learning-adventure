
import React from 'react';
import { UserProgress } from '../types';
import { Star, Trophy, Target, BookOpen } from 'lucide-react';
import { BADGES } from '../constants';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DashboardProps {
  progress: UserProgress;
}

const Dashboard: React.FC<DashboardProps> = ({ progress }) => {
  const chartData = [
    { name: 'Lessons', value: progress.completedLessons.length, color: '#60A5FA' },
    { name: 'Stars', value: progress.stars, color: '#FACC15' },
    { name: 'Badges', value: progress.badges.length, color: '#F472B6' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8 p-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-3xl p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 border-2 border-gray-100">
        <div className="flex items-center gap-6">
          <div className="w-24 h-24 bg-gradient-to-br from-yellow-300 to-orange-400 rounded-full flex items-center justify-center text-4xl shadow-inner border-4 border-white">
            🧒
          </div>
          <div>
            <h1 className="text-4xl font-black text-gray-800">Super {progress.name}!</h1>
            <p className="text-xl text-gray-500">Grade {progress.grade} Learning Champion</p>
          </div>
        </div>
        
        <div className="flex gap-4">
          <div className="bg-yellow-100 p-4 rounded-2xl text-center min-w-[100px] border-b-4 border-yellow-200">
            <Star className="w-8 h-8 text-yellow-500 mx-auto mb-1" />
            <div className="text-2xl font-black text-yellow-600">{progress.stars}</div>
            <div className="text-xs font-bold text-yellow-500 uppercase">Stars</div>
          </div>
          <div className="bg-blue-100 p-4 rounded-2xl text-center min-w-[100px] border-b-4 border-blue-200">
            <BookOpen className="w-8 h-8 text-blue-500 mx-auto mb-1" />
            <div className="text-2xl font-black text-blue-600">{progress.completedLessons.length}</div>
            <div className="text-xs font-bold text-blue-500 uppercase">Lessons</div>
          </div>
          <div className="bg-purple-100 p-4 rounded-2xl text-center min-w-[100px] border-b-4 border-purple-200">
            <Trophy className="w-8 h-8 text-purple-500 mx-auto mb-1" />
            <div className="text-2xl font-black text-purple-600">{progress.badges.length}</div>
            <div className="text-xs font-bold text-purple-500 uppercase">Badges</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Progress Chart */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border-2 border-gray-100 h-80">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Target className="text-red-400" /> My Progress Stats
          </h3>
          <ResponsiveContainer width="100%" height="85%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '15px' }} />
              <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Badge Gallery */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border-2 border-gray-100">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Trophy className="text-yellow-500" /> Badge Gallery
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {BADGES.map(badge => {
              const isLocked = !progress.badges.includes(badge.id);
              return (
                <div 
                  key={badge.id} 
                  className={`p-3 rounded-2xl text-center transition-all ${isLocked ? 'grayscale opacity-40 bg-gray-50' : badge.color + ' scale-100 hover:scale-105 shadow-md border-b-4 border-black/5'}`}
                >
                  <div className="text-3xl mb-1">{badge.icon}</div>
                  <div className="text-xs font-bold text-gray-800 leading-tight">{badge.name}</div>
                </div>
              );
            })}
          </div>
          <p className="text-center mt-6 text-sm text-gray-400 font-medium">Keep learning to unlock more cool badges!</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
