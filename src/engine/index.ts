/**
 * 游戏引擎模块导出
 */

export * from './types.js';
export { GameStateMachine } from './game_state_machine.js';
export { ScoringEngine } from './scoring_engine.js';
export { GapDetector } from './gap_detector.js';
export type {
  ScoringResult,
  ScoringDetail,
  CategoryScore,
  LeaderboardEntry
} from './scoring_engine.js';
export type {
  GapItem,
  GapReport,
  CategoryGap
} from './gap_detector.js';