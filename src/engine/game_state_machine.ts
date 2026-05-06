/**
 * 游戏状态机
 * 实现闯关游戏的核心状态流转
 */

import { GameStatus, GameState, RoundResult, DrillResult } from './types.js';
import { DatabaseManager } from '../db/database.js';

export class GameStateMachine {
  private state: GameState;
  private db: DatabaseManager;
  private roundResults: RoundResult[] = [];

  constructor(sessionId: number, configName: string, difficulty: string, totalRounds: number, db: DatabaseManager) {
    this.db = db;
    this.state = {
      sessionId,
      status: GameStatus.INITIAL,
      currentRound: 1,
      totalRounds,
      configName,
      difficulty,
      startTime: null,
      pauseTime: null,
      totalPausedTime: 0,
      roundStartTime: null,
      roundTimeLimit: 0,
      elapsedRoundTime: 0,
      submittedCategories: new Set()
    };
  }

  /**
   * 初始化游戏
   */
  init(): void {
    this.state.status = GameStatus.IN_PROGRESS;
    this.state.startTime = new Date();
    this.state.roundStartTime = new Date();

    // 更新数据库中的 session 状态
    const session = this.db.getSession(this.state.sessionId);
    if (session) {
      // session 已创建，状态更新为 in_progress
    }

    this.db.logAction(
      this.state.sessionId,
      'game_init',
      `游戏初始化开始, 难度: ${this.state.difficulty}, 总轮次: ${this.state.totalRounds}`
    );
  }

  /**
   * 开始指定轮次
   */
  startRound(roundNumber: number, timeLimitMinutes: number): void {
    if (this.state.status !== GameStatus.IN_PROGRESS) {
      throw new Error(`无法开始轮次: 游戏状态为 ${this.state.status}`);
    }

    if (roundNumber !== this.state.currentRound) {
      throw new Error(`轮次不匹配: 预期 ${this.state.currentRound}, 实际 ${roundNumber}`);
    }

    this.state.currentRound = roundNumber;
    this.state.roundStartTime = new Date();
    this.state.roundTimeLimit = timeLimitMinutes * 60 * 1000; // 转换为毫秒
    this.state.elapsedRoundTime = 0;

    this.db.logAction(
      this.state.sessionId,
      'round_start',
      `第 ${roundNumber} 轮开始, 时间限制: ${timeLimitMinutes} 分钟`
    );
  }

  /**
   * 提交当前轮次材料
   */
  submitMaterial(
    category: string,
    submittedItemIds: string[],
    missingItemIds: string[],
    formatErrors: Array<{ itemId: string; expected: string; actual: string }>,
    score: number,
    maxScore: number
  ): RoundResult {
    if (this.state.status !== GameStatus.IN_PROGRESS) {
      throw new Error(`无法提交: 游戏状态为 ${this.state.status}`);
    }

    // 计算本轮用时
    const now = new Date();
    const roundTimeSpent = this.state.roundStartTime
      ? now.getTime() - this.state.roundStartTime.getTime()
      : 0;

    // 计算超时扣分
    const overtime = Math.max(0, roundTimeSpent - this.state.roundTimeLimit);
    const overtimeMinutes = Math.floor(overtime / 60000);

    const bonuses: string[] = [];
    const penalties: string[] = [];

    // 超时扣分
    if (overtimeMinutes > 0) {
      penalties.push(`超时 ${overtimeMinutes} 分钟`);
    }

    // 首次提交该类别加分
    if (!this.state.submittedCategories.has(category)) {
      this.state.submittedCategories.add(category);
      bonuses.push(`首次提交 ${category} 类材料`);
    }

    const result: RoundResult = {
      roundNumber: this.state.currentRound,
      category,
      submittedItems: submittedItemIds,
      missingItems: missingItemIds,
      formatErrors,
      score,
      maxScore,
      timeSpent: Math.floor(roundTimeSpent / 1000),
      bonuses,
      penalties
    };

    this.roundResults.push(result);

    // 更新数据库
    this.db.addScoreRecord(
      this.state.sessionId,
      category,
      score,
      maxScore,
      this.state.currentRound
    );

    this.db.logAction(
      this.state.sessionId,
      'material_submitted',
      JSON.stringify({
        round: this.state.currentRound,
        category,
        score,
        missingCount: missingItemIds.length,
        overtimeMinutes
      })
    );

    return result;
  }

