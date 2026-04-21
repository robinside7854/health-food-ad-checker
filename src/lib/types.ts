export type Severity = 'critical' | 'warning' | 'info';
export type Medium = 'naver' | 'kakao' | 'meta' | 'google' | 'landing';
export type HealthFoodCategory = '프로바이오틱스' | '오메가3' | '루테인' | '홍삼' | '비타민' | '관절·연골' | '다이어트' | '간·피로' | '기타';

export interface MediumLimit {
  title: number;
  desc: number;
}

export const MEDIUM_LIMITS: Record<Medium, MediumLimit> = {
  naver:   { title: 15, desc: 45 },
  kakao:   { title: 20, desc: 50 },
  meta:    { title: 40, desc: 125 },
  google:  { title: 30, desc: 90 },
  landing: { title: 999, desc: 9999 },
};

export const MEDIUM_LABELS: Record<Medium, string> = {
  naver:   '네이버 SA',
  kakao:   '카카오 BA',
  meta:    '메타 피드',
  google:  '구글 PMax',
  landing: '랜딩페이지',
};

export interface ViolationItem {
  id: string;
  severity: Severity;
  category: string;
  title: string;
  description: string;
  matchedText: string;
  law?: string;
  suggestion?: string;
}

export interface RequiredCheck {
  id: string;
  name: string;
  description: string;
  passed: boolean;
  required: boolean;
}

export interface RuleCheckResult {
  violations: ViolationItem[];
  warnings: ViolationItem[];
  requiredChecks: RequiredCheck[];
  score: number;
}

export interface RevisedExample {
  angle: string;
  text: string;
  appealType?: 'function' | 'ingredient' | 'lifestyle' | 'offer' | 'social';
}

export interface AIAnalysisResult {
  overallAssessment: string;
  riskLevel: 'high' | 'medium' | 'low';
  suggestions: string[];
  revisedExamples?: RevisedExample[];
  mediaSpecific?: string;
  additionalViolations: ViolationItem[];
}

export interface AnalysisResult {
  ruleCheck: RuleCheckResult;
  aiAnalysis: AIAnalysisResult | null;
  timestamp: string;
  adText: string;
  medium: Medium;
  category: HealthFoodCategory;
}

export interface AnalyzeRequest {
  adText: string;
  medium: Medium;
  category: HealthFoodCategory;
  ownArchive?: { label: string; text: string; approvalNumber?: string }[];
  competitorArchive?: { competitorName: string; keyword?: string; text: string }[];
}
