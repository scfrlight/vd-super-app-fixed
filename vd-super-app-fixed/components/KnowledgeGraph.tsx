import React from 'react';
import { KnowledgeGraphData } from '../types';

interface KnowledgeGraphProps {
  data: KnowledgeGraphData;
}

export const KnowledgeGraph: React.FC<KnowledgeGraphProps> = ({ data }) => {
  const width = 760;
  const height = 520;

  const nodes = data.nodes.map((n, i) => {
    const angle = (i / Math.max(data.nodes.length, 1)) * 2 * Math.PI;
    const r = 190;
    return {
      ...n,
      x: width / 2 + r * Math.cos(angle),
      y: height / 2 + r * Math.sin(angle),
    };
  });

  return (
    <div className="w-full max-w-full h-full overflow-auto custom-scrollbar">
      <svg
        width={width}
        height={height}
        className="border border-zinc-200 dark:border-white/[0.07] bg-zinc-50/70 dark:bg-[#15181C] rounded-xl block max-w-none"
      >
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="26" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="#71717A" />
          </marker>
        </defs>
        {data.edges.map((edge, i) => {
          const source = nodes.find((n) => n.id === edge.source);
          const target = nodes.find((n) => n.id === edge.target);
          if (!source || !target) return null;
          return (
            <g key={i}>
              <line
                x1={source.x}
                y1={source.y}
                x2={target.x}
                y2={target.y}
                stroke="#52525B"
                strokeWidth="1.2"
                strokeOpacity="0.6"
                markerEnd="url(#arrowhead)"
              />
              <text
                x={(source.x + target.x) / 2}
                y={(source.y + target.y) / 2}
                fill="#A1A1AA"
                fontSize="10"
                textAnchor="middle"
              >
                {edge.relationship}
              </text>
            </g>
          );
        })}
        {nodes.map((node) => (
          <g key={node.id}>
            <circle cx={node.x} cy={node.y} r="18" fill="#10B981" className="cursor-pointer" />
            <text x={node.x} y={node.y + 3.5} fill="#09090B" fontSize="10" fontWeight="600" textAnchor="middle" pointerEvents="none">
              {node.label.substring(0, 3)}
            </text>
            <text x={node.x} y={node.y + 32} fill="#A1A1AA" fontSize="11" fontWeight="500" textAnchor="middle">
              {node.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};
