'use client';

import { Stage } from '@/types';
import { cn } from '@/lib/utils';
import { IoCheckmarkCircle, IoArrowForwardCircle, IoEllipseOutline, IoTrashOutline } from 'react-icons/io5';
import { useApp } from '@/context/AppContext';

interface StageCardProps {
  stage: Stage;
  isSelected: boolean;
  onClick: () => void;
}

const statusConfig = {
  completed: {
    icon: IoCheckmarkCircle,
    iconColor: 'text-green-500',
    textColor: 'text-gray-700',
  },
  in_progress: {
    icon: IoArrowForwardCircle,
    iconColor: 'text-blue-500',
    textColor: 'text-gray-700',
  },
  pending: {
    icon: IoEllipseOutline,
    iconColor: 'text-gray-400',
    textColor: 'text-gray-500',
  },
};

export default function StageCard({ stage, isSelected, onClick }: StageCardProps) {
  const { deleteStage } = useApp();
  const config = statusConfig[stage.status];
  const IconComponent = config.icon;
  const completedCount = stage.subStages.filter(s => s.status === 'completed').length;
  const totalCount = stage.subStages.length;
  const progressText = `${completedCount}/${totalCount}`;

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`'${stage.name}' 단계를 삭제하시겠습니까? 관련 세부 단계가 모두 삭제됩니다.`)) {
      deleteStage(stage.id);
    }
  };

  return (
    <div className="group relative">
      <button
        onClick={onClick}
        className={cn(
          'flex items-center w-full p-4 rounded-xl text-left transition-all duration-200 border-2',
          isSelected
            ? 'bg-blue-50 border-blue-100 shadow-sm'
            : 'hover:bg-gray-50 border-transparent text-gray-700',
          stage.status === 'completed' && !isSelected && 'bg-green-50/30'
        )}
      >
        <IconComponent className={cn('text-xl mr-3', config.iconColor)} />
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className={cn('text-[15px] font-bold', isSelected ? 'text-blue-900' : 'text-gray-900')}>
              {stage.name}
            </span>
            {stage.id === 'quarterly-planning' && (
              <span className="text-[10px] bg-blue-600 text-white px-1.5 py-0.5 rounded-full font-bold">CORE</span>
            )}
          </div>
        </div>
        <span className={cn('text-xs font-bold mr-6', isSelected ? 'text-blue-600' : 'text-gray-400')}>
          {progressText}
        </span>
      </button>

      <button
        onClick={handleDelete}
        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-gray-300 hover:text-red-500 
                   opacity-0 group-hover:opacity-100 transition-all duration-200"
        title="단계 삭제"
      >
        <IoTrashOutline className="text-lg" />
      </button>
    </div>
  );
}
