/**
 * 差距检测引擎
 * 将配置材料清单与实际扫描结果比对，输出缺失项清单和差距报告
 */

import type { MaterialItem, MaterialConfig } from '../config/types.js';
import type { ScanResult, FormatError } from '../scanner/types.js';
import { GameStatus } from './types.js';

export interface GapItem {
  itemId: string;
  itemName: string;
  category: string;
  pathPattern: string;
  expectedFormats: string[];
  actualFormat?: string;
  isMissing: boolean;
  isFormatError: boolean;
  priority: number;
  points: number;
}

export interface GapReport {
  totalItems: number;
  submittedItems: number;
  missingItems: number;
  formatErrors: number;
  completionRate: number;
  totalPoints: number;
  earnedPoints: number;
  missingPoints: number;
  byCategory: CategoryGap[];
  topMissingItems: GapItem[];
  topFormatErrors: GapItem[];
  suggestions: string[];
  generatedAt: string;
}

export interface CategoryGap {
  category: string;
  totalItems: number;
  submittedItems: number;
  missingItems: number;
  completionRate: number;
  score: number;
  maxScore: number;
}

export class GapDetector {
  private config: MaterialConfig;
  private scanResult: ScanResult | null = null;
  /** 已提交的物品ID集合 */
  private submittedItemIds: Set<string> = new Set();
  /** 格式错误的物品ID集合 */
  private formatErrorItemIds: Set<string> = new Set();
  /** 格式错误详情 */
  private formatErrors: Array<{ itemId: string; expected: string; actual: string }> = [];

  constructor(config: MaterialConfig) {
    this.config = config;
  }

  /**
   * 更新扫描结果
   */
  updateScanResult(scanResult: ScanResult): void {
    this.scanResult = scanResult;
  }

  /**
   * 记录已提交的物品
   */
  recordSubmittedItems(itemIds: string[]): void {
    for (const id of itemIds) {
      this.submittedItemIds.add(id);
    }
  }

  /**
   * 记录格式错误的物品
   */
  recordFormatErrors(errors: Array<{ itemId: string; expected: string; actual: string }>): void {
    this.formatErrors = errors;
    for (const err of errors) {
      this.formatErrorItemIds.add(err.itemId);
    }
  }

  /**
   * 检测差距
   */
  detect(): GapItem[] {
    const gapItems: GapItem[] = [];

    for (const item of this.config.items) {
      const isMissing = !this.submittedItemIds.has(item.id);
      const isFormatError = this.formatErrorItemIds.has(item.id);
      const formatError = this.formatErrors.find(e => e.itemId === item.id);

      gapItems.push({
        itemId: item.id,
        itemName: item.name,
        category: item.category,
        pathPattern: item.pathPattern,
        expectedFormats: item.fileFormats,
        actualFormat: formatError?.actual,
        isMissing,
        isFormatError,
        priority: item.priority ?? 3,
        points: item.points
      });
    }

    return gapItems;
  }

  /**
   * 获取缺失项清单
   */
  getMissingItems(): GapItem[] {
    return this.detect().filter(item => item.isMissing);
  }

  /**
   * 获取格式错误项
   */
  getFormatErrors(): GapItem[] {
    return this.detect().filter(item => item.isFormatError);
  }

  /**
   * 获取已提交项
   */
  getSubmittedItems(): GapItem[] {
    return this.detect().filter(item => !item.isMissing && !item.isFormatError);
  }

