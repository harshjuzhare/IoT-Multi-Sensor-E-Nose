import React, { useState } from 'react';
import { TelemetryPoint } from '../types';

interface TelemetryChartProps {
  data: TelemetryPoint[];
  metric?: 'temp' | 'humidity' | 'ethylene' | 'co2';
  title?: string;
  showSelector?: boolean;
}

export const TelemetryChart: React.FC<TelemetryChartProps> = ({
  data,
  metric: defaultMetric = 'temp',
  title = 'Sensor Telemetry Trends',
  showSelector = true
}) => {
  const [activeMetric, setActiveMetric] = useState<'temp' | 'humidity' | 'ethylene' | 'co2'>(defaultMetric);
  const [activeRange, setActiveRange] = useState<'1h' | '6h' | '24h' | '7d'>('24h');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const metricConfig = {
    temp: {
      label: 'Temperature',
      unit: '°C',
      stroke: '#0284c7',
      fill: 'rgba(2, 132, 199, 0.08)',
      min: 0,
      max: 6,
      threshold: 2.5
    },
    humidity: {
      label: 'Relative Humidity',
      unit: '% RH',
      stroke: '#10b981',
      fill: 'rgba(16, 185, 129, 0.08)',
      min: 75,
      max: 100,
      threshold: 90.0
    },
    ethylene: {
      label: 'Ethylene (C₂H₄)',
      unit: 'ppm',
      stroke: '#f59e0b',
      fill: 'rgba(245, 158, 11, 0.08)',
      min: 0,
      max: 1.0,
      threshold: 0.40
    },
    co2: {
      label: 'Carbon Dioxide (CO₂)',
      unit: 'ppm',
      stroke: '#8b5cf6',
      fill: 'rgba(139, 92, 246, 0.08)',
      min: 300,
      max: 2000,
      threshold: 1500
    }
  }[activeMetric];

  if (data.length === 0) {
    return (
      <section id="telemetry-chart-container" className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <div className="flex min-h-40 flex-col items-center justify-center text-center">
          <p className="text-sm font-medium text-slate-700">No telemetry data available</p>
          <p className="mt-1 text-xs text-slate-500">Connect the physical sensors to start collecting readings.</p>
        </div>
      </section>
    );
  }

  // SVG dimensions
  const width = 680;
  const height = 220;
  const padding = { top: 20, right: 30, bottom: 35, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const values = data.map((d) => d[activeMetric]);
  const minValue = Math.min(metricConfig.min, Math.min(...values) * 0.95);
  const maxValue = Math.max(metricConfig.max, Math.max(...values) * 1.05);

  const getY = (val: number) => {
    return padding.top + chartHeight - ((val - minValue) / (maxValue - minValue || 1)) * chartHeight;
  };

  const getX = (index: number) => {
    return padding.left + (index / (data.length - 1 || 1)) * chartWidth;
  };

  // Generate path coordinates
  const points = data.map((d, i) => `${getX(i)},${getY(d[activeMetric])}`).join(' ');
  const areaPoints = `${getX(0)},${padding.top + chartHeight} ${points} ${getX(data.length - 1)},${padding.top + chartHeight}`;

  const thresholdY = getY(metricConfig.threshold);

  return (
    <div id="telemetry-chart-container" className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">{title}</h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time optical & gas telemetry across monitored sensor nodes
          </p>
        </div>

        {showSelector && (
          <div className="flex flex-wrap items-center gap-2">
            {/* Metric pill selector */}
            <div className="flex items-center p-0.5 bg-slate-100 rounded-lg text-xs font-medium">
              <button
                id="btn-metric-temp"
                onClick={() => setActiveMetric('temp')}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  activeMetric === 'temp' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Temp
              </button>
              <button
                id="btn-metric-humidity"
                onClick={() => setActiveMetric('humidity')}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  activeMetric === 'humidity' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                RH %
              </button>
              <button
                id="btn-metric-ethylene"
                onClick={() => setActiveMetric('ethylene')}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  activeMetric === 'ethylene' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Ethylene
              </button>
              <button
                id="btn-metric-co2"
                onClick={() => setActiveMetric('co2')}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  activeMetric === 'co2' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                CO₂
              </button>
            </div>

            {/* Range selector */}
            <div className="flex items-center p-0.5 bg-slate-100 rounded-lg text-xs font-medium">
              {(['1h', '6h', '24h', '7d'] as const).map((r) => (
                <button
                  key={r}
                  id={`btn-range-${r}`}
                  onClick={() => setActiveRange(r)}
                  className={`px-2 py-1 rounded-md transition-all ${
                    activeRange === r ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* SVG Chart area */}
      <div className="relative w-full overflow-x-auto">
        <svg 
          viewBox={`0 0 ${width} ${height}`} 
          className="w-full h-auto min-w-[500px] select-none"
        >
          {/* Grid lines horizontal */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padding.top + chartHeight * ratio;
            const val = maxValue - ratio * (maxValue - minValue);
            return (
              <g key={ratio}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={width - padding.right}
                  y2={y}
                  stroke="#f1f5f9"
                  strokeWidth="1"
                />
                <text
                  x={padding.left - 8}
                  y={y + 3}
                  textAnchor="end"
                  className="text-[10px] fill-slate-400 font-mono"
                >
                  {val.toFixed(activeMetric === 'ethylene' ? 2 : 0)}
                </text>
              </g>
            );
          })}

          {/* Threshold reference line */}
          {thresholdY >= padding.top && thresholdY <= padding.top + chartHeight && (
            <g>
              <line
                x1={padding.left}
                y1={thresholdY}
                x2={width - padding.right}
                y2={thresholdY}
                stroke="#f43f5e"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <text
                x={width - padding.right}
                y={thresholdY - 4}
                textAnchor="end"
                className="text-[9px] fill-rose-500 font-semibold"
              >
                Max Target: {metricConfig.threshold} {metricConfig.unit}
              </text>
            </g>
          )}

          {/* Fill Area */}
          <polygon points={areaPoints} fill={metricConfig.fill} />

          {/* Line Path */}
          <polyline
            fill="none"
            stroke={metricConfig.stroke}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
          />

          {/* Data Points */}
          {data.map((d, i) => {
            const cx = getX(i);
            const cy = getY(d[activeMetric]);
            const isHovered = hoveredIndex === i;

            return (
              <g 
                key={i} 
                onMouseEnter={() => setHoveredIndex(i)} 
                onMouseLeave={() => setHoveredIndex(null)}
                className="cursor-pointer"
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 5.5 : 3}
                  fill="#ffffff"
                  stroke={metricConfig.stroke}
                  strokeWidth={isHovered ? 2.5 : 1.5}
                  className="transition-all duration-150"
                />
                {/* Invisible larger hit target */}
                <circle cx={cx} cy={cy} r="14" fill="transparent" />
              </g>
            );
          })}

          {/* X-axis labels */}
          {data.map((d, i) => {
            if (i % 2 !== 0 && i !== data.length - 1) return null;
            return (
              <text
                key={i}
                x={getX(i)}
                y={height - 10}
                textAnchor="middle"
                className="text-[10px] fill-slate-400 font-medium"
              >
                {d.timestamp}
              </text>
            );
          })}
        </svg>

        {/* Hover Tooltip Popup */}
        {hoveredIndex !== null && data[hoveredIndex] && (
          <div
            className="absolute z-10 pointer-events-none bg-slate-900 text-white rounded-lg p-2.5 shadow-xl text-xs -translate-x-1/2 -translate-y-full mb-2"
            style={{
              left: `${(getX(hoveredIndex) / width) * 100}%`,
              top: `${(getY(data[hoveredIndex][activeMetric]) / height) * 100}%`
            }}
          >
            <div className="font-semibold text-slate-200 border-b border-slate-700/80 pb-1 mb-1 flex items-center justify-between gap-4">
              <span>{data[hoveredIndex].timeLabel}</span>
              <span className="text-[10px] text-emerald-400 font-mono">LIVE SENSOR</span>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-[11px]">
              <span className="text-slate-400">Temp:</span>
              <span className="font-medium text-right">{data[hoveredIndex].temp}°C</span>
              <span className="text-slate-400">Humidity:</span>
              <span className="font-medium text-right">{data[hoveredIndex].humidity}%</span>
              <span className="text-slate-400">Ethylene:</span>
              <span className="font-medium text-right">{data[hoveredIndex].ethylene} ppm</span>
              <span className="text-slate-400">CO₂:</span>
              <span className="font-medium text-right">{data[hoveredIndex].co2} ppm</span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: metricConfig.stroke }} />
            Current {metricConfig.label}: <strong className="text-slate-800 font-semibold">{data[data.length - 1][activeMetric]} {metricConfig.unit}</strong>
          </span>
          <span className="hidden sm:inline text-slate-300">|</span>
          <span className="hidden sm:inline text-slate-500">Sampling Rate: 30s Polling Loop</span>
        </div>
        <span className="text-slate-400">Hover points for multi-gas cross telemetry</span>
      </div>
    </div>
  );
};
