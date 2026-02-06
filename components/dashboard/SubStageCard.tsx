'use client';

import { SubStage } from '@/types';
import { cn } from '@/lib/utils';
import { IoCheckmarkCircle, IoArrowForwardCircle, IoEllipseOutline, IoTrashOutline } from 'react-icons/io5';
import { useApp } from '@/context/AppContext';

interface SubStageCardProps {
  subStage: SubStage;
  isSelected: boolean;
  onClick: () => void;
  isDragging?: boolean;
  isDragOver?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
  onTouchStart?: (e: React.TouchEvent) => void;
}

const statusConfig = {
  completed: {
    icon: IoCheckmarkCircle,
    iconColor: 'text-green-500',
  },
  in_progress: {
    icon: IoArrowForwardCircle,
    iconColor: 'text-blue-500',
  },
  pending: {
    icon: IoEllipseOutline,
    iconColor: 'text-gray-300',
  },
};

export default function SubStageCard({
  subStage,
  isSelected,
  onClick,
  isDragging,
  isDragOver,
  onDragStart,
  onDragEnd,
  onTouchStart,
}: SubStageCardProps) {
  const { deleteSubStage, selectedStageId } = useApp();
  const config = statusConfig[subStage.status];
  const IconComponent = config.icon;
  const completedCount = subStage.checklist.filter(item => item.completed).length;
  const totalCount = subStage.checklist.length;

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!selectedStageId) return;
    if (confirm(`'${subStage.name}' 세부 단계를 삭제하시겠습니까?`)) {
      deleteSubStage(selectedStageId, subStage.id);
    }
  };

  return (
    <div
      className={cn(
        'group relative transition-all duration-200 cursor-grab active:cursor-grabbing',
        isDragging && 'opacity-40 scale-95',
        isDragOver && 'scale-105'
      )}
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onTouchStart={onTouchStart}
    >
      {isDragOver && (
        <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-1 h-12 bg-blue-500 rounded-full z-10" />
      )}
      <button
        onClick={onClick}
        className={cn(
          'flex flex-col items-center justify-center w-24 h-20 md:w-32 md:h-[100px] rounded-2xl border-2 transition-all duration-300',
          isSelected
            ? 'bg-blue-600 border-blue-600 shadow-lg shadow-blue-200 -translate-y-1'
            : 'bg-white border-gray-100 hover:border-gray-200',
          subStage.status === 'completed' && !isSelected && 'bg-green-50/30 border-green-100'
        )}
      >
        <div className={cn(
          'mb-1 md:mb-2 p-1 md:p-1.5 rounded-lg transition-colors',
          isSelected ? 'bg-white/20' : 'bg-gray-50'
        )}>
          <IconComponent className={cn('text-base md:text-lg', isSelected ? 'text-white' : config.iconColor)} />
        </div>
        <span className={cn(
          'text-[11px] md:text-[13px] font-bold text-center px-1.5 md:px-2 line-clamp-1',
          isSelected ? 'text-white' : 'text-gray-900'
        )}>
          {subStage.name}
        </span>
        <span className={cn(
          'text-[9px] md:text-[10px] mt-0.5 md:mt-1 font-bold',
          isSelected ? 'text-blue-100' : 'text-gray-400'
        )}>
          {completedCount}/{totalCount}
        </span>
      </button>

      {!isSelected && (
        <button
          onClick={handleDelete}
          className="absolute -top-1 -right-1 p-1.5 bg-white border border-gray-100 rounded-full
                     text-gray-300 hover:text-red-500 shadow-sm opacity-0 group-hover:opacity-100
                     transition-all duration-200"
        >
          <IoTrashOutline className="text-xs" />
        </button>
      )}
    </div>
  );
}
