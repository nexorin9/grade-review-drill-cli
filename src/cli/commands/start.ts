/**
 * start 命令 - 开始新的闯关会话
 */

import * as readline from 'readline';
import { DatabaseManager } from '../../db/database.js';
import { MaterialConfigLoader } from '../../config/material_config.js';
import { GameStateMachine } from '../../engine/game_state_machine.js';
import { MaterialConfig, MaterialCategory, RoundDefinition } from '../../config/types.js';

export interface StartCommandOptions {
  configFile?: string;
}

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

/**
 * 处理 start 命令
 */
export async function handleStart(
  db: DatabaseManager,
  config: MaterialConfigLoader,
  options: StartCommandOptions = {}
): Promise<{ sessionId: number; gameState: GameStateMachine; config: MaterialConfig } | null> {
  const { configFile } = options;

  // 加载配置
  let materialConfig: MaterialConfig;
  if (configFile) {
    try {
      materialConfig = await config.loadFromYaml(configFile);
      console.log(color(`已加载配置文件: ${configFile}`, 'green'));
    } catch (error) {
      console.log(color(`加载配置文件失败: ${error}，使用默认配置`, 'red'));
      materialConfig = config.generateDefault();
    }
  } else {
    materialConfig = config.generateDefault();
    console.log(color('使用默认三级甲等医院评审材料配置', 'cyan'));
  }

  config.validate(materialConfig);

  // 显示游戏规则
  printWelcome();

  // 显示轮次信息
  console.log(color(`\n本轮闯关共 ${materialConfig.rounds.length} 个轮次:`, 'yellow'));
  materialConfig.rounds.forEach((round: RoundDefinition, index: number) => {
    const categoryNames = round.categories.map((c: MaterialCategory) => c).join(', ');
    console.log(`  ${index + 1}. ${color(round.name, 'cyan')} (${round.timeLimit}分钟) - ${categoryNames}`);
  });

  // 创建新的闯关会话
  const sessionId = db.createSession('default', 'standard');
  console.log(color(`\n闯关会话已创建! 会话 ID: ${sessionId}`, 'green'));

  // 初始化游戏状态机
  const gameState = new GameStateMachine(
    sessionId,
    'default',
    'standard',
    materialConfig.rounds.length,
    db
  );
  gameState.init();

  // 开始第一轮
  const firstRound = materialConfig.rounds[0];
  if (firstRound) {
    gameState.startRound(1, firstRound.timeLimit);
    const categoryNames = firstRound.categories.map((c: MaterialCategory) => c).join(', ');
    console.log(color(`\n=== 第 1 轮开始: ${firstRound.name} ===`, 'yellow'));
    console.log(`本轮类别: ${color(categoryNames, 'cyan')}`);
    console.log(`时间限制: ${color(firstRound.timeLimit + ' 分钟', 'yellow')}`);
  }

  return { sessionId, gameState, config: materialConfig };
}

/**
 * 打印欢迎信息
 */
function printWelcome(): void {
  console.log(color(`
╔══════════════════════════════════════════════════════════════╗
║                等级评审材料闯关 正式开始！                   ║
╚══════════════════════════════════════════════════════════════╝
  `, 'cyan'));

  console.log(color(`
【游戏规则】
1. 每个轮次需要在时间限制内提交指定类别的材料
2. 首次提交新材料可获得 +5 分奖励
3. 已提交材料再次缺失 -2 分
4. 超时每分钟 -1 分
5. 完整提交所有类别材料即通关

【计分规则】
  基础分: 按材料项数量计算
  首次提交奖励: +5 分/类别
  重复遗漏: -2 分/项
  超时: -1 分/分钟
  `, 'yellow'));
}
