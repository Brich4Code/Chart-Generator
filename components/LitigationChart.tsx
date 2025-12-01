import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Customized
} from 'recharts';
import { LitigationData } from '../types';
import { AnnotationOverlay } from './Annotations';

interface Props {
  data: LitigationData;
}

const LitigationChart: React.FC<Props> = ({ data }) => {
  // Calculate domain padding for Y-axis to make the chart look nice
  const values = data.trendData.map(d => d.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const yDomain = [minVal * 0.8, maxVal * 1.1];

  return (
    <div className="w-full bg-gradient-to-br from-[#1e1e2e] to-[#151520] rounded-xl overflow-hidden shadow-2xl border border-slate-700/50 relative">
      {/* Header Overlay */}
      <div className="absolute top-6 left-6 z-10 pointer-events-none">
        <h2 className="text-2xl font-bold text-white tracking-tight drop-shadow-md">
          {data.ticker}
        </h2>
        <p className="text-sm font-medium text-slate-300 drop-shadow-sm mt-1 max-w-lg">
          {data.summaryTitle}
        </p>
      </div>

      <div className="h-[450px] w-full pt-16 pr-4 pb-4 pl-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data.trendData}
            margin={{ top: 40, right: 30, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid 
                strokeDasharray="3 3" 
                vertical={false} 
                stroke="#334155" 
                opacity={0.5}
            />
            <XAxis 
                dataKey="date" 
                stroke="#94a3b8" 
                tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 500 }}
                tickLine={false}
                axisLine={{ stroke: '#475569' }}
                interval="preserveStartEnd"
                minTickGap={30}
                dy={10}
            />
            <YAxis 
                hide={false} 
                domain={yDomain} 
                stroke="#94a3b8"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={40}
            />
            
            <Area
              type="monotone"
              dataKey="value"
              stroke="#ff5555" // Strict requirement: Solid red line
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorValue)"
              isAnimationActive={true}
              animationDuration={1500}
            />

            {/* Custom Annotation Layer */}
            <Customized 
                component={
                    <AnnotationOverlay 
                        setupDate={data.setupEvent.date}
                        setupText={data.setupEvent.description}
                        disclosureDate={data.disclosureEvent.date}
                        disclosureText={`${data.disclosureEvent.description} (${data.disclosureEvent.dropPercentage})`}
                        daysBetween={data.daysBetween}
                        data={data.trendData}
                    />
                } 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      {/* Footer Branding */}
      <div className="absolute bottom-3 right-5 pointer-events-none">
         <span className="text-[10px] text-slate-600 uppercase tracking-widest font-bold">
            Litigation Visualizer
         </span>
      </div>
    </div>
  );
};

export default LitigationChart;
