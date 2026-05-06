/**
 * 计分引擎
 * 实现材料提交计分、首次发现加分、重复遗漏扣分、积分排行榜逻辑
 */

import { DatabaseManager } from '../db/database.js';
import { MaterialItem, MaterialConfig } from '../config/types.js';

export interface ScoringResult {
  /** 本次提交得分 */
  score: number;
  /** 本次提交最高可得分 */
  maxScore: number;
  /** 首次提交加分 */
  firstSubmissionBonus: number;
  /** 超时扣分 */
  timeoutPenalty: number;
  /** 遗漏扣分 */
  missingPenalty: number;
  /** 得分明细 */
  details: ScoringDetail[];
  /** 加分原因 */
  bonuses: string[];
  /** 扣分原因 */
  penalties: string[];
}

export interface ScoringDetail {
  itemId: string;
  itemName: string;
  category: string;
  basePoints: number;
  earnedPoints: number;
  bonus: number;
  penalty: number;
  status: 'submitted' | 'missing' | 'format_error';
}

export interface CategoryScore {
  category: string;
  score: number;
  maxScore: number;
  submittedCount: number;
  missingCount: number;
}

export interface LeaderboardEntry {
  rank: number;
  sessionId: number;
  totalScore: number;
  configName: string;
  difficulty: string;
  startTime: string;
  endTime: string | null;
}

export class ScoringEngine {
  private db: DatabaseManager;
  private sessionId: number;
  private config: MaterialConfig;
  /** 已提交的物品ID集合（跨轮次累积） */
  private submittedItemIds: Set<string> = new Set();
  /** 已提交物品的记录（用于检测重复遗漏） */
  private previouslySubmittedItems: Set<string> = new Set();

  constructor(sessionId: number, config: MaterialConfig, db: DatabaseManager) {
    this.sessionId = sessionId;
    this.config = config;
    this.db = db;
    this.loadSubmittedItems();
  }

  /**
   * 从数据库加载已提交的物品
   */
  private loadSubmittedItems(): void {
    const scores = this.db.getSessionScores(this.sessionId);
    // scores 结构: { session_id, category, score, max_score, round_num, submitted_at }
    // 每次提交我们需要在评估时跟踪，因此这里只加载历史最高分信息
    // submittedItemIds 的追踪在实际提交时进行
  }

  /**
   * 评估一轮提交
   * @param category 提交的类别
   * @param submittedItemIds 本轮提交的物品ID列表
   * @param missingItemIds 缺失的物品ID列表
   * @param formatErrors 格式错误的列表
   * @param overtimeMinutes 超时分钟数
   * @param isFirstSubmissionCategory 是否为首次提交该类别
   */
  evaluate(
    category: string,
    submittedItemIds: string[],
    missingItemIds: string[],
    formatErrors: Array<{ itemId: string; expected: string; actual: string }>,
    overtimeMinutes: number,
    isFirstSubmissionCategory: boolean
  ): ScoringResult {
    const details: ScoringDetail[] = [];
    let score = 0;
    let maxScore = 0;
    let firstSubmissionBonus = 0;
    let timeoutPenalty = 0;
    let missingPenalty = 0;
    const bonuses: string[] = [];
    const penalties: string[] = [];

    // 构建格式错误映射
    const formatErrorMap = new Map<string, { expected: string; actual: string }>();
    for (const err of formatErrors) {
      formatErrorMap.set(err.itemId, { expected: err.expected, actual: err.actual });
    }

    // 获取该类别的材料项
    const categoryItems = this.config.items.filter(item => item.category === category);

    // 计算总分（基于配置中的分值）
    for (const item of categoryItems) {
      maxScore += item.points;
    }

    // 处理已提交的物品
    for (const itemId of submittedItemIds) {
      const item = this.config.items.find(i => i.id === itemId);
      if (!item) continue;

      const detail: ScoringDetail = {
        itemId: item.id,
        itemName: item.name,
        category: item.category,
        basePoints: item.points,
        earnedPoints: item.points,
        bonus: 0,
        penalty: 0,
        status: 'submitted'
      };

      // 检查是否是首次提交该物品
      const isFirstSubmission = !this.previouslySubmittedItems.has(itemId);
      if (isFirstSubmission) {
        // 首次提交加分
        detail.bonus = 5;
        firstSubmissionBonus += 5;
        this.submittedItemIds.add(itemId);
        this.previouslySubmittedItems.add(itemId);
      }

      // 检查格式错误
      if (formatErrorMap.has(itemId)) {
        detail.status = 'format_error';
        // 格式错误：只给一半分数
        detail.earnedPoints = Math.floor(item.points / 2);
        detail.penalty = detail.earnedPoints;
      }

      score += detail.earnedPoints + detail.bonus;
      details.push(detail);
    }

    // 处理缺失的物品
    for (const itemId of missingItemIds) {
      const item = this.config.items.find(i => i.id === itemId);
      if (!item) continue;

      const detail: ScoringDetail = {
        itemId: item.id,
        itemName: item.name,
        category: item.category,
        basePoints: item.points,
        earnedPoints: 0,
        bonus: 0,
        penalty: 0,
        status: 'missing'
      };

      // 检查是否之前提交过该物品（重复遗漏）
      if (this.previouslySubmittedItems.has(itemId)) {
        // 重复遗漏扣分
        detail.penalty = 2;
        missingPenalty += 2;
        penalties.push(`${item.name} 重复遗漏 -2 分`);
      } else {
        // 首次遗漏不得分
        detail.penalty = item.points;
      }

      score += detail.earnedPoints - detail.penalty;
      details.push(detail);
    }

    // 超时扣分
    if (overtimeMinutes > 0) {
      timeoutPenalty = overtimeMinutes;
      penalties.push(`超时 ${overtimeMinutes} 分钟 -${overtimeMinutes} 分`);
    }

    // 首次提交类别加分
    if (isFirstSubmissionCategory) {
      firstSubmissionBonus += 5;
      bonuses.push(`首次提交 ${category} 类材料 +5 分`);
    }

    // 总分 = 得分 - 超时扣分 - 重复遗漏扣分
    score = Math.max(0, score - timeoutPenalty - missingPenalty);

    return {
      score,
      maxScore,
      firstSubmissionBonus,
      timeoutPenalty,
      missingPenalty,
      details,
      bonuses,
      penalties
    };
  }

