import React, { useState } from 'react';
import { NWPForecastPoint } from '../../types/nwp';
import { Activity, AlertCircle } from 'lucide-react';

interface TemperatureChartProps {
  points: NWPForecastPoint[];
  modelName: string;
}

export const TemperatureChart: React.FC<TemperatureChartProps> = ({
  points,
  modelName,
}) => {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  // Take first 24-36 points for clean responsive timeline
  const chartPoints = points.slice(0, 24);

  if (chartPoints.length < 3) {
    return (
      <div className="p-8 rounded-2xl bg-[#09111C] border border-[#1E2E40] text-center flex flex-col items-center justify-center gap-2">
        <AlertCircle className="w-5 h-5 text-slate-500" />
        <span className="text-xs font-mono text-slate-400">
          INSUFFICIENT MODEL DATA FOR TIMELINE CHART
        </span>
      </div>
    );
  }

  const temps = chartPoints.map((p) => p.temperature2m ?? 0);
  const minTemp = Math.floor(Math.min(...temps) - 1);
  const maxTemp = Math.ceil(Math.max(...temps) + 1);
  const tempRange = maxTemp - minTemp || 1;

  const precips = chartPoints.map((p) => p.precipitation ?? 0);
  const maxPrecip = Math.max(...precips, 5);

  // SVG dimensions
  const svgWidth = 720;
  const svgHeight = 200;
  const paddingX = 40;
  const paddingY = 30;
  const usableWidth = svgWidth - paddingX * 2;
  const usableHeight = svgHeight - paddingY * 2;

  // Compute point coordinates
  const coords = chartPoints.map((pt, i) => {
    const x = paddingX + (i / (chartPoints.length - 1)) * usableWidth;
    const t = pt.temperature2m ?? minTemp;
    const y = svgHeight - paddingY - ((t - minTemp) / tempRange) * usableHeight;
    return { x, y, pt };
  });

  // Build SVG path
  const linePath = coords.reduce((acc, c, i) => {
    return i === 0 ? `M ${c.x} ${c.y}` : `${acc} L ${c.x} ${c.y}`;
  }, '');

  // Fill area under line
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${svgHeight - paddingY} L ${coords[0].x} ${svgHeight - paddingY} Z`;

  const activePoint = hoverIndex !== null ? chartPoints[hoverIndex] : chartPoints[0];

  const formatHour = (isoStr: string) => {
    try {
      const d = new Date(isoStr);
      return `${String(d.getHours()).padStart(2, '0')}:00`;
    } catch {
      return isoStr;
    }
  };

  return (
    <div className="flex flex-col gap-3 bg-[#09111C] border border-[#1E2E40] rounded-2xl p-4 sm:p-5 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#1E2E40]/70">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-sky-400" />
          <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider">
            24-Hour Model Timeline — Temperature &amp; Precipitation
          </h3>
        </div>

        {/* Live Hover Tooltip readout */}
        {activePoint && (
          <div className="flex items-center gap-3 text-xs font-mono bg-[#101F33] px-3 py-1 rounded-lg border border-[#1E3A5F]">
            <span className="text-white font-bold">{formatHour(activePoint.validTime)}</span>
            <span className="text-amber-300 font-semibold">{activePoint.temperature2m}°C</span>
            {activePoint.precipitation !== undefined && (
              <span className="text-sky-300">{activePoint.precipitation} mm rain</span>
            )}
            {activePoint.windSpeed10m !== undefined && (
              <span className="text-teal-300">{activePoint.windSpeed10m} km/h wind</span>
            )}
          </div>
        )}
      </div>

      {/* SVG Timeline Chart */}
      <div className="w-full overflow-x-auto no-scrollbar">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto min-w-[500px]"
          onMouseLeave={() => setHoverIndex(null)}
        >
          <defs>
            <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Background Grid Lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
            const y = paddingY + ratio * usableHeight;
            const tempVal = Math.round(maxTemp - ratio * tempRange);
            return (
              <g key={idx}>
                <line
                  x1={paddingX}
                  y1={y}
                  x2={svgWidth - paddingX}
                  y2={y}
                  stroke="#1E2E40"
                  strokeDasharray="4 4"
                />
                <text
                  x={paddingX - 8}
                  y={y + 3}
                  textAnchor="end"
                  fill="#64748B"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {tempVal}°
                </text>
              </g>
            );
          })}

          {/* Precipitation Bars in Background */}
          {coords.map((c, i) => {
            const p = c.pt.precipitation ?? 0;
            if (p <= 0) return null;
            const barHeight = Math.min((p / maxPrecip) * (usableHeight * 0.6), usableHeight * 0.6);
            const barY = svgHeight - paddingY - barHeight;
            return (
              <rect
                key={`p-${i}`}
                x={c.x - 4}
                y={barY}
                width="8"
                height={barHeight}
                fill="#38BDF8"
                opacity="0.45"
                rx="2"
              />
            );
          })}

          {/* Area & Line */}
          <path d={areaPath} fill="url(#tempGradient)" />
          <path d={linePath} fill="none" stroke="#F59E0B" strokeWidth="2.5" />

          {/* Data Points & Interactive Columns */}
          {coords.map((c, i) => (
            <g
              key={i}
              className="cursor-pointer"
              onMouseEnter={() => setHoverIndex(i)}
            >
              {/* Invisible touch/hover column */}
              <rect
                x={c.x - 12}
                y={paddingY}
                width="24"
                height={usableHeight}
                fill="transparent"
              />
              <circle
                cx={c.x}
                cy={c.y}
                r={hoverIndex === i ? 5 : 3}
                fill="#F59E0B"
                stroke="#09111C"
                strokeWidth="1.5"
              />
              {/* X Axis Time Labels */}
              {(i % 3 === 0 || i === coords.length - 1) && (
                <text
                  x={c.x}
                  y={svgHeight - 10}
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {formatHour(c.pt.validTime)}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};
