/**
 * hint 命令 - 显示当前 round 提示
 */

import { GapDetector } from '../../engine/gap_detector.js';
import { MaterialConfig } from '../../config/types.js';

const ESCAPE = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
  cyan: '\x1b[36m'
};

function color(text: string, c: keyof typeof ESCAPE): string {
  return `${ESCAPE[c]}${text}${ESCAPE.reset}`;
}

export interface HintOptions {
  verbose: boolean;
}

/**
 * 处理 hint 命令
 */
export async function handleHint(
  gapDetector: GapDetector,
  config: MaterialConfig,
  currentRound: number,
  options: HintOptions = { verbose: false }
): Promise<void> {
  const report = gapDetector.generateReport();

  console.log(color(`
╭──────────────────────────────────────────────╮
│            当前轮次提示                     │
╰──────────────────────────────────────────────╯
  `, 'cyan'));

  // 当前轮次信息
  const roundConfig = config.rounds.find(r => r.id === currentRound);
  if (roundConfig) {
    console.log(`\n当前轮次: ${color(`第 ${currentRound} 轮 - ${roundConfig.name}`, 'yellow')}`);
    console.log(`时间限制: ${roundConfig.timeLimit} 分钟`);
    console.log(`涉及类别: ${roundConfig.categories.join(', ')}`);
  }

  // 缺失最多的类别
  const lowCompletionCategories = report.byCategory
    .filter(c => c.completionRate < 100)
    .sort((a, b) => a.completionRate - b.completionRate)
    .slice(0, 3);

  if (lowCompletionCategories.length > 0) {
    console.log(color('\n【完成度最低的类别】', 'yellow'));
    lowCompletionCategories.forEach(cat => {
      const status = cat.completionRate < 50 ? 'red' : cat.completionRate < 80 ? 'yellow' : 'green';
      console.log(`  - ${cat.category}: ${color(cat.completionRate + '%', status as keyof typeof ESCAPE)} (${cat.submittedItems}/${cat.totalItems})`);
    });
  }

  // 高优先级缺失项
  const highPriorityMissing = report.topMissingItems
    .filter(item => item.priority >= 4)
    .slice(0, 5);

  if (highPriorityMissing.length > 0) {
    console.log(color('\n【高优先级缺失项】', 'red'));
    highPriorityMissing.forEach(item => {
      console.log(`  - ${item.itemName} (优先级: ${item.priority}, 分值: ${item.points})`);
      if (options.verbose) {
        console.log(`    路径: ${item.pathPattern}`);
        console.log(`    期望格式: ${item.expectedFormats.join(', ')}`);
      }
    });
  }

  // 格式问题最多的类别
  if (report.formatErrors > 0) {
    console.log(color('\n【格式问题】', 'yellow'));
    console.log(`  共有 ${report.formatErrors} 项材料格式不符合要求`);
    report.topFormatErrors.slice(0, 3).forEach(item => {
      console.log(`  - ${item.itemName}: 要求 ${item.expectedFormats.join(', ')}, 实际 ${item.actualFormat || 'unknown'}`);
    });
  }

  // 整改建议
  if (report.suggestions.length > 0) {
    console.log(color('\n【整改建议】', 'cyan'));
    report.suggestions.forEach((s, i) => console.log(`  ${i + 1}. ${s}`));
  }

  // 整体完成率
  console.log(color('\n【整体进度】', 'cyan'));
  const status = report.completionRate >= 70 ? 'green' : report.completionRate >= 50 ? 'yellow' : 'red';
  console.log(`  完成率: ${color(report.completionRate + '%', status as keyof typeof ESCAPE)}`);
  console.log(`  已提交: ${report.submittedItems} 项`);
  console.log(`  缺失: ${report.missingItems} 项`);

  if (options.verbose) {
    // 按类别详细列出缺失项
    console.log(color('\n【详细缺失清单】', 'yellow'));
    report.topMissingItems.forEach(item => {
      console.log(`  - [${item.category}] ${item.itemName} (优先级 ${item.priority})`);
    });
  }
}
