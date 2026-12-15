import React from 'react';
import { RipenessStage } from '../types';

interface RipenessGaugeProps {
  score: number; // 0 - 100
  stage: RipenessStage;
  size?: 'sm' | 'md' | 'lg';
  showDetails?: boolean;
}

export const RipenessGauge: React.FC<RipenessGaugeProps> = ({
  score,
  stage,
  size = 'md',
  showDetails = true
}) => {
  // Color configuration based on stage
  const getStageColor = (s: RipenessStage) => {
    switch (s) {
      case 'Unripe':
        return { text: 'text-sky-600', bg: 'bg-sky-50', stroke: '#0284c7', badge: 'bg-sky-100 text-sky-800' };
      case 'Early Ripe':
        return { text: 'text-emerald-600', bg: 'bg-emerald-50', stroke: '#10b981', badge: 'bg-emerald-100 text-emerald-800' };
      case 'Optimal':
        return { text: 'text-amber-500', bg: 'bg-amber-50', stroke: '#f59e0b', badge: 'bg-amber-100 text-amber-800' };
      case 'Overripe':
        return { text: 'text-orange-600', bg: 'bg-orange-50', stroke: '#ea580c', badge: 'bg-orange-100 text-orange-800' };
      case 'Spoiled':
        return { text: 'text-rose-600', bg: 'bg-rose-50', stroke: '#e11d48', badge: 'bg-rose-100 text-rose-800' };
      default:
        return { text: 'text-slate-600', bg: 'bg-slate-50', stroke: '#64748b', badge: 'bg-slate-100 text-slate-800' };
    }
  };

  const colors = getStageColor(stage);
  const strokeWidth = size === 'sm' ? 6 : size === 'lg' ? 10 : 8;
  const radius = size === 'sm' ? 24 : size === 'lg' ? 52 : 38;
  const circumference = 2 * Math.PI * radius;
  // Use 240 degree arc gauge
  const arcLength = circumference * 0.75;
  const strokeDashoffset = arcLength - (arcLength * Math.min(100, Math.max(0, score))) / 100;
  const dimension = (radius + strokeWidth) * 2;

  return (
    <div id="ripeness-gauge-widget" className="flex items-center gap-3">
      <div className="relative flex items-center justify-center">
        <svg 
          width={dimension} 
          height={dimension} 
          className="transform -rotate-135"
        >
          {/* Background track */}
          <circle
            cx={dimension / 2}
            cy={dimension / 2}
            r={radius}
            fill="transparent"
            stroke="#e2e8f0"
            strokeWidth={strokeWidth}
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeLinecap="round"
          />
          {/* Active progress */}
          <circle
            cx={dimension / 2}
            cy={dimension / 2}
            r={radius}
            fill="transparent"
            stroke={colors.stroke}
            strokeWidth={strokeWidth}
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />
        </svg>

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className={`font-bold ${size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-2xl' : 'text-base'} text-slate-800`}>
            {score}%
          </span>
          {size === 'lg' && (
            <span className="text-[10px] text-slate-400 font-medium tracking-wide">INDEX</span>
          )}
        </div>
      </div>

      {showDetails && (
        <div className="flex flex-col">
          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${colors.badge} w-fit`}>
            {stage}
          </span>
          <span className="text-xs text-slate-500 mt-1">
            {stage === 'Optimal' ? 'Ready for distribution' : stage === 'Early Ripe' ? 'Maturing in chamber' : stage === 'Overripe' ? 'Expedited sale recommended' : stage === 'Spoiled' ? 'Quarantined decay' : 'Pre-climacteric'}
          </span>
        </div>
      )}
    </div>
  );
};
