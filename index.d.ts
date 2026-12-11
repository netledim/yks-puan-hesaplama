export interface YokRankLimitRule {
  readonly name: string;
  readonly scoreType: string;
  readonly maxRank: number;
}

export type YokRankLimitKey =
  | "tip"
  | "dis_hekimligi"
  | "eczacilik"
  | "hukuk"
  | "mimarlik"
  | "muhendislik"
  | "ogretmenlik";

export const YOK_RANK_LIMITS: Readonly<Record<YokRankLimitKey, YokRankLimitRule>>;

export interface ObpResult {
  diplomaScore: number;
  obp: number;
  isBroken: boolean;
  placementBonus: number;
}

export interface BrokenObpDeficitResult {
  normalBonus: number;
  brokenBonus: number;
  pointLoss: number;
  approxTytNetNeeded: number;
  approxAytNetNeeded: number;
}

export interface YksScoreInput {
  tyt?: { turkce?: number; sosyal?: number; matematik?: number; fen?: number };
  ayt?: {
    matematik?: number;
    fizik?: number;
    kimya?: number;
    biyoloji?: number;
    edebiyat?: number;
    tarih1?: number;
    cografya1?: number;
    tarih2?: number;
    cografya2?: number;
    felsefe?: number;
    din?: number;
  };
  ydtNet?: number;
  diplomaScore?: number;
  isBrokenObp?: boolean;
}

export interface YksScoreEstimate {
  obp: ObpResult;
  raw: { tyt: number; say: number; ea: number; soz: number; dil: number };
  placement: { tyt: number; say: number; ea: number; soz: number; dil: number };
}

export interface RankLimitCheckResult extends YokRankLimitRule {
  rank: number;
  isEligible: boolean;
  gap: number;
}

export function calculateNet(correct: number, wrong?: number): number;
export function calculateObp(diplomaScore: number, isBroken?: boolean): ObpResult;
export function calculateBrokenObpDeficit(diplomaScore: number): BrokenObpDeficitResult;
export function estimateYksScores(input?: YksScoreInput): YksScoreEstimate;
export function checkRankLimit(departmentKey: YokRankLimitKey, rank: number): RankLimitCheckResult;