  /**
   * 生成分类差距报告
   */
  generateReport(): GapReport {
    const gapItems = this.detect();

    // 按类别统计
    const categoryMap = new Map<string, GapItem[]>();
    for (const item of gapItems) {
      if (!categoryMap.has(item.category)) {
        categoryMap.set(item.category, []);
      }
      categoryMap.get(item.category)!.push(item);
    }

    const byCategory: CategoryGap[] = [];
    const topMissingItems: GapItem[] = [];
    const topFormatErrors: GapItem[] = [];
    const suggestions: string[] = [];

    let totalItems = 0;
    let submittedItems = 0;
    let missingItems = 0;
    let formatErrors = 0;
    let totalPoints = 0;
    let earnedPoints = 0;
    let missingPoints = 0;

    for (const [category, items] of categoryMap) {
      const catSubmitted = items.filter(i => !i.isMissing && !i.isFormatError).length;
      const catMissing = items.filter(i => i.isMissing).length;
      const catFormatError = items.filter(i => i.isFormatError).length;
      const catPoints = items.reduce((sum, i) => sum + i.points, 0);
      const catEarnedPoints = items.filter(i => !i.isMissing && !i.isFormatError).reduce((sum, i) => sum + i.points, 0);
      const catMissingPoints = items.filter(i => i.isMissing || i.isFormatError).reduce((sum, i) => sum + i.points, 0);

      byCategory.push({
        category,
        totalItems: items.length,
        submittedItems: catSubmitted,
        missingItems: catMissing,
        completionRate: items.length > 0 ? Math.round((catSubmitted / items.length) * 100) : 0,
        score: catEarnedPoints,
        maxScore: catPoints
      });

      totalItems += items.length;
      submittedItems += catSubmitted;
      missingItems += catMissing;
      formatErrors += catFormatError;
      totalPoints += catPoints;
      earnedPoints += catEarnedPoints;
      missingPoints += catMissingPoints;
    }

    // 找出缺失最严重的项（按优先级和分值排序）
    const missingSorted = gapItems
      .filter(i => i.isMissing)
      .sort((a, b) => {
        if (a.priority !== b.priority) return b.priority - a.priority;
        return b.points - a.points;
      });
    topMissingItems.push(...missingSorted.slice(0, 10));

    // 格式错误项
    const formatErrorSorted = gapItems
      .filter(i => i.isFormatError)
      .sort((a, b) => {
        if (a.priority !== b.priority) return b.priority - a.priority;
        return b.points - a.points;
      });
    topFormatErrors.push(...formatErrorSorted.slice(0, 10));

    // 生成整改建议
    if (missingItems > 0) {
      const highPriorityMissing = missingSorted.filter(i => i.priority >= 4);
      if (highPriorityMissing.length > 0) {
        suggestions.push(`优先补充 ${highPriorityMissing.length} 项高优先级缺失材料`);
      }
    }

    if (formatErrors > 0) {
      suggestions.push(`注意 ${formatErrors} 项材料格式不符合要求，需重新提交`);
    }

    // 按类别给出建议
    const lowCompletionCategories = byCategory
      .filter(c => c.completionRate < 50)
      .sort((a, b) => a.completionRate - b.completionRate);

    if (lowCompletionCategories.length > 0) {
      const categoryNames = lowCompletionCategories.slice(0, 3).map(c => c.category).join('、');
      suggestions.push(`${categoryNames} 等类别完成度较低，建议优先整改`);
    }

    if (submittedItems === 0) {
      suggestions.push('尚未提交任何材料，请先使用 scan 命令扫描材料目录');
    } else if (missingItems > totalItems * 0.7) {
      suggestions.push('缺失项过多，建议全面检查材料准备情况');
    }

    return {
      totalItems,
      submittedItems,
      missingItems,
      formatErrors,
      completionRate: totalItems > 0 ? Math.round((submittedItems / totalItems) * 100) : 0,
      totalPoints,
      earnedPoints,
      missingPoints,
      byCategory,
      topMissingItems,
      topFormatErrors,
      suggestions,
      generatedAt: new Date().toISOString()
    };
  }

  /**
   * 获取指定类别的差距
   */
  getCategoryGap(category: string): CategoryGap | null {
    const report = this.generateReport();
    return report.byCategory.find(c => c.category === category) || null;
  }

  /**
   * 检查是否有重大差距（完成率低于阈值）
   */
  hasSignificantGap(threshold: number = 30): boolean {
    const report = this.generateReport();
    return report.completionRate < threshold;
  }

  /**
   * 获取差距统计摘要
   */
  getGapSummary(): { missing: number; formatError: number; submitted: number; total: number } {
    const gapItems = this.detect();
    return {
      missing: gapItems.filter(i => i.isMissing).length,
      formatError: gapItems.filter(i => i.isFormatError).length,
      submitted: gapItems.filter(i => !i.isMissing && !i.isFormatError).length,
      total: gapItems.length
    };
  }
}

export default GapDetector;