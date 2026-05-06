/**
 * submit 命令 - 提交当前 round 材料
 */

import { DatabaseManager } from '../../db/database.js';
import { MaterialConfig, MaterialCategory } from '../../config/types.js';
import { GameStateMachine } from '../../engine/game_state_machine.js';
import { ScoringEngine } from '../../engine/scoring_engine.js';
import { GapDetector } from '../../engine/gap_detector.js';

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

export interface SubmitResult {
  success: boolean;
  roundNumber: number;
  score: number;
  maxScore: number;
  missingCount: number;
  formatErrorCount: number;
  bonuses: string[];
  penalties: string[];
  gameEnded: boolean;
}

/**
 * 处理 submit 命令
 */
export async function handleSubmit(
  db: DatabaseManager,
  config: MaterialConfig,
  gameState: GameStateMachine,
  scoringEngine: ScoringEngine,
  gapDetector: GapDetector,
  foundFiles: string[],
  missingFiles: string[]
): Promise<SubmitResult> {
  const currentRound = gameState.getCurrentRound();
  const state = gameState.getState();

  // 获取当前轮次信息
  const roundConfig = config.rounds.find(r => r.id === currentRound);
  if (!roundConfig) {
    console.log(color(`错误: 未找到轮次 ${currentRound} 的配置`, 'red'));
    return {
      success: false,
      roundNumber: currentRound,
      score: 0,
      maxScore: 0,
      missingCount: 0,
      formatErrorCount: 0,
      bonuses: [],
      penalties: [],
      gameEnded: false
    };
  }

  // 获取当前轮次应提交的类别
  const categories = roundConfig.categories;

  // 筛选当前轮次的材料项
  const roundItems = config.items.filter(item => item.roundId === currentRound);
  const submittedItemIds: string[] = [];
  const missingItemIds: string[] = [];

  for (const item of roundItems) {
    // 检查是否有匹配的文件
    const hasFile = foundFiles.some(f => {
      const fileName = f.split('/').pop() || f.split('\\').pop() || '';
      return fileName.includes(item.name) || f.match(item.pathPattern.replace(/\*/g, '.*'));
    });

    if (hasFile) {
      submittedItemIds.push(item.id);
    } else {
      missingItemIds.push(item.id);
    }
  }

  // 计算本轮用时
  const elapsed = gameState.getElapsedRoundTime();
  const overtimeMinutes = Math.max(0, Math.floor((elapsed - roundConfig.timeLimit * 60 * 1000) / 60000));

  // 检查是否首次提交该类别
  const categoryStatus = scoringEngine.getCategorySubmissionStatus(categories[0]);
  const isFirstSubmissionCategory = categoryStatus.submitted.length === 0;

  // 使用计分引擎评估
  const scoringResult = scoringEngine.evaluate(
    categories[0],
    submittedItemIds,
    missingItemIds,
    [], // 格式错误（简化处理）
    overtimeMinutes,
    isFirstSubmissionCategory
  );

  // 更新已提交物品记录
  scoringEngine.recordSubmittedItems(submittedItemIds);

  // 调用游戏状态机提交材料
  gameState.submitMaterial(
    categories[0],
    submittedItemIds,
    missingItemIds,
    [], // 格式错误
    scoringResult.score,
    scoringResult.maxScore
  );

  // 更新数据库得分
  db.updateSessionScore(state.sessionId, scoringEngine.calculateTotalScore().score);

  // 输出结果
  console.log(color(`
╭──────────────────────────────────────────────╮
│            第 ${currentRound} 轮提交结果                    │
╰──────────────────────────────────────────────╯
  `, 'cyan'));

  console.log(`\n  本轮得分: ${color(scoringResult.score.toString(), scoringResult.score > 0 ? 'green' : 'red')}/${scoringResult.maxScore}`);
  console.log(`  提交数量: ${color(submittedItemIds.length.toString(), 'green')} 项`);
  console.log(`  缺失数量: ${color(missingItemIds.length.toString(), missingItemIds.length > 0 ? 'red' : 'green')} 项`);

  // 输出加分原因
  if (scoringResult.bonuses.length > 0) {
    console.log(color('\n【加分】', 'green'));
    scoringResult.bonuses.forEach(b => console.log(`  + ${b}`));
  }

  // 输出扣分原因
  if (scoringResult.penalties.length > 0) {
    console.log(color('\n【扣分】', 'red'));
    scoringResult.penalties.forEach(p => console.log(`  - ${p}`));
  }

  // 显示缺失的材料项
  if (missingItemIds.length > 0) {
    console.log(color('\n【缺失材料】', 'yellow'));
    missingItemIds.forEach(id => {
      const item = config.items.find(i => i.id === id);
      if (item) {
        console.log(`  - ${item.name} (${item.category})`);
      }
    });
  }

  // 检查游戏是否结束
  const hasNextRound = gameState.advanceRound();

  if (!hasNextRound) {
    console.log(color(`
╔══════════════════════════════════════════════════════════════╗
║                   闯关完成！                              ║
╚══════════════════════════════════════════════════════════════╝
    `, 'green'));

    const totalScore = scoringEngine.calculateTotalScore();
    console.log(`\n  最终得分: ${color(totalScore.score.toString(), 'green')}/${totalScore.maxScore}`);
    console.log(`  提交率: ${Math.round((totalScore.submittedCount / totalScore.missingCount) * 100)}%`);

    return {
      success: true,
      roundNumber: currentRound,
      score: scoringResult.score,
      maxScore: scoringResult.maxScore,
      missingCount: missingItemIds.length,
      formatErrorCount: 0,
      bonuses: scoringResult.bonuses,
      penalties: scoringResult.penalties,
      gameEnded: true
    };
  }

  // 显示下一轮信息
  const nextRound = gameState.getCurrentRound();
  const nextRoundConfig = config.rounds.find(r => r.id === nextRound);
  if (nextRoundConfig) {
    console.log(color(`\n=== 第 ${nextRound} 轮即将开始: ${nextRoundConfig.name} ===`, 'yellow'));
    console.log(`时间限制: ${nextRoundConfig.timeLimit} 分钟`);
  }

  return {
    success: true,
    roundNumber: currentRound,
    score: scoringResult.score,
    maxScore: scoringResult.maxScore,
    missingCount: missingItemIds.length,
    formatErrorCount: 0,
    bonuses: scoringResult.bonuses,
    penalties: scoringResult.penalties,
    gameEnded: false
  };
}
