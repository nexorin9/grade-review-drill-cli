/**
 * 游戏引擎类型定义
 */

/**
 * 游戏状态
 */
export enum GameStatus {
  INITIAL = 'initial',         // 初始化
  IN_PROGRESS = 'in_progress', // 进行中
  PAUSED = 'paused',          // 暂停
  COMPLETED = 'completed',    // 已完成
  ABANDONED = 'abandoned'     // 已放弃
}

/**
 * 单轮提交结果
 */
export interface RoundResult {
  roundNumber: number;
  category: string;
  submittedItems: string[];      // 已提交的材料ID列表
  missingItems: string[];       // 缺失的材料ID列表
  formatErrors: Array<{ itemId: string; expected: string; actual: string }>;
  score: number;
  maxScore: number;
  timeSpent: number;           // 秒
  bonuses: string[];           // 获得的奖励说明
  penalties: string[];          // 被扣分的原因
}

/**
 * 单次闯关结果
 */
export interface DrillResult {
  sessionId: number;
  totalScore: number;
  maxPossibleScore: number;
  rounds: RoundResult[];
  totalTime: number;           // 总耗时（秒）
  difficulty: string;
  achievements: string[];     // 解锁的成就
  startedAt: string;
  completedAt: string;
}

/**
 * 游戏状态机状态
 */
export interface GameState {
  sessionId: number;
  status: GameStatus;
  currentRound: number;
  totalRounds: number;
  configName: string;
  difficulty: string;
  startTime: Date | null;
  pauseTime: Date | null;
  totalPausedTime: number;     // 累计暂停时长（毫秒）
  roundStartTime: Date | null;
  roundTimeLimit: number;     // 本轮时间限制（毫秒）
  elapsedRoundTime: number;   // 本轮已用时间（毫秒）
  submittedCategories: Set<string>;
}

/**
 * 轮次信息
 */
export interface RoundInfo {
  number: number;
  name: string;
  categories: string[];
  timeLimit: number;           // 分钟
  description?: string;
}

/**
 * 成就定义
 */
export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;               // emoji 或 ASCII
  condition: string;         // 解锁条件描述
  unlockedAt?: Date;
}