import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  message?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({ message = 'Loading telemetry and telemetry feeds...' }) => {
  return (
    <div id="loading-state-container" className="flex flex-col items-center justify-center p-12 w-full text-center">
      <div className="relative flex items-center justify-center mb-4">
        <div className="w-12 h-12 rounded-full border-2 border-emerald-100 animate-ping absolute" />
        <div className="w-10 h-10 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin flex items-center justify-center bg-white shadow-sm">
          <Loader2 className="w-5 h-5 text-emerald-600 animate-spin" />
        </div>
      </div>
      <p className="text-sm font-medium text-slate-600">{message}</p>
      <span className="text-xs text-slate-400 mt-1">Connecting to FruitSense Sensor Bus</span>
    </div>
  );
};
