import { useRef, useState } from 'react';
import {
  Download,
  FileText,
  ImagePlus,
  RotateCcw,
  Trash2,
  Wand2,
} from 'lucide-react';
import { COACH_ROLE_PRESETS } from '../data/initialCoaches';
import {
  CoachProfile,
  CuratedResult,
  RenderMetrics,
  RenderSettings,
} from '../types/coach';
import {
  applyRolePresetToCoach,
  shouldShowInterviewerInCard,
} from '../utils/companyCurator';
import { readAndResizePortraitFile } from '../utils/imageUpload';
import { CoachCardCanvas } from './CoachCardCanvas';

interface CoachEditorPanelProps {
  coach: CoachProfile;
  curated: CuratedResult;
  settings: RenderSettings;
  canDelete: boolean;
  onUpdateCoach: (updated: CoachProfile) => void;
  onDeleteCoach: (id: string) => void;
  onDownloadPng: (coach: CoachProfile) => void;
  onOpenQuickImport: (targetCoachId: string) => void;
}

export function CoachEditorPanel({
  coach,
  curated,
  settings,
  canDelete,
  onUpdateCoach,
  onDeleteCoach,
  onDownloadPng,
  onOpenQuickImport,
}: CoachEditorPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [metrics, setMetrics] = useState<RenderMetrics | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [companyTab, setCompanyTab] = useState<'major' | 'publicSector' | 'finance'>('major');

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    try {
      const resized = await readAndResizePortraitFile(file);
      onUpdateCoach({
        ...coach,
        photoDataUrl: resized,
        photoZoom: 1,
        photoOffsetY: 0,
      });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : '사진 업로드에 실패했습니다.');
    }
  };

  const handleCopyCuratedToManual = () => {
    const listText = curated.items.map((item) => item.name).join(', ');
    onUpdateCoach({
      ...coach,
      useManualList: true,
      manualCompanyList: listText,
    });
  };

  const handleCategoryChange = (
    category: 'major' | 'publicSector' | 'finance',
    rawValue: string
  ) => {
    const parsed = rawValue
      .split(/[,\n]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    onUpdateCoach({
      ...coach,
      companies: {
        ...coach.companies,
        [category]: parsed,
      },
    });
  };

  return (
    <div className="space-y-8">
      {/* Live WYSIWYG Preview Block */}
      <section className="bg-white border border-zinc-200 rounded-lg p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-600">
            <span className="font-bold text-zinc-900 text-base">
              {coach.name} {coach.title}
            </span>
            <span aria-hidden="true" className="text-zinc-300">
              ·
            </span>
            <span className="tabular-nums">
              표시 {metrics?.displayedCount ?? curated.items.length}개 / 전체{' '}
              {curated.totalOriginalCount}개
            </span>
            {curated.matchedKeywords.length > 0 && (
              <>
                <span aria-hidden="true" className="text-zinc-300">
                  ·
                </span>
                <span className="text-[#DC2626] font-semibold">
                  강조: {curated.matchedKeywords.join(', ')}
                </span>
              </>
            )}
            {curated.matchedInterviewerTerms.length > 0 && (
              <>
                <span aria-hidden="true" className="text-zinc-300">
                  ·
                </span>
                <span className="text-[#DC2626] font-semibold">
                  면접관 일치: {curated.matchedInterviewerTerms.join(', ')}
                </span>
              </>
            )}
            {metrics?.overflowed && (
              <>
                <span aria-hidden="true" className="text-zinc-300">
                  ·
                </span>
                <span className="text-amber-700 font-medium">
                  일부 기업 생략됨 (표시 수를 줄이면 전체 노출)
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenQuickImport(coach.id)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-md hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              텍스트 붙여넣기 덮어쓰기
            </button>
            <button
              type="button"
              onClick={() => onDownloadPng(coach)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#26211F] rounded-md hover:bg-[#3A3330] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              PNG 다운로드
            </button>
          </div>
        </div>

        <div className="border border-zinc-200 bg-zinc-50 p-3 rounded-md">
          <CoachCardCanvas
            coach={coach}
            curated={curated}
            settings={settings}
            previewScale={1.5}
            onMetricsChange={setMetrics}
          />
        </div>
      </section>

      {/* Structured Editor Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Portrait, Name/Title, Intro */}
        <section className="lg:col-span-5 bg-white border border-zinc-200 rounded-lg p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <h2 className="text-base font-bold text-zinc-900">기본 프로필 및 사진</h2>
            {canDelete && (
              <button
                type="button"
                onClick={() => onDeleteCoach(coach.id)}
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-red-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                코치 삭제
              </button>
            )}
          </div>

          {/* Photo upload & positioning (optional, no silhouette placeholder) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-zinc-700">
                프로필 사진 (선택)
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-800 bg-zinc-100 hover:bg-zinc-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  {coach.photoDataUrl ? '사진 교체' : '사진 업로드'}
                </button>
                {coach.photoDataUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateCoach({
                        ...coach,
                        photoDataUrl: null,
                        photoZoom: 1,
                        photoOffsetY: 0,
                      })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:text-red-600 border border-zinc-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    사진 제거
                  </button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  handlePhotoUpload(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </div>

            {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}

            {!coach.photoDataUrl ? (
              <p className="text-xs text-zinc-500 bg-zinc-50 border border-zinc-200 rounded-md px-3 py-2">
                사진 미등록 시 실루엣 없이 깔끔한 타이포그래피 중심 레이아웃으로 표시됩니다.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 bg-zinc-50 border border-zinc-200 rounded-md p-3">
                <label className="space-y-1">
                  <div className="flex justify-between text-xs text-zinc-600">
                    <span>사진 확대</span>
                    <span className="font-mono-tabular">
                      {Math.round(coach.photoZoom * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={2}
                    step={0.05}
                    value={coach.photoZoom}
                    onChange={(e) =>
                      onUpdateCoach({ ...coach, photoZoom: Number(e.target.value) })
                    }
                    className="w-full accent-[#26211F]"
                  />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between text-xs text-zinc-600">
                    <span>상하 위치</span>
                    <span className="font-mono-tabular">
                      {coach.photoOffsetY > 0 ? `+${coach.photoOffsetY.toFixed(1)}` : coach.photoOffsetY.toFixed(1)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-0.6}
                    max={0.6}
                    step={0.05}
                    value={coach.photoOffsetY}
                    onChange={(e) =>
                      onUpdateCoach({ ...coach, photoOffsetY: Number(e.target.value) })
                    }
                    className="w-full accent-[#26211F]"
                  />
                </label>
              </div>
            )}
          </div>

          {/* Basic identity inputs */}
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1.5">
              <span className="block text-xs font-semibold text-zinc-700">코치 성함</span>
              <input
                type="text"
                value={coach.name}
                onChange={(e) => onUpdateCoach({ ...coach, name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-400"
              />
            </label>
            <label className="space-y-1.5">
              <span className="block text-xs font-semibold text-zinc-700">직함</span>
              <input
                type="text"
                value={coach.title}
                onChange={(e) => onUpdateCoach({ ...coach, title: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-400"
              />
            </label>
          </div>

          {/* Quick role preset switcher (also controls primary company category) */}
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-zinc-700">
              대표코치 분야 빠른 전환 (해당 분야 기업 우선 표기)
            </span>
            <div className="grid grid-cols-3 gap-1.5 bg-zinc-100 p-1 rounded-md">
              {COACH_ROLE_PRESETS.map((rolePreset) => {
                const isActive = coach.title.trim() === rolePreset;
                return (
                  <button
                    key={rolePreset}
                    type="button"
                    onClick={() => onUpdateCoach(applyRolePresetToCoach(coach, rolePreset))}
                    className={`px-2 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {rolePreset}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <label className="col-span-2 space-y-1.5">
              <span className="block text-xs font-semibold text-zinc-700">상단 배너 제목</span>
              <input
                type="text"
                value={coach.bannerTitle}
                onChange={(e) => onUpdateCoach({ ...coach, bannerTitle: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-400"
              />
            </label>
            <label className="space-y-1.5">
              <span className="block text-xs font-semibold text-zinc-700">끝맺음 문구</span>
              <input
                type="text"
                value={coach.endingSuffix}
                onChange={(e) => onUpdateCoach({ ...coach, endingSuffix: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-400"
              />
            </label>
          </div>

          {/* Intro lines */}
          <label className="block space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-700">
                소개 및 주요 이력 (줄바꿈으로 항목 구분)
              </span>
              <span className="text-xs text-zinc-500 tabular-nums">
                {coach.introLines.filter((l) => l.trim()).length}줄
              </span>
            </div>
            <textarea
              rows={7}
              value={coach.introLines.join('\n')}
              onChange={(e) =>
                onUpdateCoach({
                  ...coach,
                  introLines: e.target.value.split('\n'),
                })
              }
              className="w-full px-3 py-2.5 text-sm leading-relaxed border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-400 resize-y"
            />
          </label>

          {/* Interviewer history optional / auto-matched */}
          <div className="space-y-2 pt-2 border-t border-zinc-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-700">면접관 이력 (선택)</span>
              <label className="inline-flex items-center gap-2 text-xs text-zinc-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={shouldShowInterviewerInCard(coach, curated, settings)}
                  onChange={(e) =>
                    onUpdateCoach({
                      ...coach,
                      includeInterviewerInCard: e.target.checked,
                      hideMatchedInterviewer: !e.target.checked,
                    })
                  }
                  className="rounded accent-[#26211F]"
                />
                카드 좌측에 함께 표시
              </label>
            </div>
            <input
              type="text"
              placeholder="예: 하남도시공사, 인천교통공사 면접위원장 등 다수"
              value={coach.interviewerHistory}
              onChange={(e) =>
                onUpdateCoach({ ...coach, interviewerHistory: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-400"
            />
            <p className="text-[11px] text-zinc-500">
              {curated.matchedInterviewerTerms.length > 0
                ? `‘${curated.matchedInterviewerTerms.join(', ')}’ 면접관 이력이 일치하여 카드 좌측에 빨간 동그라미로 표시됩니다.`
                : '강조 표기 기업과 면접관 이력이 일치하면 자동으로 카드 좌측에 표시되고 빨간 동그라미가 체크됩니다.'}
            </p>
          </div>
        </section>

        {/* Right Column: Company Curation & Editing */}
        <section className="lg:col-span-7 bg-white border border-zinc-200 rounded-lg p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-zinc-900">합격·코칭 기업 구성</h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                강조 기업과 같은 업종·유명 대기업 중심으로 자동 선별하거나 직접 수정할 수 있습니다.
              </p>
            </div>

            <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-md shrink-0">
              <button
                type="button"
                onClick={() => onUpdateCoach({ ...coach, useManualList: false })}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  !coach.useManualList
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                자동 선별
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!coach.manualCompanyList.trim()) {
                    handleCopyCuratedToManual();
                  } else {
                    onUpdateCoach({ ...coach, useManualList: true });
                  }
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  coach.useManualList
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                직접 편집
              </button>
            </div>
          </div>

          {/* Individual highlight override */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <label className="space-y-1.5">
              <span className="block text-xs font-semibold text-zinc-700">
                이 코치 전용 강조 기업 (비워두면 공통 설정 ‘{settings.highlightKeywords || '없음'}’ 적용)
              </span>
              <input
                type="text"
                placeholder={`예: ${curated.matchedKeywords[0] || settings.highlightKeywords || '농심'}`}
                value={coach.customHighlightOverride}
                onChange={(e) =>
                  onUpdateCoach({ ...coach, customHighlightOverride: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400"
              />
            </label>
            <div className="flex items-center justify-end">
              {!coach.useManualList ? (
                <button
                  type="button"
                  onClick={handleCopyCuratedToManual}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-700 bg-zinc-50 border border-zinc-200 rounded-md hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  현재 선별 목록을 직접 편집창으로 복사
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCopyCuratedToManual}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-700 bg-zinc-50 border border-zinc-200 rounded-md hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  자동 선별 기준으로 다시 채우기
                </button>
              )}
            </div>
          </div>

          {coach.useManualList ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-600">
                <span className="font-semibold text-zinc-800">
                  카드에 표시될 기업 목록 (쉼표로 구분 · 순서 그대로 표시)
                </span>
                <span className="tabular-nums">
                  {
                    coach.manualCompanyList
                      .split(/[,\n]+/)
                      .map((s) => s.trim())
                      .filter(Boolean).length
                  }
                  개 입력됨
                </span>
              </div>
              <textarea
                rows={9}
                value={coach.manualCompanyList}
                onChange={(e) =>
                  onUpdateCoach({ ...coach, manualCompanyList: e.target.value })
                }
                placeholder="삼성전자, 현대자동차, 농심, CJ제일제당, 하이트진로..."
                className="w-full px-3.5 py-3 text-sm leading-relaxed border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-400"
              />
            </div>
          ) : (
            <div className="space-y-5">
              {/* Auto-curated preview summary */}
              <div className="bg-zinc-50 border border-zinc-200 rounded-md p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600">
                  <span className="font-semibold text-zinc-900">
                    자동 선별된 표시 기업 ({curated.items.length}개)
                  </span>
                  <span>
                    {curated.peerSectorLabel
                      ? `연관 업종: ${curated.peerSectorLabel}`
                      : '유명 기업 우선 선별'}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-zinc-700">
                  {curated.items.map((item, idx) => (
                    <span key={`${item.name}-${idx}`}>
                      <span
                        className={
                          item.isHighlighted
                            ? 'font-bold text-[#DC2626] underline decoration-2 underline-offset-2'
                            : item.isPeer
                            ? 'font-semibold text-zinc-900'
                            : 'text-zinc-600'
                        }
                      >
                        {item.name}
                      </span>
                      {idx < curated.items.length - 1 ? ', ' : ''}
                    </span>
                  ))}
                </p>
              </div>

              {/* Raw Master Database Tabs */}
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-zinc-200">
                  <div className="flex items-center gap-5">
                    {(
                      [
                        { id: 'major', label: '대기업 원본', count: coach.companies.major.length },
                        {
                          id: 'publicSector',
                          label: '공기업 원본',
                          count: coach.companies.publicSector.length,
                        },
                        {
                          id: 'finance',
                          label: '금융권 원본',
                          count: coach.companies.finance.length,
                        },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setCompanyTab(tab.id)}
                        className={`pb-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          companyTab === tab.id
                            ? 'border-[#26211F] text-zinc-900'
                            : 'border-transparent text-zinc-500 hover:text-zinc-800'
                        }`}
                      >
                        {tab.label}{' '}
                        <span className="font-mono-tabular text-zinc-400 ml-0.5">
                          ({tab.count})
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={8}
                  value={coach.companies[companyTab].join(', ')}
                  onChange={(e) => handleCategoryChange(companyTab, e.target.value)}
                  placeholder="기업명을 쉼표(,)로 구분하여 입력하세요."
                  className="w-full px-3.5 py-2.5 text-xs leading-relaxed text-zinc-700 border border-zinc-200 rounded-md focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-400"
                />
                <p className="text-xs text-zinc-500">
                  원본 목록에 새 합격 기업을 쉼표(,)로 추가해두면, 향후 강조 기업을 바꿀 때마다 자동으로 매칭·선별됩니다.
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
