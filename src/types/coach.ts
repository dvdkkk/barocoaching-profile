export type SilhouetteGender = 'male' | 'female';

export type CompanyCategory = 'major' | 'publicSector' | 'finance';

export type CoachRolePreset =
  | '대기업 대표코치'
  | '공기업 대표코치'
  | '금융권 대표코치';

export type CardThemeId = 'navy' | 'charcoal' | 'forest';

export type HighlightStyle = 'hand-circle' | 'hand-circle-bold' | 'red-underline';

export type FontSizePreset = 'normal' | 'large' | 'xlarge';

export type ExportScale = 1 | 2;

export type CoachFilterMode = 'all' | 'matched' | 'interviewer';

export interface CoachProfile {
  id: string;
  name: string;
  title: string;
  bannerTitle: string;
  endingSuffix: string;
  silhouette?: SilhouetteGender;
  photoDataUrl: string | null;
  photoZoom: number;
  photoOffsetY: number;
  introLines: string[];
  interviewerHistory: string;
  includeInterviewerInCard: boolean;
  hideMatchedInterviewer?: boolean;
  companies: {
    major: string[];
    publicSector: string[];
    finance: string[];
  };
  useManualList: boolean;
  manualCompanyList: string;
  customHighlightOverride: string;
}

export interface RenderSettings {
  highlightKeywords: string;
  maxCompanies: number;
  fontSizePreset: FontSizePreset;
  introFontPreset: FontSizePreset;
  highlightStyle: HighlightStyle;
  cardTheme: CardThemeId;
  exportScale: ExportScale;
  showFocusSubtitle: boolean;
  autoShowMatchedInterviewer: boolean;
}

export interface CuratedCompanyItem {
  name: string;
  category: CompanyCategory;
  isHighlighted: boolean;
  isPeer: boolean;
  isFamous: boolean;
}

export interface InterviewerToken {
  text: string;
  separator: string;
  isHighlighted: boolean;
  isSuffix?: boolean;
}

export interface CuratedResult {
  items: CuratedCompanyItem[];
  matchedKeywords: string[];
  interviewerTokens: InterviewerToken[];
  matchedInterviewerTerms: string[];
  totalOriginalCount: number;
  peerSectorLabel: string | null;
  primaryCategory: CompanyCategory | null;
  primaryCategoryCount: number;
  supplementedCount: number;
}

export interface RenderMetrics {
  overflowed: boolean;
  displayedCount: number;
  matchedTerms: string[];
  linesUsed: number;
  maxLines: number;
}
