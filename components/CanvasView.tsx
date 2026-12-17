import React, { useState, useRef } from 'react';
import { CanvasItem } from '../types';
import { Move, X } from './Icons';

interface CanvasViewProps {
  items: CanvasItem[];
  onAddItem: (type: 'text' | 'note') => void;
  onRemoveItem: (id: string) => void;
  onUpdateItem: (item: CanvasItem) => void;
}

export const CanvasView: React.FC<CanvasViewProps> = ({ items, onAddItem, onRemoveItem, onUpdateItem }) => {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setDraggingId(id);
    const item = items.find((i) => i.id === id);
    if (item) {
      setOffset({
        x: e.clientX - item.x,
        y: e.clientY - item.y,
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (draggingId) {
      const itemToDrag = items.find((item) => item.id === draggingId);
      if (itemToDrag) {
        onUpdateItem({
          ...itemToDrag,
          x: e.clientX - offset.x,
          y: e.clientY - offset.y,
        });
      }
    }
  };

  return (
    <div
      className="w-full max-w-full h-full min-h-[420px] bg-zinc-50 dark:bg-[#0E1013] rounded-xl border border-zinc-200 dark:border-white/[0.07] overflow-auto relative"
      onMouseMove={handleMouseMove}
      onMouseUp={() => setDraggingId(null)}
      ref={containerRef}
    >
      <div className="sticky top-3 left-3 z-10 inline-flex gap-2 p-2">
        <button
          onClick={() => onAddItem('note')}
          className="min-h-[40px] sm:min-h-0 bg-white dark:bg-[#1A1D22] border border-zinc-200 dark:border-white/[0.08] text-zinc-800 dark:text-[#F4F4F5] px-3 py-1.5 rounded-md text-xs font-medium hover:bg-zinc-100 dark:hover:bg-[#22262D] transition-colors"
        >
          + Note
        </button>
        <button
          onClick={() => onAddItem('text')}
          className="min-h-[40px] sm:min-h-0 bg-white dark:bg-[#1A1D22] border border-zinc-200 dark:border-white/[0.08] text-zinc-800 dark:text-[#F4F4F5] px-3 py-1.5 rounded-md text-xs font-medium hover:bg-zinc-100 dark:hover:bg-[#22262D] transition-colors"
        >
          + Text
        </button>
      </div>

      {items.map((item) => (
        <div
          key={item.id}
          className={`absolute p-3.5 rounded-lg cursor-grab border transition-colors max-w-[calc(100%-24px)] ${
            item.type === 'note'
              ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20 text-amber-900 dark:text-amber-200'
              : 'bg-white dark:bg-[#121417] border-zinc-200 dark:border-white/[0.08] text-zinc-800 dark:text-[#F4F4F5]'
          } ${draggingId === item.id ? 'z-20' : 'z-10'}`}
          style={{
            left: Math.max(8, Math.min(item.x, 200)),
            top: Math.max(56, item.y),
            width: item.width || 220,
            minHeight: item.height || 100,
          }}
          onMouseDown={(e) => handleMouseDown(e, item.id)}
        >
          <div className="flex justify-between items-start mb-2">
            <Move className="w-3.5 h-3.5 text-zinc-400 dark:text-[#71717A]" />
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemoveItem(item.id);
              }}
              className="p-1 text-zinc-400 hover:text-red-500 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="text-xs whitespace-pre-wrap wrap-anywhere leading-relaxed">{item.content}</div>
        </div>
      ))}
    </div>
  );
};