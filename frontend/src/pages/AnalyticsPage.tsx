import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Percent, 
  Download, 
  Calendar, 
  PieChart, 
  Layers, 
  Sparkles,
  ArrowUpRight,
  ShieldCheck
} from 'lucide-react';
import { api } from '../services/api';
import { LoadingState } from '../components/LoadingState';

export const AnalyticsPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [overviewStats, setOverviewStats] = useState<any>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const stats = await api.getOverviewStats();
        setOverviewStats(stats);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleExportReport = () => {
    window.print();
  };

  if (loading) return <LoadingState message="Aggregating post-harvest sensor analytics & loss telemetry..." />;

  return (
    <div id="analytics-page" className="space-y-6">
      {/* Top Banner with Time Filter and Report Export */}
      <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 uppercase tracking-wider">
            <BarChart3 className="w-4 h-4" />
            <span>Facility Intelligence & ROI</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 mt-1">
            Post-Harvest Spoilage & Quality Analytics
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Quantified loss reduction, energy efficiency, and predictive quality distribution
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Time range buttons */}
          <div className="flex items-center p-1 bg-slate-100 rounded-xl text-xs font-semibold">
            {[
              { id: '7d', label: '7D' },
              { id: '30d', label: '30D' },
              { id: '90d', label: '90D' },
              { id: '1y', label: '1Y' }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTimeRange(t.id as any)}
                className={`px-3 py-1 rounded-lg transition-all ${
                  timeRange === t.id
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            onClick={handleExportReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold transition-colors shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Generate Executive Report</span>
          </button>
        </div>
      </div>

      {/* 4 Financial & Loss Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Prevented Spoilage Loss</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1">$48,250</div>
          <div className="flex items-center gap-1 text-xs text-emerald-600 mt-1 font-semibold">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+14.2% vs prior quarter</span>
          </div>
        </div>

        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Facility Spoilage Rate</span>
            <div className="p-2 rounded-xl bg-sky-50 text-sky-600">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">{overviewStats?.spoilageRate}%</div>
          <span className="text-xs text-slate-400 mt-1 block">vs 5.8% industry average</span>
        </div>

        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Average Fruit Quality Index</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{overviewStats?.averageQualityScore}%</div>
          <span className="text-xs text-slate-400 mt-1 block">USDA Grade A equivalent</span>
        </div>

        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Energy & Refrigeration Eff.</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1">94.6%</div>
          <span className="text-xs text-emerald-600 font-semibold mt-1 block">Optimal COP performance</span>
        </div>
      </div>

      {/* Middle Row: Spoilage Trend & Commodity Quality Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Monthly Spoilage Comparison */}
        <div className="lg:col-span-2 p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Monthly Spoilage Rate Trend (% Total Intake Loss)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Comparison of actual spoilage with baseline before FruitSense AI deployment
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-3 h-3 rounded-sm bg-emerald-500" />
                With FruitSense
              </span>
              <span className="flex items-center gap-1.5 text-slate-400">
                <span className="w-3 h-3 rounded-sm bg-slate-300" />
                Historical Benchmark
              </span>
            </div>
          </div>

          {/* SVG Bar Comparison Chart */}
          <div className="w-full h-64 border border-slate-100 rounded-xl p-4 bg-slate-50/50 flex flex-col justify-end">
            <svg viewBox="0 0 600 200" className="w-full h-full">
              {/* Grid Lines */}
              <line x1="40" y1="160" x2="580" y2="160" stroke="#e2e8f0" strokeWidth="1" />
              <line x1="40" y1="110" x2="580" y2="110" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="40" y1="60" x2="580" y2="60" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />

              {/* Y Axis Labels */}
              <text x="30" y="165" fontSize="10" fill="#94a3b8" textAnchor="end">0%</text>
              <text x="30" y="115" fontSize="10" fill="#94a3b8" textAnchor="end">4%</text>
              <text x="30" y="65" fontSize="10" fill="#94a3b8" textAnchor="end">8%</text>

              {/* Months Bars: Apr, May, Jun, Jul, Aug, Sep */}
              {[
                { month: 'Apr', benchmark: 6.8, actual: 3.4, x: 70 },
                { month: 'May', benchmark: 6.5, actual: 3.1, x: 155 },
                { month: 'Jun', benchmark: 6.2, actual: 2.8, x: 240 },
                { month: 'Jul', benchmark: 6.9, actual: 2.6, x: 325 },
                { month: 'Aug', benchmark: 6.4, actual: 2.3, x: 410 },
                { month: 'Sep', benchmark: 5.9, actual: 2.1, x: 495 }
              ].map((item, idx) => {
                const benchHeight = (item.benchmark / 8) * 120;
                const actHeight = (item.actual / 8) * 120;

                return (
                  <g key={idx}>
                    {/* Benchmark Bar */}
                    <rect
                      x={item.x}
                      y={160 - benchHeight}
                      width="24"
                      height={benchHeight}
                      rx="3"
                      fill="#cbd5e1"
                    />
                    {/* FruitSense Bar */}
                    <rect
                      x={item.x + 28}
                      y={160 - actHeight}
                      width="24"
                      height={actHeight}
                      rx="3"
                      fill="#10b981"
                    />
                    {/* Month label */}
                    <text
                      x={item.x + 26}
                      y="180"
                      fontSize="11"
                      fill="#64748b"
                      textAnchor="middle"
                      fontWeight="500"
                    >
                      {item.month}
                    </text>
                    {/* Percentage text */}
                    <text
                      x={item.x + 40}
                      y={150 - actHeight}
                      fontSize="10"
                      fill="#047857"
                      textAnchor="middle"
                      fontWeight="bold"
                    >
                      {item.actual}%
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Right 1 Col: Quality Score Distribution by Fruit Type */}
        <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
          <h3 className="text-sm font-semibold text-slate-900 mb-1">
            Grade Quality by Commodity
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Percentage of stored volume reaching Grade A / Premium specification
          </p>

          <div className="space-y-4">
            {[
              { fruit: 'Apples (Honeycrisp/Gala)', score: 96, color: 'bg-emerald-500' },
              { fruit: 'Bananas (Cavendish)', score: 92, color: 'bg-amber-500' },
              { fruit: 'Mangoes (Alphonso)', score: 94, color: 'bg-orange-500' },
              { fruit: 'Avocados (Hass)', score: 91, color: 'bg-emerald-600' },
              { fruit: 'Berries (Strawberries)', score: 88, color: 'bg-rose-500' },
              { fruit: 'Citrus (Valencia)', score: 95, color: 'bg-yellow-500' }
            ].map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-700">{item.fruit}</span>
                  <span className="font-bold text-slate-900">{item.score}% Grade A</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className={`${item.color} h-2 rounded-full transition-all duration-500`}
                    style={{ width: `${item.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
            <strong>Key AI Insight:</strong> Dynamic ethylene scrubbing in Chamber 1 & 2 has reduced apple peel senescence by 38% compared to standard refrigeration.
          </div>
        </div>
      </div>
    </div>
  );
};
