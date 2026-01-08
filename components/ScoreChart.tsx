
import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { HeadlineScores } from '../types';

interface ScoreChartProps {
  scores: HeadlineScores;
}

const ScoreChart: React.FC<ScoreChartProps> = ({ scores }) => {
  const data = [
    { subject: 'Curiosity', A: scores.curiosity_gap.score, fullMark: 10 },
    { subject: 'Clarity', A: scores.clarity.score, fullMark: 10 },
    { subject: 'Emotion', A: scores.emotional_pull.score, fullMark: 10 },
    { subject: 'Specificity', A: scores.specificity.score, fullMark: 10 },
    { subject: 'Audience', A: scores.audience_fit.score, fullMark: 10 },
  ];

  return (
    <div className="w-full h-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="65%" data={data}>
          <PolarGrid stroke="#e2e8f0" />
          <PolarAngleAxis 
            dataKey="subject" 
            tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 600 }} 
          />
          <Radar
            name="Headline Analysis"
            dataKey="A"
            stroke="#6366f1"
            fill="#6366f1"
            fillOpacity={0.3}
            animationDuration={800}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ScoreChart;
