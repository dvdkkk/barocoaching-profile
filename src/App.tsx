import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  FileJson,
  FileText,
  ImagePlus,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Upload,
} from 'lucide-react';
import {
  COACH_ROLE_PRESETS,
  DEFAULT_RENDER_SETTINGS,
  INITIAL_COACHES,
  QUICK_HIGHLIGHT_SUGGESTIONS,
} from './data/initialCoaches';
import {
  CardThemeId,
  CoachFilterMode,
  CoachProfile,
  CoachRolePreset,
  CuratedResult,
  FontSizePreset,
  HighlightStyle,
  RenderSettings,
} from './types/coach';
import {
  applyRolePresetToCoach,
  curateCompaniesForCoach,
  getCategoryKoreanLabel,
  shouldShowInterviewerInCard,
} from './utils/companyCurator';
import { readAndResizePortraitFile } from './utils/imageUpload';
import { exportCoachCardPng } from './utils/renderProfileCanvas';
import { CoachCardCanvas } from './components/CoachCardCanvas';
import { CoachEditorPanel } from './components/CoachEditorPanel';
import { MobileBlogPreview } from './components/MobileBlogPreview';
import { QuickImportModal } from './components/QuickImportModal';

type WorkspaceView = 'gallery' | 'mobile' | 'editor';

const STORAGE_COACHES_KEY = 'barocoaching_profile_coaches_v1';
const STORAGE_SETTINGS_KEY = 'barocoaching_profile_settings_v3';
const STORAGE_ROSTER_MERGE_KEY = 'barocoaching_roster_merged_37_v1';
const STORAGE_JIKYUHAN_SYNC_KEY = 'barocoaching_jikyuhan_full_iv_v1';

function loadSavedCoaches(): CoachProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_COACHES_KEY);
    if (!raw) return INITIAL_COACHES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      let current: CoachProfile[] = parsed;
      let changed = false;

      // One-time seamless merge of newly added coaches without duplicating 박세용/박현우/석은하
      const alreadyMerged = localStorage.getItem(STORAGE_ROSTER_MERGE_KEY) === 'true';
      if (!alreadyMerged) {
        const existingNames = new Set(
          current.map((c: CoachProfile) => String(c.name || '').trim())
        );
        const missing = INITIAL_COACHES.filter(
          (c) => !existingNames.has(c.name.trim())
        );
        current = [...current, ...missing];
        changed = true;
      }

      // One-time sync for 지규한's expanded 67-item interviewer history
      const jikyuhanSynced = localStorage.getItem(STORAGE_JIKYUHAN_SYNC_KEY) === 'true';
      if (!jikyuhanSynced) {
        const latestJkh = INITIAL_COACHES.find((c) => c.name.trim() === '지규한');
        if (latestJkh) {
          const hasJkh = current.some((c) => String(c.name || '').trim() === '지규한');
          if (hasJkh) {
            current = current.map((c) =>
              String(c.name || '').trim() === '지규한'
                ? {
                    ...c,
                    introLines: latestJkh.introLines,
                    interviewerHistory: latestJkh.interviewerHistory,
                    companies: latestJkh.companies,
                  }
                : c
            );
          } else {
            current = [...current, latestJkh];
          }
          changed = true;
        }
      }

      if (changed) {
        try {
          localStorage.setItem(STORAGE_COACHES_KEY, JSON.stringify(current));
          localStorage.setItem(STORAGE_ROSTER_MERGE_KEY, 'true');
          localStorage.setItem(STORAGE_JIKYUHAN_SYNC_KEY, 'true');
        } catch {
          // Ignore storage quota error
        }
      }
      return current;
    }
  } catch {
    // Ignore corrupt localStorage and fall back to defaults
  }
  return INITIAL_COACHES;
}

function loadSavedSettings(): RenderSettings {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (!raw) return DEFAULT_RENDER_SETTINGS;
    const parsed = JSON.parse(raw);
    const merged = { ...DEFAULT_RENDER_SETTINGS, ...parsed };
    return {
      ...merged,
      maxCompanies: Math.min(50, Math.max(12, Number(merged.maxCompanies) || 30)),
    };
  } catch {
    return DEFAULT_RENDER_SETTINGS;
  }
}

