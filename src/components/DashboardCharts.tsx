import React, { useState } from "react";
import { motion } from "motion/react";

interface ChartDataItem {
  name: string;
  value: number;
  color?: string;
}

interface CustomBarChartProps {
  data: ChartDataItem[];
  currencySymbol: string;
}

export const CustomBarChart: React.FC<CustomBarChartProps> = ({ data, currencySymbol }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  
  if (!data || data.length === 0) return <div className="text-center text-gray-400 py-10">No data available</div>;

  const maxValue = Math.max(...data.map((d) => d.value), 1000);
  const chartHeight = 220;
  const padding = 40;
  const graphHeight = chartHeight - padding * 2;
  const graphWidth = 480;
  const barWidth = 45;
  const spacing = (graphWidth - padding * 2) / data.length;

  return (
    <div className="w-full bg-white dark:bg-dark-card border border-border-cream dark:border-dark-border rounded-xl p-5 shadow-xs relative">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-sm font-bold text-sage-accent dark:text-dark-text font-sans">Monthly Collection Trend</h3>
        {hoveredIdx !== null && (
          <span className="text-xs font-bold px-2 py-0.5 bg-primary-cream text-sage-accent dark:bg-dark-bg dark:text-accent-clay border border-border-cream dark:border-dark-border rounded-md transition-all duration-200">
            {data[hoveredIdx].name}: {currencySymbol}{data[hoveredIdx].value.toLocaleString()}
          </span>
        )}
      </div>

      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${graphWidth} ${chartHeight}`} className="w-full h-auto min-w-[380px]">
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
            const y = padding + graphHeight * (1 - ratio);
            const gridVal = Math.round(maxValue * ratio);
            return (
              <g key={i} className="opacity-40">
                <line
                  x1={padding}
                  y1={y}
                  x2={graphWidth - padding}
                  y2={y}
                  stroke="#E5E0D5"
                  strokeWidth={1}
                  strokeDasharray="4,4"
                  className="dark:stroke-dark-border"
                />
                <text
                  x={padding - 10}
                  y={y + 4}
                  fill="#A67C52"
                  fontSize="9"
                  textAnchor="end"
                  className="font-mono font-bold"
                >
                  {gridVal >= 1000 ? `${(gridVal / 1000).toFixed(1)}k` : gridVal}
                </text>
              </g>
            );
          })}

          {/* Bars */}
          {data.map((item, idx) => {
            const barHeight = (item.value / maxValue) * graphHeight;
            const x = padding + idx * spacing + (spacing - barWidth) / 2;
            const y = chartHeight - padding - barHeight;

            // Map standard colors to beautiful Natural Tones colors dynamically
            let barColor = item.color;
            if (barColor === "#3B82F6" || barColor === "#4F46E5") barColor = "#4A5D4A"; // Sage Green
            if (barColor === "#10B981" || barColor === "#10b981") barColor = "#A67C52"; // Clay brown

            return (
              <g key={idx}>
                <motion.rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={Math.max(barHeight, 2)}
                  rx={4}
                  fill={barColor || "#4A5D4A"}
                  className="cursor-pointer opacity-85 hover:opacity-100"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  initial={{ height: 0, y: chartHeight - padding }}
                  animate={{ height: Math.max(barHeight, 2), y }}
                  transition={{ duration: 0.5, delay: idx * 0.05 }}
                />
                {/* Value on top of bar */}
                {hoveredIdx === idx && item.value > 0 && (
                  <text
                    x={x + barWidth / 2}
                    y={y - 6}
                    fill="#4A5D4A"
                    fontSize="10"
                    fontWeight="bold"
                    textAnchor="middle"
                    className="dark:fill-accent-clay font-sans"
                  >
                    {item.value}
                  </text>
                )}
                {/* Bottom labels */}
                <text
                  x={x + barWidth / 2}
                  y={chartHeight - padding + 18}
                  fill="#3D3D3D"
                  fontSize="10"
                  textAnchor="middle"
                  fontWeight="bold"
                  className="dark:fill-dark-text font-sans"
                >
                  {item.name}
                </text>
              </g>
            );
          })}
          {/* Axis line */}
          <line
            x1={padding}
            y1={chartHeight - padding}
            x2={graphWidth - padding}
            y2={chartHeight - padding}
            stroke="#E5E0D5"
            strokeWidth={1.5}
            className="dark:stroke-dark-border"
          />
        </svg>
      </div>
    </div>
  );
};

interface CustomPieChartProps {
  data: ChartDataItem[];
  currencySymbol: string;
}

export const CustomPieChart: React.FC<CustomPieChartProps> = ({ data, currencySymbol }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) return <div className="text-center text-gray-400 py-10">No data available</div>;

  const total = data.reduce((sum, d) => sum + d.value, 0);
  let accumulatedAngle = 0;

  const size = 200;
  const radius = 75;
  const center = size / 2;

  return (
    <div className="w-full bg-white dark:bg-dark-card border border-border-cream dark:border-dark-border rounded-xl p-5 shadow-xs relative">
      <h3 className="text-sm font-bold text-sage-accent dark:text-dark-text mb-4 font-sans">Beneficiary Demographics</h3>
      <div className="flex flex-col sm:flex-row items-center justify-around gap-6">
        {/* SVG Circle Graph */}
        <div className="relative w-[150px] h-[150px]">
          <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full transform -rotate-90">
            {total === 0 ? (
              <circle cx={center} cy={center} r={radius} fill="none" stroke="#E5E0D5" strokeWidth="25" />
            ) : (
              data.map((item, idx) => {
                const percentage = item.value / total;
                const angle = percentage * 360;
                
                // Polar to cartesian coordinates for SVG path
                const startAngle = accumulatedAngle;
                const endAngle = accumulatedAngle + angle;
                accumulatedAngle = endAngle;

                const rad = Math.PI / 180;
                const x1 = center + radius * Math.cos(startAngle * rad);
                const y1 = center + radius * Math.sin(startAngle * rad);
                const x2 = center + radius * Math.cos(endAngle * rad);
                const y2 = center + radius * Math.sin(endAngle * rad);

                const largeArcFlag = angle > 180 ? 1 : 0;
                const pathData = [
                  `M ${center} ${center}`,
                  `L ${x1} ${y1}`,
                  `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                  "Z"
                ].join(" ");

                const isHovered = hoveredIdx === idx;

                let pieColor = item.color;
                if (pieColor === "#EC4899" || pieColor === "#ec4899") pieColor = "#A67C52"; // Female -> Clay
                if (pieColor === "#3B82F6" || pieColor === "#3b82f6") pieColor = "#4A5D4A"; // Male -> Sage

                return (
                  <path
                    key={idx}
                    d={pathData}
                    fill={pieColor || "#4A5D4A"}
                    className="cursor-pointer transition-all duration-300 stroke-white dark:stroke-dark-card hover:opacity-95"
                    strokeWidth="1.5"
                    style={{
                      transform: isHovered ? "scale(1.04)" : "scale(1)",
                      transformOrigin: "center"
                    }}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  />
                );
              })
            )}
            {/* Center cutout to make it a donut chart */}
            <circle cx={center} cy={center} r={40} fill="white" className="dark:fill-dark-card" />
          </svg>
          {/* Central tooltip */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            {hoveredIdx !== null ? (
              <>
                <span className="text-xs font-bold text-primary-text dark:text-dark-text">
                  {data[hoveredIdx].name}
                </span>
                <span className="text-xs font-mono font-bold text-accent-clay dark:text-accent-clay">
                  {((data[hoveredIdx].value / total) * 100).toFixed(1)}%
                </span>
              </>
            ) : (
              <>
                <span className="text-[10px] text-primary-text/60 dark:text-dark-text/60 font-sans uppercase tracking-wider font-bold">Total</span>
                <span className="text-sm font-bold text-sage-accent dark:text-dark-text font-mono">
                  {total}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Legends */}
        <div className="flex flex-col gap-2">
          {data.map((item, idx) => {
            let pieColor = item.color;
            if (pieColor === "#EC4899" || pieColor === "#ec4899") pieColor = "#A67C52"; // Female -> Clay
            if (pieColor === "#3B82F6" || pieColor === "#3b82f6") pieColor = "#4A5D4A"; // Male -> Sage

            return (
              <div
                key={idx}
                className={`flex items-center gap-3 px-3 py-1.5 rounded-lg border transition-all duration-200 cursor-pointer ${
                  hoveredIdx === idx
                    ? "bg-primary-cream dark:bg-dark-bg border-border-cream dark:border-dark-border shadow-xs"
                    : "bg-transparent border-transparent"
                }`}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: pieColor }} />
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-primary-text dark:text-dark-text font-sans">
                    {item.name}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-primary-text/60 dark:text-dark-text/60">
                    {item.value} ({total > 0 ? ((item.value / total) * 100).toFixed(0) : 0}%)
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