  /**
   * 进入下一轮或结束游戏
   */
  advanceRound(): boolean {
    if (this.state.currentRound >= this.state.totalRounds) {
      // 游戏结束
      this.state.status = GameStatus.COMPLETED;
      this.db.endSession(this.state.sessionId, 'completed');
      this.db.logAction(this.state.sessionId, 'game_completed', '游戏正常完成');
      return false;
    }

    this.state.currentRound++;
    this.state.roundStartTime = null; // 下一轮开始时再设置

    this.db.logAction(
      this.state.sessionId,
      'round_advanced',
      `进入第 ${this.state.currentRound} 轮`
    );

    return true;
  }

  /**
   * 暂停游戏
   */
  pause(): void {
    if (this.state.status !== GameStatus.IN_PROGRESS) {
      throw new Error(`无法暂停: 游戏状态为 ${this.state.status}`);
    }

    this.state.status = GameStatus.PAUSED;
    this.state.pauseTime = new Date();

    this.db.logAction(this.state.sessionId, 'game_paused', '游戏暂停');
  }

  /**
   * 恢复游戏
   */
  resume(): void {
    if (this.state.status !== GameStatus.PAUSED) {
      throw new Error(`无法恢复: 游戏状态为 ${this.state.status}`);
    }

    // 计算暂停时长并累加
    if (this.state.pauseTime) {
      const pauseDuration = new Date().getTime() - this.state.pauseTime.getTime();
      this.state.totalPausedTime += pauseDuration;
    }

    this.state.status = GameStatus.IN_PROGRESS;
    this.state.pauseTime = null;

    this.db.logAction(this.state.sessionId, 'game_resumed', '游戏恢复');
  }

  /**
   * 结束游戏（主动放弃）
   */
  abandon(): void {
    this.state.status = GameStatus.ABANDONED;
    this.db.endSession(this.state.sessionId, 'abandoned');

    this.db.logAction(this.state.sessionId, 'game_abandoned', '游戏被放弃');
  }

  /**
   * 结束游戏（超时）
   */
  timeout(): void {
    this.state.status = GameStatus.COMPLETED;
    this.db.endSession(this.state.sessionId, 'timeout');

    this.db.logAction(this.state.sessionId, 'game_timeout', '游戏超时结束');
  }

  /**
   * 获取当前状态
   */
  getState(): GameState {
    return { ...this.state };
  }

  /**
   * 获取当前轮次已用时间（毫秒）
   */
  getElapsedRoundTime(): number {
    if (!this.state.roundStartTime) return 0;

    if (this.state.status === GameStatus.PAUSED && this.state.pauseTime) {
      // 暂停时，返回暂停时刻的时间
      return this.state.elapsedRoundTime;
    }

    // 进行中，返回当前时间 - 开始时间
    return new Date().getTime() - this.state.roundStartTime.getTime();
  }

  /**
   * 检查是否超时
   */
  isRoundTimeout(): boolean {
    return this.getElapsedRoundTime() > this.state.roundTimeLimit;
  }

  /**
   * 获取游戏结果
   */
  getResult(): DrillResult {
    const totalScore = this.roundResults.reduce((sum, r) => sum + r.score, 0);
    const maxPossibleScore = this.roundResults.reduce((sum, r) => sum + r.maxScore, 0);

    let totalTime = 0;
    for (const r of this.roundResults) {
      totalTime += r.timeSpent;
    }

    // 计算实际游戏时间（排除暂停）
    if (this.state.startTime) {
      const endTime = new Date();
      totalTime = Math.floor((endTime.getTime() - this.state.startTime.getTime() - this.state.totalPausedTime) / 1000);
    }

    return {
      sessionId: this.state.sessionId,
      totalScore,
      maxPossibleScore,
      rounds: [...this.roundResults],
      totalTime,
      difficulty: this.state.difficulty,
      achievements: [], // 成就系统在另一模块处理
      startedAt: this.state.startTime?.toISOString() || '',
      completedAt: new Date().toISOString()
    };
  }

  /**
   * 获取已完成的轮次结果
   */
  getRoundResults(): RoundResult[] {
    return [...this.roundResults];
  }

  /**
   * 获取当前轮次信息
   */
  getCurrentRound(): number {
    return this.state.currentRound;
  }

  /**
   * 获取总轮次
   */
  getTotalRounds(): number {
    return this.state.totalRounds;
  }

  /**
   * 获取当前状态
   */
  getStatus(): GameStatus {
    return this.state.status;
  }

  /**
   * 更新当前轮已用时间（用于计时器更新）
   */
  updateElapsedRoundTime(): void {
    if (this.state.roundStartTime && this.state.status === GameStatus.IN_PROGRESS) {
      this.state.elapsedRoundTime = new Date().getTime() - this.state.roundStartTime.getTime();
    }
  }
}