export default function App() {
  const [coaches, setCoaches] = useState<CoachProfile[]>(loadSavedCoaches);
  const [settings, setSettings] = useState<RenderSettings>(loadSavedSettings);
  const [activeView, setActiveView] = useState<WorkspaceView>('gallery');
  const [selectedCoachId, setSelectedCoachId] = useState<string>(
    () => loadSavedCoaches()[0]?.id ?? INITIAL_COACHES[0].id
  );
  const [isExportingAll, setIsExportingAll] = useState(false);
  const [exportingCoachId, setExportingCoachId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [coachSearch, setCoachSearch] = useState('');
  const [galleryFilter, setGalleryFilter] = useState<CoachFilterMode>('all');

  // Quick Import modal state
  const [quickImportOpen, setQuickImportOpen] = useState(false);
  const [quickImportTargetId, setQuickImportTargetId] = useState<string | undefined>(undefined);

  // Direct gallery photo upload ref
  const galleryPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const galleryPhotoCoachIdRef = useRef<string | null>(null);
  const jsonImportInputRef = useRef<HTMLInputElement | null>(null);

  // Persist to localStorage automatically
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COACHES_KEY, JSON.stringify(coaches));
    } catch {
      // If storage quota exceeded due to large images, keep in-memory state cleanly
    }
  }, [coaches]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage error
    }
  }, [settings]);

  // Keep selectedCoachId valid
  useEffect(() => {
    if (!coaches.some((c) => c.id === selectedCoachId) && coaches.length > 0) {
      setSelectedCoachId(coaches[0].id);
    }
  }, [coaches, selectedCoachId]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  // Compute curated company lists for all coaches
  const curatedMap = useMemo(() => {
    const map: Record<string, CuratedResult> = {};
    for (const coach of coaches) {
      map[coach.id] = curateCompaniesForCoach(
        coach,
        settings.highlightKeywords,
        settings.maxCompanies
      );
    }
    return map;
  }, [coaches, settings.highlightKeywords, settings.maxCompanies]);

  const hasActiveKeyword = settings.highlightKeywords.trim().length > 0;
  const primaryKeywordLabel =
    settings.highlightKeywords.split(/[,/\n]+/)[0]?.trim() || '';

  const matchedCoachCount = useMemo(
    () =>
      coaches.filter((c) => {
        const cur = curatedMap[c.id];
        return (
          (cur?.matchedKeywords.length ?? 0) > 0 ||
          (cur?.matchedInterviewerTerms.length ?? 0) > 0
        );
      }).length,
    [coaches, curatedMap]
  );

  const interviewerMatchedCount = useMemo(
    () =>
      coaches.filter((c) => {
        if (hasActiveKeyword) {
          return (curatedMap[c.id]?.matchedInterviewerTerms.length ?? 0) > 0;
        }
        return c.interviewerHistory.trim().length > 0;
      }).length,
    [coaches, curatedMap, hasActiveKeyword]
  );

  const displayedCoaches = useMemo(() => {
    if (galleryFilter === 'matched') {
      return coaches.filter((c) => {
        const cur = curatedMap[c.id];
        return (
          (cur?.matchedKeywords.length ?? 0) > 0 ||
          (cur?.matchedInterviewerTerms.length ?? 0) > 0
        );
      });
    }
    if (galleryFilter === 'interviewer') {
      return coaches.filter((c) => {
        if (hasActiveKeyword) {
          return (curatedMap[c.id]?.matchedInterviewerTerms.length ?? 0) > 0;
        }
        return c.interviewerHistory.trim().length > 0;
      });
    }
    return coaches;
  }, [coaches, curatedMap, galleryFilter, hasActiveKeyword]);

  const sidebarCoaches = useMemo(() => {
    const base = displayedCoaches;
    const q = coachSearch.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.interviewerHistory.toLowerCase().includes(q)
    );
  }, [displayedCoaches, coachSearch]);

  const selectedCoach =
    coaches.find((c) => c.id === selectedCoachId) ?? coaches[0];

  const coachesWithInterviewer = useMemo(
    () => coaches.filter((c) => c.interviewerHistory.trim().length > 0),
    [coaches]
  );

  const interviewerGlobalMode = useMemo<'auto' | 'all' | 'none' | 'mixed'>(() => {
    if (coachesWithInterviewer.length === 0) return 'none';
    if (coachesWithInterviewer.every((c) => c.includeInterviewerInCard)) {
      return 'all';
    }
    if (
      !settings.autoShowMatchedInterviewer &&
      coachesWithInterviewer.every((c) => !c.includeInterviewerInCard)
    ) {
      return 'none';
    }
    if (
      settings.autoShowMatchedInterviewer !== false &&
      coachesWithInterviewer.every((c) => !c.includeInterviewerInCard)
    ) {
      return 'auto';
    }
    return 'mixed';
  }, [coachesWithInterviewer, settings.autoShowMatchedInterviewer]);

  const handleUpdateCoach = (updated: CoachProfile) => {
    setCoaches((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  };

  const handleToggleCoachInterviewer = (coachId: string) => {
    setCoaches((prev) =>
      prev.map((c) => {
        if (c.id !== coachId) return c;
        const currentlyShown = shouldShowInterviewerInCard(
          c,
          curatedMap[c.id],
          settings
        );
        return {
          ...c,
          includeInterviewerInCard: !currentlyShown,
          hideMatchedInterviewer: currentlyShown,
        };
      })
    );
  };

  const activeGlobalRole = useMemo<CoachRolePreset | null>(() => {
    if (coaches.length === 0) return null;
    const first = coaches[0].title.trim();
    if (
      COACH_ROLE_PRESETS.includes(first as CoachRolePreset) &&
      coaches.every((c) => c.title.trim() === first)
    ) {
      return first as CoachRolePreset;
    }
    return null;
  }, [coaches]);

  const handleSetAllCoachRole = (role: CoachRolePreset) => {
    setCoaches((prev) => prev.map((c) => applyRolePresetToCoach(c, role)));
    showToast(`모든 코치를 '${role}'로 변경했습니다. 해당 분야 기업만 우선 표기됩니다.`);
  };

  const handleSetSingleCoachRole = (coachId: string, role: CoachRolePreset) => {
    setCoaches((prev) =>
      prev.map((c) => (c.id === coachId ? applyRolePresetToCoach(c, role) : c))
    );
  };

  const handleSetInterviewerMode = (mode: 'auto' | 'all' | 'none') => {
    if (mode === 'auto') {
      setSettings((prev) => ({ ...prev, autoShowMatchedInterviewer: true }));
      setCoaches((prev) =>
        prev.map((c) => ({
          ...c,
          includeInterviewerInCard: false,
          hideMatchedInterviewer: false,
        }))
      );
      showToast('강조 기업과 면접관 이력이 일치하는 코치 카드에만 자동 표시합니다.');
    } else if (mode === 'all') {
      setSettings((prev) => ({ ...prev, autoShowMatchedInterviewer: true }));
      setCoaches((prev) =>
        prev.map((c) =>
          c.interviewerHistory.trim().length > 0
            ? { ...c, includeInterviewerInCard: true, hideMatchedInterviewer: false }
            : c
        )
      );
      showToast('면접관 이력이 있는 모든 코치 카드에 표시합니다.');
    } else {
      setSettings((prev) => ({ ...prev, autoShowMatchedInterviewer: false }));
      setCoaches((prev) =>
        prev.map((c) => ({
          ...c,
          includeInterviewerInCard: false,
          hideMatchedInterviewer: false,
        }))
      );
      showToast('모든 코치 카드에서 면접관 이력을 제외했습니다.');
    }
  };

  const handleDeleteCoach = (id: string) => {
    if (coaches.length <= 1) return;
    const remaining = coaches.filter((c) => c.id !== id);
    setCoaches(remaining);
    if (selectedCoachId === id && remaining.length > 0) {
      setSelectedCoachId(remaining[0].id);
    }
    showToast('코치 프로필이 삭제되었습니다.');
  };

  const handleAddBlankCoach = () => {
    const newCoach: CoachProfile = {
      id: `coach-${Date.now()}`,
      name: '새 코치',
      title: '대기업 대표코치',
      bannerTitle: '합격자 배출 및 코칭기업',
      endingSuffix: '등 다수',
      silhouette: 'male',
      photoDataUrl: null,
      photoZoom: 1,
      photoOffsetY: 0,
      introLines: ['現 바로코칭 대기업 대표코치'],
      interviewerHistory: '',
      includeInterviewerInCard: false,
      companies: {
        major: ['삼성전자', '현대자동차', 'SK하이닉스', 'LG전자', '농심', 'CJ제일제당'],
        publicSector: ['인천국제공항공사', '한국전력공사'],
        finance: ['KB국민은행', '신한은행'],
      },
      useManualList: false,
      manualCompanyList: '',
      customHighlightOverride: '',
    };
    setCoaches((prev) => [...prev, newCoach]);
    setSelectedCoachId(newCoach.id);
    setActiveView('editor');
    showToast('새 코치 프로필이 추가되었습니다.');
  };

  const handleQuickImportSubmit = (parsed: CoachProfile, isUpdate: boolean) => {
    if (isUpdate) {
      setCoaches((prev) =>
        prev.map((c) =>
          c.id === parsed.id
            ? {
                ...parsed,
                photoDataUrl: c.photoDataUrl,
                photoZoom: c.photoZoom,
                photoOffsetY: c.photoOffsetY,
                silhouette: c.silhouette,
              }
            : c
        )
      );
      showToast(`${parsed.name} 코치 정보가 업데이트되었습니다.`);
    } else {
      setCoaches((prev) => [...prev, parsed]);
      setSelectedCoachId(parsed.id);
      setActiveView('editor');
      showToast(`${parsed.name} 코치가 새로 추가되었습니다.`);
    }
  };

  const handleDownloadSinglePng = async (coach: CoachProfile) => {
    setExportingCoachId(coach.id);
    try {
      await exportCoachCardPng(coach, curatedMap[coach.id], settings);
      showToast(`${coach.name} 코치 PNG 파일이 다운로드되었습니다.`);
    } finally {
      setExportingCoachId(null);
    }
  };

  const handleDownloadAllPng = async () => {
    const targetList = displayedCoaches.length > 0 ? displayedCoaches : coaches;
    if (isExportingAll || targetList.length === 0) return;
    setIsExportingAll(true);
    try {
      for (const coach of targetList) {
        await exportCoachCardPng(coach, curatedMap[coach.id], settings);
        await new Promise((resolve) => setTimeout(resolve, 350));
      }
      showToast(`코치 ${targetList.length}명의 PNG 파일을 모두 다운로드했습니다.`);
    } finally {
      setIsExportingAll(false);
    }
  };

  const handleGalleryPhotoSelect = async (file: File | undefined) => {
    const targetId = galleryPhotoCoachIdRef.current;
    if (!file || !targetId) return;
    try {
      const resized = await readAndResizePortraitFile(file);
      setCoaches((prev) =>
        prev.map((c) =>
          c.id === targetId
            ? { ...c, photoDataUrl: resized, photoZoom: 1, photoOffsetY: 0 }
            : c
        )
      );
      showToast('프로필 사진이 적용되었습니다.');
    } catch {
      showToast('사진을 불러오지 못했습니다.');
    }
  };

  const handleExportJsonBackup = () => {
    const payload = JSON.stringify({ coaches, settings }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `바로코칭_코치데이터_백업.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('코치 데이터 백업 파일(JSON)을 저장했습니다.');
  };

  const handleImportJsonBackup = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string);
        if (Array.isArray(parsed.coaches) && parsed.coaches.length > 0) {
          setCoaches(parsed.coaches);
          if (parsed.settings) {
            setSettings({ ...DEFAULT_RENDER_SETTINGS, ...parsed.settings });
          }
          setSelectedCoachId(parsed.coaches[0].id);
          showToast('백업 파일에서 코치 정보를 불러왔습니다.');
        } else {
          showToast('올바른 코치 백업 파일 형식이 아닙니다.');
        }
      } catch {
        showToast('JSON 파일을 읽는 중 오류가 발생했습니다.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetDefaults = () => {
    setCoaches(INITIAL_COACHES);
    setSettings(DEFAULT_RENDER_SETTINGS);
    setSelectedCoachId(INITIAL_COACHES[0].id);
    setGalleryFilter('all');
    setCoachSearch('');
    setConfirmReset(false);
    showToast(`기본 코치 ${INITIAL_COACHES.length}명과 농심 강조 설정으로 초기화했습니다.`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-[#18181B]">
      {/* Top Bar Contract: strictly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white border-b border-zinc-200 px-6 h-15 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => setActiveView('gallery')}
          className="text-base font-extrabold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          바로코칭 프로필 스튜디오
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="작업 화면 전환"
          className="flex items-center gap-6 overflow-x-auto"
        >
          {(
            [
              { id: 'gallery', label: '전체 카드 보기' },
              { id: 'mobile', label: '모바일 블로그 미리보기' },
              { id: 'editor', label: '코치 정보 편집' },
            ] as const
          ).map((navItem) => {
            const isActive = activeView === navItem.id;
            return (
              <button
                key={navItem.id}
                type="button"
                onClick={() => setActiveView(navItem.id)}
                className={`h-15 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-[#26211F] text-zinc-950'
                    : 'border-transparent text-zinc-500 hover:text-zinc-900'
                }`}
              >
                {navItem.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary CTA */}
        <div className="shrink-0">
          <button
            type="button"
            disabled={isExportingAll || displayedCoaches.length === 0}
            onClick={handleDownloadAllPng}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0F1B33] rounded-md hover:bg-[#1A2E54] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {isExportingAll
              ? 'PNG 생성 중...'
              : galleryFilter === 'interviewer'
              ? `면접관 출신 PNG 다운로드 (${displayedCoaches.length})`
              : galleryFilter === 'matched'
              ? `일치 코치 PNG 다운로드 (${displayedCoaches.length})`
              : `전체 PNG 다운로드 (${displayedCoaches.length})`}
          </button>
        </div>
      </header>

      {/* Main Studio Body: Sidebar + Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-[1480px] w-full mx-auto">
        {/* Left Sidebar (276px) */}
        <aside className="w-full lg:w-[280px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-zinc-200 p-5 flex flex-col gap-6">
          {/* Section 1: Global Highlight Keyword */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="global-highlight-input"
                className="text-xs font-bold text-zinc-900 whitespace-nowrap"
              >
                강조 표기 기업
              </label>
              <div className="flex items-center gap-1.5 text-[11px] tabular-nums">
                <button
                  type="button"
                  onClick={() => {
                    setGalleryFilter('matched');
                    if (activeView === 'editor') setActiveView('gallery');
                  }}
                  className="text-zinc-600 hover:text-[#DC2626] transition-colors cursor-pointer"
                >
                  일치 {matchedCoachCount}명
                </button>
                <span aria-hidden="true" className="text-zinc-300">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setGalleryFilter('interviewer');
                    if (activeView === 'editor') setActiveView('gallery');
                  }}
                  className={`transition-colors cursor-pointer ${
                    interviewerMatchedCount > 0
                      ? 'text-[#DC2626] font-semibold hover:underline'
                      : 'text-zinc-400 hover:text-zinc-600'
                  }`}
                >
                  면접관 {interviewerMatchedCount}명
                </button>
              </div>
            </div>

            <input
              id="global-highlight-input"
              type="text"
              value={settings.highlightKeywords}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  highlightKeywords: e.target.value,
                }))
              }
              placeholder="예: 농심, 한국도로공사 (쉼표 구분)"
              className="w-full px-3 py-2 text-sm font-semibold text-zinc-900 border border-zinc-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-[#DC2626]"
            />

            <p className="text-[11px] leading-relaxed text-zinc-500">
              입력한 기업과 일치하는 합격·코칭 기업 및 면접관 이력에 빨간 동그라미를 표시합니다.
            </p>

            {/* Quick-switch company buttons */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_HIGHLIGHT_SUGGESTIONS.map((term) => {
                const isSelected = settings.highlightKeywords.trim() === term;
                return (
                  <button
                    key={term}
                    type="button"
                    onClick={() =>
                      setSettings((prev) => ({
                        ...prev,
                        highlightKeywords: term,
                      }))
                    }
                    className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-[#DC2626] text-white border-[#DC2626]'
                        : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                    }`}
                  >
                    {term}
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="border-zinc-100" />

          {/* Section 2: Coach Roster */}
          <div className="space-y-3 flex-1 min-h-0 flex flex-col">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold text-zinc-900">
                코치 목록 ({coaches.length}명)
              </h2>
              <button
                type="button"
                onClick={handleAddBlankCoach}
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                빈 코치 추가
              </button>
            </div>

            {/* Coach name & interviewer quick search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={coachSearch}
                onChange={(e) => setCoachSearch(e.target.value)}
                placeholder="코치 이름·면접관 기관 검색..."
                className="w-full pl-8 pr-3 py-1.5 text-xs text-zinc-900 bg-zinc-50 border border-zinc-200 rounded-md focus:outline-none focus:bg-white focus:border-zinc-400"
              />
            </div>

            {/* Sidebar quick filter synced with workspace */}
            <div className="grid grid-cols-3 gap-1 bg-zinc-100 p-0.5 rounded-md">
              {(
                [
                  { id: 'all', label: `전체 ${coaches.length}` },
                  { id: 'matched', label: `일치 ${matchedCoachCount}` },
                  { id: 'interviewer', label: `면접관 ${interviewerMatchedCount}` },
                ] as { id: CoachFilterMode; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setGalleryFilter(tab.id)}
                  className={`py-1 text-[11px] font-semibold rounded transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                    galleryFilter === tab.id
                      ? tab.id === 'all'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'bg-[#DC2626] text-white shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="space-y-1.5 max-h-[400px] overflow-y-auto pr-1">
              {sidebarCoaches.length === 0 ? (
                <div className="py-6 text-center space-y-2">
                  <p className="text-xs text-zinc-500">해당 조건의 코치가 없습니다.</p>
                  {galleryFilter !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setGalleryFilter('all')}
                      className="text-xs font-semibold text-zinc-800 underline underline-offset-2 cursor-pointer"
                    >
                      전체 코치 보기
                    </button>
                  )}
                </div>
              ) : (
                sidebarCoaches.map((coach) => {
                  const curated = curatedMap[coach.id];
                  const isSelected =
                    activeView === 'editor' && selectedCoachId === coach.id;
                  const matched = curated?.matchedKeywords ?? [];
                  const matchedIv = curated?.matchedInterviewerTerms ?? [];
                  return (
                    <div
                      key={coach.id}
                      className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-md border transition-colors ${
                        isSelected
                          ? 'bg-zinc-900 text-white border-zinc-900'
                          : 'bg-white text-zinc-800 border-zinc-200 hover:bg-zinc-50'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCoachId(coach.id);
                          setActiveView('editor');
                        }}
                        className="flex-1 text-left min-w-0 cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold truncate">
                            {coach.name}
                          </span>
                          <span
                            className={`text-[11px] truncate ${
                              isSelected ? 'text-zinc-300' : 'text-zinc-500'
                            }`}
                          >
                            {coach.title}
                          </span>
                        </div>
                        <div
                          className={`text-[11px] mt-0.5 truncate ${
                            isSelected
                              ? 'text-amber-300'
                              : matched.length > 0 || matchedIv.length > 0
                              ? 'text-[#DC2626] font-medium'
                              : 'text-zinc-400'
                          }`}
                        >
                          {matchedIv.length > 0 && matched.length > 0
                            ? `면접관·기업 일치: ${matchedIv[0]}`
                            : matchedIv.length > 0
                            ? `면접관 출신: ${matchedIv.join(', ')}`
                            : matched.length > 0
                            ? `강조: ${matched.join(', ')}`
                            : '강조 기업 미매칭'}
                        </div>
                      </button>

                      <button
                        type="button"
                        title={`${coach.name} PNG 바로 다운로드`}
                        aria-label={`${coach.name} PNG 다운로드`}
                        onClick={() => handleDownloadSinglePng(coach)}
                        className={`p-1.5 rounded transition-colors shrink-0 cursor-pointer ${
                          isSelected
                            ? 'text-zinc-300 hover:text-white hover:bg-white/10'
                            : 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200/70'
                        }`}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setQuickImportTargetId(undefined);
                setQuickImportOpen(true);
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-zinc-800 bg-zinc-50 border border-zinc-200 rounded-md hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              텍스트 붙여넣기로 새 코치 추가
            </button>
          </div>

          <hr className="border-zinc-100" />

          {/* Section 3: Backup & Reset */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-zinc-900">코치 데이터 관리</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExportJsonBackup}
                className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-md hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileJson className="w-3.5 h-3.5" />
                백업 저장
              </button>
              <button
                type="button"
                onClick={() => jsonImportInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-md hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                불러오기
              </button>
              <input
                ref={jsonImportInputRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => {
                  handleImportJsonBackup(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </div>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full inline-flex items-center justify-center gap-1 py-1.5 text-xs text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                기본값으로 초기화
              </button>
            ) : (
              <div className="flex items-center justify-between gap-2 p-2 bg-zinc-50 border border-zinc-200 rounded-md">
                <span className="text-[11px] text-zinc-700 font-medium">초기화할까요?</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-2 py-1 text-[11px] text-zinc-600 hover:text-zinc-900 cursor-pointer"
                  >
                    취소
                  </button>
                  <button
                    type="button"
                    onClick={handleResetDefaults}
                    className="px-2 py-1 text-[11px] font-semibold text-white bg-red-600 rounded hover:bg-red-700 cursor-pointer"
                  >
                    초기화
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="flex-1 min-w-0 p-6 lg:p-8 space-y-6">
          {/* Workspace Control Toolbar */}
          <section
            aria-label="카드 스타일 및 모바일 가독성 설정"
            className="bg-white border border-zinc-200 rounded-lg px-5 py-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-4"
          >
            {/* Global role preset switcher */}
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-zinc-600 whitespace-nowrap shrink-0">
                대표코치 분야
              </span>
              <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-md">
                {COACH_ROLE_PRESETS.map((rolePreset) => (
                  <button
                    key={rolePreset}
                    type="button"
                    onClick={() => handleSetAllCoachRole(rolePreset)}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeGlobalRole === rolePreset
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {rolePreset}
                  </button>
                ))}
              </div>
            </div>

            {/* Unified modern background color theme */}
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-zinc-600 whitespace-nowrap shrink-0">
                통일 컬러 배경
              </span>
              <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-md">
                {(
                  [
                    { id: 'navy', label: '딥 네이비', swatch: '#0F1B33' },
                    { id: 'charcoal', label: '모던 차콜', swatch: '#18181B' },
                    { id: 'forest', label: '포레스트 그린', swatch: '#0E2922' },
                  ] as { id: CardThemeId; label: string; swatch: string }[]
                ).map((themeItem) => (
                  <button
                    key={themeItem.id}
                    type="button"
                    onClick={() =>
                      setSettings((prev) => ({ ...prev, cardTheme: themeItem.id }))
                    }
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      settings.cardTheme === themeItem.id
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: themeItem.swatch }}
                    />
                    {themeItem.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Personal profile intro font size preset */}
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-zinc-600 whitespace-nowrap shrink-0">
                상세 프로필 글자
              </span>
              <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-md">
                {(
                  [
                    { id: 'normal', label: '보통' },
                    { id: 'large', label: '크게 (권장)' },
                    { id: 'xlarge', label: '아주 크게' },
                  ] as { id: FontSizePreset; label: string }[]
                ).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      setSettings((prev) => ({ ...prev, introFontPreset: preset.id }))
                    }
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      (settings.introFontPreset ?? 'large') === preset.id
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Company list font size preset */}
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-zinc-600 whitespace-nowrap shrink-0">
                기업 글자 크기
              </span>
              <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-md">
                {(
                  [
                    { id: 'normal', label: '표준' },
                    { id: 'large', label: '크게 (권장)' },
                    { id: 'xlarge', label: '초대형' },
                  ] as { id: FontSizePreset; label: string }[]
                ).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      setSettings((prev) => ({ ...prev, fontSizePreset: preset.id }))
                    }
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      settings.fontSizePreset === preset.id
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Global interviewer history mode */}
            {coachesWithInterviewer.length > 0 && (
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-zinc-600 whitespace-nowrap shrink-0">
                  면접관 이력
                </span>
                <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-md">
                  <button
                    type="button"
                    onClick={() => handleSetInterviewerMode('auto')}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      interviewerGlobalMode === 'auto'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    일치 시 자동
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetInterviewerMode('all')}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      interviewerGlobalMode === 'all'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    일괄 포함
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetInterviewerMode('none')}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      interviewerGlobalMode === 'none'
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    일괄 제외
                  </button>
                </div>
              </div>
            )}

            {/* Max displayed companies (up to 50; card height adapts smoothly) */}
            <label className="flex items-center gap-3">
              <span className="text-xs font-semibold text-zinc-600 whitespace-nowrap shrink-0">
                표시 기업 수
              </span>
              <input
                type="range"
                min={12}
                max={50}
                step={2}
                value={Math.min(50, settings.maxCompanies)}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    maxCompanies: Number(e.target.value),
                  }))
                }
                className="w-28 accent-[#0F1B33]"
              />
              <span className="text-xs font-bold font-mono-tabular text-zinc-900 w-10">
                {Math.min(50, settings.maxCompanies)}개
              </span>
            </label>

            {/* Highlight visual style */}
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-zinc-600 whitespace-nowrap shrink-0">
                강조 스타일
              </span>
              <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-md">
                {(
                  [
                    { id: 'hand-circle', label: '빨간 동그라미' },
                    { id: 'hand-circle-bold', label: '동그라미+굵게' },
                    { id: 'red-underline', label: '빨간 밑줄' },
                  ] as { id: HighlightStyle; label: string }[]
                ).map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() =>
                      setSettings((prev) => ({ ...prev, highlightStyle: style.id }))
                    }
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      settings.highlightStyle === style.id
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {style.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Export Resolution */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-zinc-600 whitespace-nowrap shrink-0">
                PNG 화질
              </span>
              <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-md">
                <button
                  type="button"
                  onClick={() => setSettings((prev) => ({ ...prev, exportScale: 2 }))}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    settings.exportScale === 2
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  2x 고화질
                </button>
                <button
                  type="button"
                  onClick={() => setSettings((prev) => ({ ...prev, exportScale: 1 }))}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    settings.exportScale === 1
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  1x 표준
                </button>
              </div>
            </div>
          </section>

          {/* Hidden shared file input for quick photo upload from Gallery */}
          <input
            ref={galleryPhotoInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              handleGalleryPhotoSelect(e.target.files?.[0]);
              e.target.value = '';
            }}
          />

          {/* Shared Coach Filter Bar (Gallery & Mobile Blog Preview) */}
          {(activeView === 'gallery' || activeView === 'mobile') && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1 bg-white border border-zinc-200 p-1 rounded-md">
                <button
                  type="button"
                  onClick={() => setGalleryFilter('all')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    galleryFilter === 'all'
                      ? 'bg-[#0F1B33] text-white'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  전체 코치 보기 ({coaches.length}명)
                </button>
                <button
                  type="button"
                  onClick={() => setGalleryFilter('matched')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    galleryFilter === 'matched'
                      ? 'bg-[#DC2626] text-white'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {primaryKeywordLabel
                    ? `‘${primaryKeywordLabel}’ 일치 코치만 (${matchedCoachCount}명)`
                    : `강조기업 일치만 (${matchedCoachCount}명)`}
                </button>
                <button
                  type="button"
                  onClick={() => setGalleryFilter('interviewer')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    galleryFilter === 'interviewer'
                      ? 'bg-[#B91C1C] text-white'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {primaryKeywordLabel
                    ? `‘${primaryKeywordLabel}’ 면접관 출신만 (${interviewerMatchedCount}명)`
                    : `면접관 이력 보유만 (${interviewerMatchedCount}명)`}
                </button>
              </div>

              <span className="text-xs text-zinc-500 tabular-nums">
                현재 {displayedCoaches.length}명 표시 중
              </span>
            </div>
          )}

          {/* View 1: All Cards Gallery */}
          {activeView === 'gallery' && (
            <div className="space-y-6">
              {displayedCoaches.length === 0 ? (
                <div className="bg-white border border-zinc-200 rounded-lg p-12 text-center space-y-3">
                  <p className="text-sm font-semibold text-zinc-800">
                    {galleryFilter === 'interviewer'
                      ? `‘${settings.highlightKeywords}’ 면접관 이력이 일치하는 코치가 없습니다.`
                      : `‘${settings.highlightKeywords}’ 기업이 포함된 코치가 없습니다.`}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {galleryFilter === 'interviewer'
                      ? '예: 한국도로공사, KB국민은행, IBK기업은행, 한국전력공사, 삼성전자, 현대자동차 등을 입력해보세요.'
                      : '다른 강조 기업을 입력하거나 전체 코치 보기로 전환해 확인해보세요.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setGalleryFilter('all')}
                    className="inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-[#0F1B33] rounded-md hover:bg-[#1A2E54] transition-colors cursor-pointer"
                  >
                    전체 코치 보기 ({coaches.length}명)
                  </button>
                </div>
              ) : (
                <div className="space-y-7">
                  {displayedCoaches.map((coach) => {
                    const curated = curatedMap[coach.id];
                    const isExportingThis = exportingCoachId === coach.id;
                    return (
                      <article
                        key={coach.id}
                        className="bg-white border border-zinc-200 rounded-lg p-5 space-y-4"
                      >
                        {/* Clean unboxed editorial metadata bar + direct card actions */}
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                            <h2 className="text-base font-bold text-zinc-900">
                              {coach.name} {coach.title}
                            </h2>
                            <span aria-hidden="true" className="text-zinc-300">
                              ·
                            </span>
                            <span
                              className={
                                curated.matchedKeywords.length > 0
                                  ? 'text-[#DC2626] font-semibold'
                                  : 'text-zinc-400'
                              }
                            >
                              {curated.matchedKeywords.length > 0
                                ? `강조: ${curated.matchedKeywords.join(', ')}`
                                : '강조 키워드 없음'}
                            </span>
                            {curated.matchedInterviewerTerms.length > 0 && (
                              <>
                                <span aria-hidden="true" className="text-zinc-300">
                                  ·
                                </span>
                                <span className="text-[#DC2626] font-semibold">
                                  면접관 출신: {curated.matchedInterviewerTerms.join(', ')}
                                </span>
                              </>
                            )}
                            <span aria-hidden="true" className="text-zinc-300">
                              ·
                            </span>
                            <span className="tabular-nums">
                              {curated.primaryCategory && !coach.useManualList
                                ? curated.supplementedCount > 0
                                  ? `${getCategoryKoreanLabel(curated.primaryCategory)} ${curated.primaryCategoryCount}개 + 타분야 ${curated.supplementedCount}개 보충`
                                  : `${getCategoryKoreanLabel(curated.primaryCategory)} ${curated.primaryCategoryCount}개`
                                : `선별 ${curated.items.length}개 / 원본 ${curated.totalOriginalCount}개`}
                            </span>
                            {curated.peerSectorLabel && (
                              <>
                                <span aria-hidden="true" className="text-zinc-300">
                                  ·
                                </span>
                                <span>{curated.peerSectorLabel} 중심</span>
                              </>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {/* Per-coach quick role switcher */}
                            <div className="flex items-center gap-0.5 bg-zinc-100 p-0.5 rounded-md border border-zinc-200/80">
                              {(
                                [
                                  { role: '대기업 대표코치', short: '대기업' },
                                  { role: '공기업 대표코치', short: '공기업' },
                                  { role: '금융권 대표코치', short: '금융권' },
                                ] as { role: CoachRolePreset; short: string }[]
                              ).map((item) => (
                                <button
                                  key={item.role}
                                  type="button"
                                  onClick={() => handleSetSingleCoachRole(coach.id, item.role)}
                                  className={`px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                    coach.title.trim() === item.role
                                      ? 'bg-white text-zinc-900 shadow-xs'
                                      : 'text-zinc-500 hover:text-zinc-900'
                                  }`}
                                >
                                  {item.short}
                                </button>
                              ))}
                            </div>
                            {coach.interviewerHistory.trim().length > 0 ? (
                              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 bg-zinc-50 border border-zinc-200 rounded-md hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={shouldShowInterviewerInCard(
                                    coach,
                                    curated,
                                    settings
                                  )}
                                  onChange={() => handleToggleCoachInterviewer(coach.id)}
                                  className="rounded accent-[#0F1B33] cursor-pointer"
                                />
                                면접관 이력 포함
                              </label>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedCoachId(coach.id);
                                  setActiveView('editor');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-zinc-500 bg-white border border-dashed border-zinc-300 rounded-md hover:text-zinc-800 hover:border-zinc-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                + 면접관 이력 입력
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                galleryPhotoCoachIdRef.current = coach.id;
                                galleryPhotoInputRef.current?.click();
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-md hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <ImagePlus className="w-3.5 h-3.5" />
                              {coach.photoDataUrl ? '사진 변경' : '사진 넣기'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCoachId(coach.id);
                                setActiveView('editor');
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-md hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              정보 수정
                            </button>
                            <button
                              type="button"
                              disabled={isExportingThis}
                              onClick={() => handleDownloadSinglePng(coach)}
                              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#0F1B33] rounded-md hover:bg-[#1A2E54] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              {isExportingThis ? '저장 중...' : 'PNG 다운로드'}
                            </button>
                          </div>
                        </div>

                        {/* WYSIWYG Profile Card Canvas */}
                        <div className="bg-zinc-50 border border-zinc-200/80 p-2.5 rounded-md">
                          <CoachCardCanvas
                            coach={coach}
                            curated={curated}
                            settings={settings}
                            previewScale={displayedCoaches.length > 12 ? 1.0 : 1.5}
                          />
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* View 2: Naver Mobile Blog Preview */}
          {activeView === 'mobile' && (
            <MobileBlogPreview
              coaches={displayedCoaches}
              curatedMap={curatedMap}
              settings={settings}
              onDownloadPng={handleDownloadSinglePng}
              onEditCoach={(id) => {
                setSelectedCoachId(id);
                setActiveView('editor');
              }}
              onResetFilter={() => setGalleryFilter('all')}
            />
          )}

          {/* View 3: Focused Coach Editor */}
          {activeView === 'editor' && selectedCoach && (
            <CoachEditorPanel
              coach={selectedCoach}
              curated={curatedMap[selectedCoach.id]}
              settings={settings}
              canDelete={coaches.length > 1}
              onUpdateCoach={handleUpdateCoach}
              onDeleteCoach={handleDeleteCoach}
              onDownloadPng={handleDownloadSinglePng}
              onOpenQuickImport={(targetId) => {
                setQuickImportTargetId(targetId);
                setQuickImportOpen(true);
              }}
            />
          )}
        </main>
      </div>

      {/* Quick Import Modal */}
      <QuickImportModal
        isOpen={quickImportOpen}
        targetCoachId={quickImportTargetId}
        targetCoachName={
          quickImportTargetId
            ? coaches.find((c) => c.id === quickImportTargetId)?.name
            : undefined
        }
        onClose={() => setQuickImportOpen(false)}
        onImport={handleQuickImportSubmit}
      />

      {/* Quiet Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#26211F] rounded-lg shadow-lg"
        >
          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
