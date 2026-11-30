import { useState } from 'react';
import { X } from 'lucide-react';
import { CoachProfile } from '../types/coach';
import { parseRawCoachText } from '../utils/companyCurator';

interface QuickImportModalProps {
  isOpen: boolean;
  targetCoachName?: string;
  targetCoachId?: string;
  onClose: () => void;
  onImport: (coach: CoachProfile, isUpdate: boolean) => void;
}

const SAMPLE_PLACEHOLDER = `홍길동 대기업 대표코치

* 소개
現 바로코칭 대기업 대표코치
前 대기업 인사팀 채용담당

* 합격자 배출 및 코칭기업
대기업 : 삼성전자, 현대자동차, 농심, CJ제일제당, 하이트진로, LG전자 등 다수

공기업 : 인천국제공항공사, 한국전력공사 등 다수

금융권 : KB국민은행, 신한은행 등 다수`;

export function QuickImportModal({
  isOpen,
  targetCoachName,
  targetCoachId,
  onClose,
  onImport,
}: QuickImportModalProps) {
  const [rawText, setRawText] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!rawText.trim()) {
      setError('코치 프로필 텍스트를 붙여넣어 주세요.');
      return;
    }
    const parsed = parseRawCoachText(rawText, targetCoachId);
    onImport(parsed, Boolean(targetCoachId));
    setRawText('');
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-import-title"
    >
      <div className="w-full max-w-2xl bg-white border border-zinc-200 rounded-xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200">
          <div>
            <h2 id="quick-import-title" className="text-base font-bold text-zinc-900">
              {targetCoachName
                ? `${targetCoachName} 코치 정보 텍스트로 덮어쓰기`
                : '원본 텍스트로 새 코치 빠르게 추가'}
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              소개, 대기업/공기업/금융권 목록이 포함된 기존 프로필 텍스트를 그대로 붙여넣으면 자동으로 정리됩니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1.5 text-zinc-400 hover:text-zinc-700 rounded-md transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <textarea
            rows={12}
            value={rawText}
            onChange={(e) => {
              setRawText(e.target.value);
              setError(null);
            }}
            placeholder={SAMPLE_PLACEHOLDER}
            className="w-full px-4 py-3 text-sm leading-relaxed border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-900/15 focus:border-zinc-400"
          />
          {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
        </div>

        <div className="flex items-center justify-end gap-2 px-6 py-4 bg-zinc-50 border-t border-zinc-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-md hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            취소
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#26211F] rounded-md hover:bg-[#3A3330] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {targetCoachId ? '텍스트로 정보 업데이트' : '새 코치 추가하기'}
          </button>
        </div>
      </div>
    </div>
  );
}
