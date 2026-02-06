'use client';

import { useState, useEffect } from 'react';
import { SubStage } from '@/types';
import { cn } from '@/lib/utils';
import { IoTrashOutline } from 'react-icons/io5';
import { useApp } from '@/context/AppContext';

interface DetailPanelProps {
  subStage: SubStage;
  stageId: string;
  onToggleCheckItem: (stageId: string, subStageId: string, itemId: string) => void;
  onUpdateMemo: (stageId: string, subStageId: string, memo: string) => void;
}

export default function DetailPanel({
  subStage,
  stageId,
  onToggleCheckItem,
  onUpdateMemo,
}: DetailPanelProps) {
  const { currentProject, updatePrinciples, addChecklistItem, deleteChecklistItem } = useApp();
  const [memo, setMemo] = useState(subStage.memo);
  const [isEditingPrinciples, setIsEditingPrinciples] = useState(false);

  // Initial Principles values if they don't exist
  const [principles, setPrinciples] = useState(currentProject?.principles || {
    concept: '',
    branding: [],
    target: ''
  });

  useEffect(() => {
    setMemo(subStage.memo);
  }, [subStage.memo, subStage.id]);

  useEffect(() => {
    if (currentProject?.principles) {
      setPrinciples(currentProject.principles);
    }
  }, [currentProject?.principles]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (memo !== subStage.memo) {
        onUpdateMemo(stageId, subStage.id, memo);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [memo, stageId, subStage.id, subStage.memo, onUpdateMemo]);

  const handleSavePrinciples = () => {
    updatePrinciples(principles);
    setIsEditingPrinciples(false);
  };

  const handleAddItem = () => {
    const text = prompt('새 체크리스트 항목을 입력하세요:');
    if (text) addChecklistItem(stageId, subStage.id, text);
  };

  const handleDeleteItem = (e: React.MouseEvent, itemId: string) => {
    e.stopPropagation();
    if (confirm('이 항목을 삭제하시겠습니까?')) {
      deleteChecklistItem(stageId, subStage.id, itemId);
    }
  };

  const completedCount = subStage.checklist.filter(item => item.completed).length;
  const totalCount = subStage.checklist.length;
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Use defined principles or fallback to a placeholder
  const conceptDisplay = currentProject?.principles?.concept || '아직 정의되지 않은 비전';

  // Dynamic placeholder based on the subStage ID
  const getPlaceholder = () => {
    switch(subStage.id) {
      case 'product-spec':
        return "• 이 제품이 해결하려는 핵심 문제는?\n• 고객이 가장 감동할 포인트는?\n• 경쟁사 대비 절대 우위는 무엇인가?";
      case 'sns-marketing':
        return "• [인스타] 이번 달 비주얼 컨셉:\n• [블로그] 핵심 검색 키워드:\n• [광고] 1인당 획득 비용(CAC) 목표:";
      case 'sales-strategy':
        return "• 목표 매출액:\n• 핵심 판매 채널:\n• 전환율(CVR) 개선 방안:";
      default:
        return "이 단계에서 중요하게 고려해야 할 점이나 아이디어를 기록하세요.";
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 md:p-6 lg:p-8">
      {/* Vision Alignment / Consistency Emphasis */}
      <div className="bg-neutral-900 border-l-4 border-blue-500 p-4 md:p-6 mb-6 md:mb-10 rounded-r-xl shadow-lg">
        <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
          <div className="flex items-start">
            <div className="bg-blue-500/20 p-2 rounded-lg mr-3 md:mr-4 flex-shrink-0">
              <svg className="h-4 w-4 md:h-5 md:w-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <p className="text-[10px] md:text-[11px] font-bold text-blue-400 uppercase tracking-widest mb-1">Concept Alignment</p>
              <p className="text-base md:text-lg text-white leading-snug font-bold">&ldquo;{conceptDisplay}&rdquo;</p>
              <p className="text-xs md:text-sm text-gray-400 mt-2 font-medium">현재 기획 중인 <span className="text-blue-400 font-bold">{subStage.name}</span>이(가) 위 컨셉을 강화하고 있나요?</p>
            </div>
          </div>
          <button
            onClick={() => setIsEditingPrinciples(!isEditingPrinciples)}
            className="text-[10px] bg-white/10 hover:bg-white/20 text-white px-2 py-1 rounded transition-colors flex-shrink-0"
          >
            {isEditingPrinciples ? '닫기' : '원칙 수정'}
          </button>
        </div>

        {isEditingPrinciples && (
          <div className="mt-6 pt-6 border-t border-white/10 space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-gray-400 mb-2">핵심 컨셉 (한 문장)</label>
              <input 
                type="text" 
                value={principles.concept}
                onChange={(e) => setPrinciples({...principles, concept: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
                placeholder="예: 누구나 쉽게 시작하는 1인 사업"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-400 mb-2">브랜딩 키워드 (쉼표로 구분)</label>
              <input 
                type="text" 
                value={principles.branding.join(', ')}
                onChange={(e) => setPrinciples({...principles, branding: e.target.value.split(',').map(s => s.trim())})}
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
                placeholder="예: 미니멀, 직관적, 전문적"
              />
            </div>
            <button 
              onClick={handleSavePrinciples}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold py-2 rounded transition-colors"
            >
              저장하기
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mb-4 md:mb-8 pb-4 md:pb-6 border-b border-gray-50">
        <h3 className="text-xl md:text-2xl font-bold text-gray-900">
          {subStage.name}
        </h3>
        <div className="flex items-center gap-3 md:gap-4">
          <div className="flex flex-col items-end">
            <span className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">진행률</span>
            <span className="text-xs md:text-sm text-gray-900 font-bold">{completedCount} / {totalCount}</span>
          </div>
          <div className="w-16 md:w-20 h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="space-y-3 md:space-y-4 mb-6">
        {subStage.checklist.map((item) => (
          <div key={item.id} className="group relative">
            <button
              onClick={() => onToggleCheckItem(stageId, subStage.id, item.id)}
              className={cn(
                'w-full flex items-center gap-3 md:gap-4 py-3 px-3 md:py-4 md:px-5 rounded-xl transition-all duration-200 border',
                item.completed
                  ? 'bg-gray-50/50 border-gray-100'
                  : 'bg-white border-transparent hover:border-gray-200 hover:shadow-sm'
              )}
            >
              <div className={cn(
                'w-6 h-6 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-all',
                item.completed
                  ? 'bg-blue-600 border-blue-600'
                  : 'border-gray-200 group-hover:border-blue-500'
              )}>
                {item.completed && (
                  <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <span className={cn(
                'flex-1 text-left text-[13px] md:text-[15px] font-medium tracking-tight transition-colors',
                item.completed ? 'text-gray-400 line-through' : 'text-gray-900'
              )}>
                {item.text}
              </span>
            </button>
            <button
              onClick={(e) => handleDeleteItem(e, item.id)}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-gray-300 hover:text-red-500 
                         opacity-0 group-hover:opacity-100 transition-all"
            >
              <IoTrashOutline />
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={handleAddItem}
        className="w-full py-3 md:py-4 mb-6 md:mb-10 rounded-xl border-2 border-dashed border-gray-50
                   text-gray-400 text-sm font-bold hover:border-blue-100 hover:text-blue-500
                   hover:bg-blue-50/30 transition-all flex items-center justify-center gap-2"
      >
        + 항목 추가하기
      </button>

      <div className="pt-4 md:pt-8 border-t border-gray-50">
        <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-4">
          <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          메모 및 생각 정리
        </label>
        <textarea
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          placeholder={getPlaceholder()}
          className="w-full h-32 md:h-40 px-3 py-3 md:px-5 md:py-4 bg-gray-50/50 border border-transparent rounded-xl text-[13px] md:text-[15px]
                     focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
                     placeholder:text-gray-400 resize-none transition-all leading-relaxed"
        />
      </div>
    </div>
  );
}
