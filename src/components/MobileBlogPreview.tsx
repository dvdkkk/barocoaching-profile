import { Download, Smartphone } from 'lucide-react';
import { CoachProfile, CuratedResult, RenderSettings } from '../types/coach';
import {
  CARD_LOGICAL_WIDTH,
  getCardLogicalHeight,
} from '../utils/renderProfileCanvas';
import { CoachCardCanvas } from './CoachCardCanvas';

interface MobileBlogPreviewProps {
  coaches: CoachProfile[];
  curatedMap: Record<string, CuratedResult>;
  settings: RenderSettings;
  onDownloadPng: (coach: CoachProfile) => void;
  onEditCoach: (coachId: string) => void;
  onResetFilter?: () => void;
}

export function MobileBlogPreview({
  coaches,
  curatedMap,
  settings,
  onDownloadPng,
  onEditCoach,
  onResetFilter,
}: MobileBlogPreviewProps) {
  const primaryKeyword =
    settings.highlightKeywords.split(/[,/\n]+/)[0]?.trim() || '주요 기업';

  if (coaches.length === 0) {
    return (
      <div className="bg-white border border-zinc-200 rounded-lg p-12 text-center space-y-3">
        <p className="text-sm font-semibold text-zinc-800">
          현재 필터 조건에 해당하는 코치가 없습니다.
        </p>
        <p className="text-xs text-zinc-500">
          다른 강조 기업을 입력하거나 전체 코치 보기로 전환해 모바일 미리보기를 확인해보세요.
        </p>
        {onResetFilter && (
          <button
            type="button"
            onClick={onResetFilter}
            className="inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-[#0F1B33] rounded-md hover:bg-[#1A2E54] transition-colors cursor-pointer"
          >
            전체 코치 보기
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
      {/* Smartphone Naver Mobile Blog Simulator */}
      <div className="xl:col-span-6 flex flex-col items-center">
        <div className="w-full max-w-[404px] bg-white border border-zinc-300 rounded-[28px] p-3 shadow-sm">
          {/* Clean mobile top bar */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-100">
            <span className="text-sm font-extrabold tracking-tight text-[#03C75A]">
              NAVER 블로그
            </span>
            <span className="text-xs text-zinc-500 font-mono-tabular">390px 모바일 기준</span>
          </div>

          {/* Mobile Article Body */}
          <div className="px-4 py-5 space-y-5 max-h-[78vh] overflow-y-auto bg-white rounded-b-[20px]">
            <header className="space-y-1.5 border-b border-zinc-100 pb-4">
              <p className="text-xs text-zinc-500">바로코칭 대기업 합격 가이드</p>
              <h3 className="text-[19px] font-bold leading-snug text-zinc-900 text-balance">
                [{primaryKeyword} 취업 준비] 실제 합격자 배출 대표코치 라인업 안내
              </h3>
              <p className="text-xs text-zinc-400">바로코칭 공식 블로그 · 모바일 본문 미리보기</p>
            </header>

            <p className="text-[14px] leading-relaxed text-zinc-700">
              {primaryKeyword} 및 동종 주요 대기업 합격자를 다수 배출한 바로코칭 대표코치진입니다.
              아래 프로필 이미지를 통해 각 코치님의 주요 코칭 기업과 경력을 확인해보세요.
            </p>

            {/* Stacked Horizontal Profile Cards at actual Naver Mobile Blog width */}
            <div className="space-y-4">
              {coaches.map((coach) => (
                <figure key={coach.id} className="space-y-1.5">
                  <div className="overflow-hidden bg-white">
                    <CoachCardCanvas
                      coach={coach}
                      curated={curatedMap[coach.id]}
                      settings={settings}
                      previewScale={1.25}
                    />
                  </div>
                  <figcaption className="flex items-center justify-between text-[11px] text-zinc-500 px-0.5">
                    <span>
                      {coach.name} {coach.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDownloadPng(coach)}
                      className="text-zinc-700 hover:text-zinc-950 font-medium underline underline-offset-2 cursor-pointer"
                    >
                      PNG 저장
                    </button>
                  </figcaption>
                </figure>
              ))}
            </div>

            <p className="text-[13px] leading-relaxed text-zinc-500 pt-2 border-t border-zinc-100">
              모바일 화면에서도 글자가 뭉개지지 않도록 가로형 대형 서체와 선별 기업 구성으로 최적화되어 있습니다.
            </p>
          </div>
        </div>
      </div>

      {/* Right Side Readability Guide & Quick Download List */}
      <div className="xl:col-span-6 space-y-6">
        <section className="bg-white border border-zinc-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2 text-zinc-900">
            <Smartphone className="w-4 h-4 text-zinc-700" />
            <h2 className="text-base font-bold">네이버 모바일 블로그 최적화 점검</h2>
          </div>
          <p className="text-sm leading-relaxed text-zinc-600">
            좌측 화면은 스마트폰(가로 390px) 네이버 블로그 본문에 PNG 이미지를 업로드했을 때의 실제 크기 비율입니다.
            선택한 표시 기업 수(최대 50개)에 맞춰 카드 높이가 자동으로 최적화되어 여백 낭비나 잘림 없이 또렷하게 읽힙니다.
          </p>

          <div className="grid grid-cols-3 gap-4 pt-3 border-t border-zinc-100">
            <div>
              <div className="text-xs text-zinc-500">출력 해상도</div>
              <div className="text-sm font-bold text-zinc-900 font-mono-tabular mt-0.5">
                {CARD_LOGICAL_WIDTH * settings.exportScale} ×{' '}
                {getCardLogicalHeight(settings) * settings.exportScale} px
              </div>
            </div>
            <div>
              <div className="text-xs text-zinc-500">강조 키워드</div>
              <div className="text-sm font-bold text-[#DC2626] mt-0.5 truncate">
                {settings.highlightKeywords || '미지정'}
              </div>
            </div>
            <div>
              <div className="text-xs text-zinc-500">최대 표시 기업</div>
              <div className="text-sm font-bold text-zinc-900 font-mono-tabular mt-0.5">
                {settings.maxCompanies}개
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white border border-zinc-200 rounded-lg divide-y divide-zinc-100">
          <div className="px-6 py-4">
            <h3 className="text-sm font-bold text-zinc-900">코치별 개별 PNG 다운로드</h3>
          </div>
          {coaches.map((coach) => {
            const curated = curatedMap[coach.id];
            return (
              <div
                key={coach.id}
                className="px-6 py-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-zinc-900">
                    {coach.name} {coach.title}
                  </div>
                  <div className="text-xs text-zinc-500 mt-0.5 flex flex-wrap items-center gap-1.5">
                    <span className="tabular-nums">
                      표시 {curated.items.length}개 / 전체 {curated.totalOriginalCount}개
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        curated.matchedKeywords.length > 0
                          ? 'text-[#DC2626] font-medium'
                          : 'text-zinc-400'
                      }
                    >
                      {curated.matchedKeywords.length > 0
                        ? `강조 매칭: ${curated.matchedKeywords.join(', ')}`
                        : '강조 키워드 미포함'}
                    </span>
                    {curated.matchedInterviewerTerms.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#DC2626] font-semibold">
                          면접관 출신: {curated.matchedInterviewerTerms.join(', ')}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEditCoach(coach.id)}
                    className="px-3 py-1.5 text-xs font-medium text-zinc-700 border border-zinc-200 rounded-md hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    수정
                  </button>
                  <button
                    type="button"
                    onClick={() => onDownloadPng(coach)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#26211F] rounded-md hover:bg-[#3A3330] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    PNG 다운로드
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
