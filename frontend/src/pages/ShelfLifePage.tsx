import React, { useState, useEffect } from 'react';
import { 
  Hourglass, 
  TrendingDown, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight, 
  Truck, 
  Clock, 
  Sliders,
  Sparkles,
  ShieldAlert
} from 'lucide-react';
import { api } from '../services/api';
import { LoadingState } from '../components/LoadingState';

export const ShelfLifePage: React.FC = () => {
  const [forecasts, setForecasts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tempOffset, setTempOffset] = useState<number>(0);
  const [ethyleneOffset, setEthyleneOffset] = useState<number>(0);
  const [dispatchedIds, setDispatchedIds] = useState<string[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await api.getShelfLifeForecasts();
        // Sort by days left ascending
        data.sort((a, b) => a.currentDaysLeft - b.currentDaysLeft);
        setForecasts(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleDispatch = (batchId: string) => {
    setDispatchedIds((prev) => [...prev, batchId]);
  };

  if (loading) return <LoadingState message="Calculating Arrhenius kinetic degradation curves..." />;

  return (
    <div id="shelf-life-page" className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 uppercase tracking-wider">
            <Hourglass className="w-4 h-4" />
            <span>Kinetic Quality Modeling</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 mt-1">
            Predictive Shelf-Life & Priority Dispatch Scheduling
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Dynamic expiration prediction using Arrhenius temperature kinetics and climacteric respiration rates
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 font-semibold">
            {forecasts.filter((f) => f.currentDaysLeft <= 3).length} Urgent Dispatch Lots
          </span>
        </div>
      </div>

      {/* Main Grid: Priority Dispatch Queue & What-If Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Priority Queue */}
        <div className="lg:col-span-2 p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                First-Expired, First-Out (FEFO) Dispatch Queue
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Batches prioritized by nearest retail threshold expiration
              </p>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              {forecasts.length} Batches Tracked
            </span>
          </div>

          <div className="space-y-3">
            {forecasts.map((item) => {
              const isDispatched = dispatchedIds.includes(item.batchId);
              // Calculate adjusted days based on simulator
              const degradationMultiplier = 1 + (tempOffset * 0.15) + (ethyleneOffset * 0.4);
              const simulatedDays = Math.max(1, Math.round(item.currentDaysLeft / (degradationMultiplier > 0.2 ? degradationMultiplier : 0.2)));

              const isCritical = simulatedDays <= 2;
              const isWarning = simulatedDays <= 5;

              return (
                <div
                  key={item.batchId}
                  className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isDispatched
                      ? 'bg-slate-50 border-slate-200 opacity-60'
                      : isCritical
                      ? 'bg-rose-50/60 border-rose-200 shadow-2xs'
                      : isWarning
                      ? 'bg-amber-50/40 border-amber-200'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2.5 rounded-xl shrink-0 ${
                      isCritical ? 'bg-rose-100 text-rose-700' :
                      isWarning ? 'bg-amber-100 text-amber-700' :
                      'bg-emerald-100 text-emerald-700'
                    }`}>
                      <Clock className="w-5 h-5" />
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">{item.batchNumber}</span>
                        <span className="text-xs font-semibold text-slate-700">
                          {item.fruitType} ({item.variety})
                        </span>
                        <span className={`text-[10px] px-2 py-0.2 rounded-full font-bold ${
                          isCritical ? 'bg-rose-200 text-rose-800' :
                          isWarning ? 'bg-amber-200 text-amber-800' :
                          'bg-emerald-200 text-emerald-800'
                        }`}>
                          {item.riskLevel} Risk
                        </span>
                      </div>

                      <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500">
                        <span>Location: <strong className="text-slate-700">{item.chamberName}</strong></span>
                        <span>•</span>
                        <span>Action: <strong className="text-slate-800 font-semibold">{item.suggestedAction}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                    <div className="text-right">
                      <div className={`text-xl font-black ${
                        isCritical ? 'text-rose-600' :
                        isWarning ? 'text-amber-600' :
                        'text-emerald-600'
                      }`}>
                        {simulatedDays} Days
                      </div>
                      <span className="text-[10px] text-slate-400 block">Peak Window Remaining</span>
                    </div>

                    <button
                      onClick={() => handleDispatch(item.batchId)}
                      disabled={isDispatched}
                      className={`px-3 py-2 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5 ${
                        isDispatched
                          ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                      }`}
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>{isDispatched ? 'Dispatched' : 'Route to Dock'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 1 Col: What-If Storage Scenario Simulator */}
        <div className="space-y-6">
          <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 uppercase tracking-wider mb-1">
              <Sliders className="w-4 h-4 text-emerald-600" />
              <span>What-If Storage Sensitivity</span>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Simulate temperature disruption or ethylene gas accumulation on inventory decay rate
            </p>

            {/* Temp Slider */}
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700">Temperature Deviation (ΔT)</span>
                <span className="font-mono font-bold text-slate-900">
                  {tempOffset > 0 ? `+${tempOffset}` : tempOffset}°C
                </span>
              </div>
              <input
                type="range"
                min="-2"
                max="6"
                step="1"
                value={tempOffset}
                onChange={(e) => setTempOffset(parseInt(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>-2°C (Sub-chill)</span>
                <span>+6°C (Refrig Failure)</span>
              </div>
            </div>

            {/* Ethylene Slider */}
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-700">Ethylene Gas Spike (ΔC₂H₄)</span>
                <span className="font-mono font-bold text-slate-900">
                  +{ethyleneOffset.toFixed(1)} ppm
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1.5"
                step="0.1"
                value={ethyleneOffset}
                onChange={(e) => setEthyleneOffset(parseFloat(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>0.0 ppm (Pristine)</span>
                <span>+1.5 ppm (High Decay)</span>
              </div>
            </div>

            {/* Result callout */}
            <div className={`p-4 rounded-xl text-xs border ${
              tempOffset > 2 || ethyleneOffset > 0.5
                ? 'bg-rose-50 text-rose-900 border-rose-200'
                : 'bg-emerald-50 text-emerald-900 border-emerald-200'
            }`}>
              <div className="font-bold mb-1 flex items-center gap-1.5">
                {tempOffset > 2 || ethyleneOffset > 0.5 ? (
                  <ShieldAlert className="w-4 h-4 text-rose-600" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                )}
                <span>
                  {tempOffset > 2 || ethyleneOffset > 0.5
                    ? 'Accelerated Respiration Warning'
                    : 'Optimal Preservation Target'}
                </span>
              </div>
              <p className="text-[11px] leading-relaxed">
                {tempOffset > 2 || ethyleneOffset > 0.5
                  ? `Under these conditions, fruit senescence speeds up by ${Math.round(
                      (1 + tempOffset * 0.15 + ethyleneOffset * 0.4 - 1) * 100
                    )}%, compressing distribution windows significantly.`
                  : 'Current setpoints maximize chlorophyll stability and minimize ethylene biosynthesis.'}
              </p>
            </div>
          </div>

          {/* Theoretical Senescence Curve Graphic */}
          <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
              Fruit Senescence Curve Model
            </h4>
            <div className="w-full h-36 border border-slate-100 rounded-xl p-2 bg-slate-50/50 flex flex-col justify-end">
              <svg viewBox="0 0 300 100" className="w-full h-full">
                {/* Axes */}
                <line x1="20" y1="85" x2="290" y2="85" stroke="#cbd5e1" strokeWidth="1" />
                <line x1="20" y1="10" x2="20" y2="85" stroke="#cbd5e1" strokeWidth="1" />

                {/* Controlled CA curve */}
                <path
                  d="M 20 20 Q 140 25, 290 70"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.5"
                />

                {/* Normal Cold curve */}
                <path
                  d="M 20 20 Q 100 35, 230 85"
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth="2"
                />

                {/* Ambient air curve */}
                <path
                  d="M 20 20 Q 60 50, 130 85"
                  fill="none"
                  stroke="#f43f5e"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
              </svg>
            </div>
            <div className="mt-3 flex items-center justify-between text-[10px] text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Controlled CA
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-sky-500" /> Normal Cold
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500" /> Ambient Excursion
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