  /**
   * 计算指定类别的得分
   */
  calculateCategoryScore(category: string): CategoryScore {
    const categoryItems = this.config.items.filter(item => item.category === category);
    let score = 0;
    let maxScore = 0;
    let submittedCount = 0;
    let missingCount = 0;

    for (const item of categoryItems) {
      maxScore += item.points;
      if (this.submittedItemIds.has(item.id)) {
        score += item.points;
        submittedCount++;
      } else {
        missingCount++;
      }
    }

    return {
      category,
      score,
      maxScore,
      submittedCount,
      missingCount
    };
  }

  /**
   * 计算总分
   */
  calculateTotalScore(): { score: number; maxScore: number; submittedCount: number; missingCount: number } {
    let score = 0;
    let maxScore = 0;
    let submittedCount = 0;
    let missingCount = 0;

    for (const item of this.config.items) {
      maxScore += item.points;
      if (this.submittedItemIds.has(item.id)) {
        score += item.points;
        submittedCount++;
      } else {
        missingCount++;
      }
    }

    return { score, maxScore, submittedCount, missingCount };
  }

  /**
   * 获取积分排行榜
   */
  getLeaderboard(limit: number = 10): LeaderboardEntry[] {
    const entries = this.db.getLeaderboard(limit);
    return entries.map((entry, index) => ({
      rank: index + 1,
      sessionId: entry.session_id,
      totalScore: entry.total_score,
      configName: entry.config_name,
      difficulty: entry.difficulty,
      startTime: entry.start_time,
      endTime: entry.end_time
    }));
  }

  /**
   * 记录已提交的物品（跨轮次追踪）
   */
  recordSubmittedItems(itemIds: string[]): void {
    for (const id of itemIds) {
      this.submittedItemIds.add(id);
      this.previouslySubmittedItems.add(id);
    }
  }

  /**
   * 获取已提交的物品ID列表
   */
  getSubmittedItemIds(): string[] {
    return Array.from(this.submittedItemIds);
  }

  /**
   * 获取指定类别的提交状态
   */
  getCategorySubmissionStatus(category: string): { submitted: string[]; missing: string[] } {
    const categoryItems = this.config.items.filter(item => item.category === category);
    const submitted: string[] = [];
    const missing: string[] = [];

    for (const item of categoryItems) {
      if (this.submittedItemIds.has(item.id)) {
        submitted.push(item.id);
      } else {
        missing.push(item.id);
      }
    }

    return { submitted, missing };
  }
}

export default ScoringEngine;