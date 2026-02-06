'use client';

import { Stage } from '@/types';
import StageCard from './StageCard';
import { useApp } from '@/context/AppContext';

interface MainStagesProps {
  stages: Stage[];
  selectedStageId: string | null;
  onSelectStage: (stageId: string) => void;
}

export default function MainStages({ stages, selectedStageId, onSelectStage }: MainStagesProps) {
  const { addStage } = useApp();

  const handleAddStage = () => {
    const name = prompt('새 단계의 이름을 입력하세요:');
    if (name) addStage(name);
  };

  return (
    <nav className="space-y-4">
      <div className="space-y-2">
        {stages.map((stage) => (
          <StageCard
            key={stage.id}
            stage={stage}
            isSelected={stage.id === selectedStageId}
            onClick={() => onSelectStage(stage.id)}
          />
        ))}
      </div>
      
      <button
        onClick={handleAddStage}
        className="w-full py-3 px-4 rounded-xl border-2 border-dashed border-gray-100 
                   text-gray-400 text-sm font-bold hover:border-blue-200 hover:text-blue-500 
                   hover:bg-blue-50/30 transition-all flex items-center justify-center gap-2 group"
      >
        <span className="text-lg group-hover:scale-110 transition-transform">+</span>
        단계 추가하기
      </button>
    </nav>
  );
}

