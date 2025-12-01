import React from 'react';

// These props are passed implicitly by Recharts Custom components
interface CustomProps {
  x?: number;
  y?: number;
  payload?: any;
  index?: number;
  chartWidth?: number;
  chartHeight?: number;
  data?: any[];
  // Custom props we pass in
  setupDate?: string;
  disclosureDate?: string;
  setupText?: string;
  disclosureText?: string;
  daysBetween?: number;
}

export const AnnotationOverlay: React.FC<any> = (props) => {
  const { width, height, points, setupDate, disclosureDate, setupText, disclosureText, daysBetween } = props;

  if (!points || points.length === 0) return null;

  // Find the coordinates for the specific dates
  const data = props.data; 
  
  const setupIndex = data.findIndex((d: any) => d.date === setupDate);
  const disclosureIndex = data.findIndex((d: any) => d.date === disclosureDate);

  if (setupIndex === -1 || disclosureIndex === -1) return null;

  const setupPoint = points[setupIndex];
  const disclosurePoint = points[disclosureIndex];

  // Config for visuals
  const boxWidth = 200;
  const boxHeight = 50;
  const stemHeight = 40;
  const boxSpacing = 20;

  // Calculate Y position for the boxes - keep them aligned at the same height if possible
  // We pick a height that clears the highest point between them, or a fixed height relative to setup
  const boxY = Math.min(setupPoint.y, disclosurePoint.y) - stemHeight - boxHeight;

  // Helper to keep boxes inside chart bounds
  const clampX = (x: number) => Math.max(10, Math.min(x, width - boxWidth - 10));

  const setupBoxX = clampX(setupPoint.x - boxWidth / 2);
  const disclosureBoxX = clampX(disclosurePoint.x - boxWidth / 2);

  return (
    <svg width={width} height={height} style={{ overflow: 'visible', pointerEvents: 'none' }} className="absolute inset-0 z-20">
      <defs>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="2" dy="2" stdDeviation="3" floodColor="#000" floodOpacity="0.5" />
        </filter>
      </defs>

      {/* --- DURATION LINE (Dotted) --- */}
      {/* Drawn first to be behind boxes */}
      <g>
         <line
            x1={setupBoxX + boxWidth} // Right edge of setup box
            y1={boxY + boxHeight / 2}
            x2={disclosureBoxX} // Left edge of disclosure box
            y2={boxY + boxHeight / 2}
            stroke="white"
            strokeDasharray="3 3"
            strokeOpacity="0.4"
            strokeWidth="1.5"
         />
         <rect 
            x={(setupBoxX + boxWidth + disclosureBoxX) / 2 - 30}
            y={boxY + boxHeight / 2 - 10}
            width="60"
            height="20"
            fill="#1e1e2e"
            rx="4"
            stroke="#374151"
            strokeWidth="1"
         />
         <text
            x={(setupBoxX + boxWidth + disclosureBoxX) / 2}
            y={boxY + boxHeight / 2 + 4}
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="10"
            fontWeight="bold"
            fontFamily="monospace"
         >
           {daysBetween} DAYS
         </text>
      </g>

      {/* --- SETUP ANNOTATION (Green) --- */}
      <g className="transition-all duration-500 ease-out">
        {/* Stem */}
        <line 
          x1={setupPoint.x} 
          y1={setupPoint.y} 
          x2={setupBoxX + boxWidth / 2} // Connect to center of box
          y2={boxY + boxHeight} 
          stroke="#4ade80" 
          strokeWidth="2" 
        />
        <circle cx={setupPoint.x} cy={setupPoint.y} r="4" fill="#4ade80" stroke="#1e1e2e" strokeWidth="2" />
        
        {/* Box Group */}
        <g transform={`translate(${setupBoxX}, ${boxY})`}>
          <rect 
            width={boxWidth} 
            height={boxHeight} 
            rx="4" 
            fill="#1e1e2e" 
            stroke="#4ade80" 
            strokeWidth="1.5"
            filter="url(#shadow)"
          />
          <foreignObject width={boxWidth} height={boxHeight} x="0" y="0">
             <div className="h-full w-full flex flex-col items-center justify-center p-2 text-center">
                <span className="text-[10px] text-green-400 font-bold uppercase tracking-wide mb-0.5">Setup: {setupDate}</span>
                <p className="text-[10px] text-slate-200 leading-tight overflow-hidden text-ellipsis line-clamp-2 w-full px-1">
                  {setupText}
                </p>
             </div>
          </foreignObject>
        </g>
      </g>

      {/* --- DISCLOSURE ANNOTATION (Red) --- */}
      <g className="transition-all duration-500 ease-out">
        {/* Stem */}
        <line 
          x1={disclosurePoint.x} 
          y1={disclosurePoint.y} 
          x2={disclosureBoxX + boxWidth / 2} 
          y2={boxY + boxHeight} 
          stroke="#f87171" 
          strokeWidth="2" 
        />
        <circle cx={disclosurePoint.x} cy={disclosurePoint.y} r="4" fill="#f87171" stroke="#1e1e2e" strokeWidth="2" />
        
        {/* Box Group */}
        <g transform={`translate(${disclosureBoxX}, ${boxY})`}>
          <rect 
            width={boxWidth} 
            height={boxHeight} 
            rx="4" 
            fill="#1e1e2e" 
            stroke="#f87171" 
            strokeWidth="1.5"
            filter="url(#shadow)"
          />
           <foreignObject width={boxWidth} height={boxHeight} x="0" y="0">
             <div className="h-full w-full flex flex-col items-center justify-center p-2 text-center">
                <span className="text-[10px] text-red-400 font-bold uppercase tracking-wide mb-0.5">Disclosure: {disclosureDate}</span>
                <p className="text-[10px] text-slate-200 leading-tight overflow-hidden text-ellipsis line-clamp-2 w-full px-1">
                  {disclosureText}
                </p>
             </div>
          </foreignObject>
        </g>
      </g>
    </svg>
  );
};
