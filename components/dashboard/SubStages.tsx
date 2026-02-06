'use client';

import { useState, useRef, useEffect } from 'react';
import { SubStage } from '@/types';
import SubStageCard from './SubStageCard';
import { useApp } from '@/context/AppContext';

interface SubStagesProps {
  subStages: SubStage[];
  selectedSubStageId: string | null;
  onSelectSubStage: (subStageId: string) => void;
}

export default function SubStages({ subStages, selectedSubStageId, onSelectSubStage }: SubStagesProps) {
  const { addSubStage, selectedStageId, reorderSubStages } = useApp();
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);

  // Refs for touch drag
  const containerRef = useRef<HTMLDivElement>(null);
  const cardEls = useRef<(HTMLDivElement | null)[]>([]);
  const touchRef = useRef({ fromIdx: -1, active: false, startX: 0, startY: 0, decided: false });
  const overIdxRef = useRef<number | null>(null);

  const handleAddSubStage = () => {
    if (!selectedStageId) return;
    const name = prompt('새 세부 단계의 이름을 입력하세요:');
    if (name) addSubStage(selectedStageId, name);
  };

  // === Desktop HTML5 DnD ===
  const onDragStart = (e: React.DragEvent, idx: number) => {
    setDraggedIdx(idx);
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (draggedIdx !== null && draggedIdx !== idx) {
      setOverIdx(idx);
    }
  };

  const onDrop = (idx: number) => {
    if (draggedIdx !== null && draggedIdx !== idx && selectedStageId) {
      reorderSubStages(selectedStageId, draggedIdx, idx);
    }
    setDraggedIdx(null);
    setOverIdx(null);
  };

  const onDragEnd = () => {
    setDraggedIdx(null);
    setOverIdx(null);
  };

  // === Mobile Touch DnD ===
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onTouchMove = (e: TouchEvent) => {
      const t = touchRef.current;
      if (t.fromIdx < 0) return;

      const { clientX, clientY } = e.touches[0];

      if (!t.decided) {
        const dx = Math.abs(clientX - t.startX);
        const dy = Math.abs(clientY - t.startY);
        if (dx < 8 && dy < 8) return;
        if (dy > dx) {
          t.fromIdx = -1;
          return;
        }
        t.decided = true;
        t.active = true;
        setDraggedIdx(t.fromIdx);
      }

      if (!t.active) return;
      e.preventDefault();

      for (let i = 0; i < cardEls.current.length; i++) {
        const el = cardEls.current[i];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (clientX >= rect.left && clientX <= rect.right) {
          if (i !== t.fromIdx) {
            overIdxRef.current = i;
            setOverIdx(i);
          }
          break;
        }
      }
    };

    const onTouchEnd = () => {
      const t = touchRef.current;
      if (t.active && t.fromIdx >= 0 && overIdxRef.current !== null && t.fromIdx !== overIdxRef.current && selectedStageId) {
        reorderSubStages(selectedStageId, t.fromIdx, overIdxRef.current);
      }
      t.fromIdx = -1;
      t.active = false;
      t.decided = false;
      overIdxRef.current = null;
      setDraggedIdx(null);
      setOverIdx(null);
    };

    container.addEventListener('touchmove', onTouchMove, { passive: false });
    container.addEventListener('touchend', onTouchEnd);
    return () => {
      container.removeEventListener('touchmove', onTouchMove);
      container.removeEventListener('touchend', onTouchEnd);
    };
  }, [selectedStageId, reorderSubStages]);

  const handleTouchStart = (idx: number, e: React.TouchEvent) => {
    touchRef.current = {
      fromIdx: idx,
      active: false,
      decided: false,
      startX: e.touches[0].clientX,
      startY: e.touches[0].clientY,
    };
  };

  return (
    <div className="w-full">
      <div
        ref={containerRef}
        className="flex items-center gap-2 md:gap-4 overflow-x-auto pb-4 scrollbar-hide"
      >
        {subStages.map((subStage, index) => (
          <div
            key={subStage.id}
            className="flex items-center gap-2 md:gap-4 flex-shrink-0"
            ref={el => { cardEls.current[index] = el; }}
            onDragOver={(e) => onDragOver(e, index)}
            onDrop={() => onDrop(index)}
          >
            <SubStageCard
              subStage={subStage}
              isSelected={subStage.id === selectedSubStageId}
              onClick={() => onSelectSubStage(subStage.id)}
              isDragging={draggedIdx === index}
              isDragOver={overIdx === index && draggedIdx !== index}
              onDragStart={(e) => onDragStart(e, index)}
              onDragEnd={onDragEnd}
              onTouchStart={(e) => handleTouchStart(index, e)}
            />
            {index < subStages.length - 1 && (
              <div className="flex flex-col gap-1 px-0.5 md:px-1">
                <div className="w-1 h-1 rounded-full bg-gray-200" />
                <div className="w-1 h-1 rounded-full bg-gray-200" />
                <div className="w-1 h-1 rounded-full bg-gray-200" />
              </div>
            )}
          </div>
        ))}

        <button
          onClick={handleAddSubStage}
          className="flex-shrink-0 w-24 md:w-32 h-20 md:h-[100px] rounded-2xl border-2 border-dashed border-gray-100
                     hover:border-blue-200 hover:bg-blue-50/30 transition-all flex flex-col items-center
                     justify-center gap-2 group"
        >
          <span className="text-xl text-gray-300 group-hover:text-blue-500 transition-colors">+</span>
          <span className="text-[11px] font-bold text-gray-400 group-hover:text-blue-600 uppercase">추가</span>
        </button>
      </div>
    </div>
  );
}
