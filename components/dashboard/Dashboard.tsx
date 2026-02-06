'use client';

import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';
import MainStages from './MainStages';
import SubStages from './SubStages';
import DetailPanel from './DetailPanel';
import ProjectSelector from '@/components/project/ProjectSelector';

export default function Dashboard() {
  const {
    projects,
    currentProject,
    selectedStageId,
    selectedSubStageId,
    isLoading,
    createProject,
    deleteProject,
    selectProject,
    selectStage,
    selectSubStage,
    toggleCheckItem,
    updateMemo,
  } = useApp();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-gray-900 border-t-transparent rounded-full animate-spin"></div>
          <div className="text-gray-400 text-sm font-light">준비 중...</div>
        </div>
      </div>
    );
  }

  const selectedStage = currentProject?.stages.find(s => s.id === selectedStageId);
  const selectedSubStage = selectedStage?.subStages.find(s => s.id === selectedSubStageId);

  const handleSelectStage = (id: string) => {
    selectStage(id);
    setIsSidebarOpen(false);
  };

  return (
    <div className="flex h-screen bg-white">
      {/* Mobile Header */}
      <div className="fixed top-0 left-0 right-0 z-30 lg:hidden bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-3">
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <svg className="w-5 h-5 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            {isSidebarOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
        <h1 className="text-lg font-bold text-gray-900 truncate">
          {selectedStage ? selectedStage.name : '사업 프레임워크'}
        </h1>
      </div>

      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside className={cn(
        'fixed lg:static inset-y-0 left-0 z-50 w-80 border-r border-gray-100 flex flex-col bg-white transition-transform duration-300 lg:translate-x-0',
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        <div className="p-8 pb-6">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 mb-8">
            사업 프레임워크
          </h1>

          <ProjectSelector
            projects={projects}
            currentProjectId={currentProject?.id || null}
            onSelectProject={selectProject}
            onCreateProject={createProject}
            onDeleteProject={deleteProject}
          />
        </div>

        {/* Core Principles Anchor */}
        {currentProject && (
          <div className="px-8 mb-8">
            <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">사업 핵심 원칙</h3>
              {currentProject.principles ? (
                <div className="space-y-3">
                  <div>
                    <p className="text-[11px] text-gray-400 mb-1">한 줄 컨셉</p>
                    <p className="text-sm font-bold text-gray-900 leading-tight">{currentProject.principles.concept}</p>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {currentProject.principles.branding.map((tag, i) => (
                      <span key={i} className="text-[10px] bg-white px-2 py-0.5 rounded border border-gray-200 text-gray-600">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic">비전 설정 단계에서<br />컨셉을 정의하세요.</p>
              )}
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-4 pb-8">
          {currentProject ? (
            <MainStages
              stages={currentProject.stages}
              selectedStageId={selectedStageId}
              onSelectStage={handleSelectStage}
            />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-4">
              <p className="text-sm text-gray-500 leading-relaxed">
                좌측 상단에서 프로젝트를<br />생성하거나 선택해주세요
              </p>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto bg-gray-50/50 pt-14 lg:pt-0">
        {currentProject ? (
          <div className="max-w-4xl mx-auto p-4 md:p-8 lg:p-12 space-y-8 lg:space-y-16">
            {/* Selected Stage Content */}
            {selectedStage ? (
              <div className="space-y-6 lg:space-y-12 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <header className="space-y-2 lg:space-y-3">
                  <h2 className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-gray-900 tracking-tight">{selectedStage.name}</h2>
                  <p className="text-sm md:text-base text-gray-600">
                    이 단계를 완료하기 위해 아래 세부 항목들을 하나씩 체크하며 진행하세요.
                  </p>
                </header>

                <div className="bg-white p-4 md:p-6 lg:p-8 rounded-xl border border-gray-100 shadow-sm">
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 lg:mb-6">세부 단계 선택</h3>
                  <SubStages
                    subStages={selectedStage.subStages}
                    selectedSubStageId={selectedSubStageId}
                    onSelectSubStage={selectSubStage}
                  />
                </div>

                {selectedSubStage && (
                  <div className="animate-in fade-in zoom-in-95 duration-300">
                    <DetailPanel
                      subStage={selectedSubStage}
                      stageId={selectedStage.id}
                      onToggleCheckItem={toggleCheckItem}
                      onUpdateMemo={updateMemo}
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="h-[50vh] flex items-center justify-center border-2 border-dashed border-gray-200 rounded-2xl bg-white/50">
                <p className="text-gray-500 font-medium text-sm md:text-base text-center px-4">
                  <span className="hidden lg:inline">왼쪽 사이드바에서 진행할 단계를 선택하세요.</span>
                  <span className="lg:hidden">상단 메뉴에서 진행할 단계를 선택하세요.</span>
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="h-full flex items-center justify-center p-4">
            <div className="text-center space-y-6 lg:space-y-8">
              <div className="w-20 h-20 lg:w-24 lg:h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto text-blue-600">
                <svg className="w-8 h-8 lg:w-10 lg:h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <div className="space-y-2 lg:space-y-3">
                <h2 className="text-xl lg:text-2xl font-bold text-gray-900">새 프로젝트 시작</h2>
                <p className="text-gray-500 max-w-sm mx-auto leading-relaxed text-sm lg:text-base">
                  비전 설정부터 구현까지, 체계적인 프레임워크를 통해<br />당신의 사업 아이디어를 실현해 보세요.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
