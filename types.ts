
export interface ScoreDetail {
  score: number;
  reasoning: string;
}

export interface HeadlineScores {
  curiosity_gap: ScoreDetail;
  clarity: ScoreDetail;
  emotional_pull: ScoreDetail;
  specificity: ScoreDetail;
  audience_fit: ScoreDetail;
}

export interface AnalysisResult {
  headline: string;
  scores: HeadlineScores;
  overall_hook_score: number;
  improvement_suggestions: string[];
}

export enum LoadingState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  ERROR = 'ERROR',
  SUCCESS = 'SUCCESS'
}
