/**
 * CLI 主程序
 * 实现主循环和命令路由
 */

import * as readline from 'readline';
import { CommandParser, ParsedCommand } from './command_parser.js';
import { DatabaseManager } from '../db/database.js';
import { MaterialConfigLoader } from '../config/material_config.js';
import { GameStateMachine } from '../engine/game_state_machine.js';
import { ScoringEngine } from '../engine/scoring_engine.js';
import { GapDetector } from '../engine/gap_detector.js';
import { handleStart } from './commands/start.js';
import { handleScan } from './commands/scan.js';
import { handleSubmit } from './commands/submit.js';
import { handleHint } from './commands/hint.js';
import { handlePause } from './commands/pause.js';
import { handleResume } from './commands/resume.js';
import { handleLastScore } from './commands/last_score.js';
import { MaterialConfig } from '../config/types.js';

export interface AppContext {
  db: DatabaseManager;
  config: MaterialConfigLoader;
  materialConfig: MaterialConfig | null;
  currentSessionId: number | null;
  gameState: GameStateMachine | null;
  scoringEngine: ScoringEngine | null;
  gapDetector: GapDetector | null;
  currentRound: number;
  foundFiles: string[];
  missingFiles: string[];
  isPaused: boolean;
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

function printBanner(): void {
  console.log(color(`
╔══════════════════════════════════════════════════════════════╗
║           等级评审材料闯关 CLI                              ║
║           Grade Review Drill CLI                            ║
╚══════════════════════════════════════════════════════════════╝
  `, 'cyan'));
}

/**
 * 主函数
 */
export async function main(): Promise<void> {
  printBanner();

  // 初始化数据库
  const db = new DatabaseManager('data/grade-review.db');
  db.init();

  // 初始化配置加载器
  const configLoader = new MaterialConfigLoader();
  const defaultConfig = configLoader.generateDefault();
  configLoader.validate(defaultConfig);

  const context: AppContext = {
    db,
    config: configLoader,
    materialConfig: null,
    currentSessionId: null,
    gameState: null,
    scoringEngine: null,
    gapDetector: null,
    currentRound: 1,
    foundFiles: [],
    missingFiles: [],
    isPaused: false
  };

  // 创建命令行界面
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  const commandParser = new CommandParser();

  printHelp();

  // 主循环
  const promptPromise = (): Promise<void> => {
    return new Promise((resolve) => {
      rl.question(color('\n[闯关]> ', 'yellow'), async (input) => {
        const trimmed = input.trim();

        if (!trimmed) {
          promptPromise().then(resolve);
          return;
        }

        const parsed = commandParser.parse(trimmed);
        const { command, args } = parsed;

        // 处理退出命令
        if (command === 'quit' || command === 'exit') {
          console.log(color('\n感谢使用！再见！\n', 'green'));
          rl.close();
          db.close();
          process.exit(0);
        }

        // 处理帮助命令
        if (command === 'help') {
          if (args.length > 0) {
            console.log(CommandParser.getCommandHelp(args[0]));
          } else {
            printHelp();
          }
          promptPromise().then(resolve);
          return;
        }

        // 处理 start 命令
        if (command === 'start') {
          const configFile = args.length > 0 ? args[0] : undefined;
          const result = await handleStart(db, configLoader, { configFile });
          if (result) {
            context.currentSessionId = result.sessionId;
            context.gameState = result.gameState;
            context.materialConfig = result.config;
            context.currentRound = 1;

            // 初始化计分引擎和差距检测器
            context.scoringEngine = new ScoringEngine(result.sessionId, result.config, db);
            context.gapDetector = new GapDetector(result.config);
          }
          promptPromise().then(resolve);
          return;
        }

        // 处理 scan 命令
        if (command === 'scan') {
          if (!context.materialConfig) {
            console.log(color('请先使用 start 命令开始闯关', 'red'));
            promptPromise().then(resolve);
            return;
          }
          const dirPath = args.length > 0 ? args[0] : '.';
          const scanResult = await handleScan(dirPath, context.materialConfig, context.currentRound);
          context.foundFiles = scanResult.foundFiles;
          context.missingFiles = scanResult.missingFiles;
          promptPromise().then(resolve);
          return;
        }

        // 处理 submit 命令
        if (command === 'submit') {
          if (!context.gameState || !context.scoringEngine || !context.gapDetector || !context.materialConfig) {
            console.log(color('请先使用 start 命令开始闯关', 'red'));
            promptPromise().then(resolve);
            return;
          }
          const result = await handleSubmit(
            context.db,
            context.materialConfig,
            context.gameState,
            context.scoringEngine,
            context.gapDetector,
            context.foundFiles,
            context.missingFiles
          );
          if (result.gameEnded) {
            console.log(color('\n游戏已结束，输入 quit 退出', 'cyan'));
          }
          promptPromise().then(resolve);
          return;
        }

        // 处理 score 命令
        if (command === 'score') {
          if (!context.scoringEngine) {
            console.log(color('请先使用 start 命令开始闯关', 'red'));
            promptPromise().then(resolve);
            return;
          }
          const scoreResult = context.scoringEngine.calculateTotalScore();
          console.log(color(`
╭──────────────────────────────────────────────╮
│              当前成绩                       │
╰──────────────────────────────────────────────╯
  `, 'cyan'));
          console.log(`\n  总分: ${color(scoreResult.score.toString(), 'green')}/${scoreResult.maxScore}`);
          console.log(`  已提交: ${scoreResult.submittedCount} 项`);
          console.log(`  缺失: ${scoreResult.missingCount} 项`);
          console.log(`  提交率: ${Math.round((scoreResult.submittedCount / (scoreResult.submittedCount + scoreResult.missingCount)) * 100)}%`);
          promptPromise().then(resolve);
          return;
        }

        // 处理 report 命令
        if (command === 'report') {
          if (!context.gapDetector) {
            console.log(color('请先使用 start 命令开始闯关', 'red'));
            promptPromise().then(resolve);
            return;
          }
          const report = context.gapDetector.generateReport();
          console.log(color(`
╭──────────────────────────────────────────────╮
│              差距报告                       │
╰──────────────────────────────────────────────╯
  `, 'cyan'));
          console.log(`\n  总材料项: ${report.totalItems}`);
          console.log(`  已提交: ${color(report.submittedItems.toString(), 'green')} 项`);
          console.log(`  缺失: ${color(report.missingItems.toString(), 'red')} 项`);
          console.log(`  格式错误: ${color(report.formatErrors.toString(), 'yellow')} 项`);
          console.log(`  完成率: ${color(report.completionRate.toString() + '%', report.completionRate >= 70 ? 'green' : 'red')}`);
          console.log(`  总分: ${report.earnedPoints}/${report.totalPoints}`);

          if (report.suggestions.length > 0) {
            console.log(color('\n【整改建议】', 'yellow'));
            report.suggestions.forEach((s, i) => console.log(`  ${i + 1}. ${s}`));
          }
          promptPromise().then(resolve);
          return;
        }

        // 处理 hint 命令
        if (command === 'hint') {
          if (!context.gapDetector || !context.materialConfig) {
            console.log(color('请先使用 start 命令开始闯关', 'red'));
            promptPromise().then(resolve);
            return;
          }
          const verbose = args.includes('-v') || args.includes('--verbose');
          await handleHint(context.gapDetector, context.materialConfig, context.currentRound, { verbose });
          promptPromise().then(resolve);
          return;
        }

        // 处理 pause 命令
        if (command === 'pause') {
          if (!context.gameState) {
            console.log(color('请先使用 start 命令开始闯关', 'red'));
            promptPromise().then(resolve);
            return;
          }
          await handlePause(context.gameState);
          context.isPaused = true;
          promptPromise().then(resolve);
          return;
        }

        // 处理 resume 命令
        if (command === 'resume') {
          if (!context.gameState || !context.isPaused) {
            console.log(color('没有正在暂停的游戏', 'red'));
            promptPromise().then(resolve);
            return;
          }
          await handleResume(context.gameState);
          context.isPaused = false;
          promptPromise().then(resolve);
          return;
        }

        // 处理 last-score 命令
        if (command === 'last-score' || command === 'last') {
          await handleLastScore(context.db);
          promptPromise().then(resolve);
          return;
        }

        // 显示未知的命令提示
        if (command) {
          console.log(color(`未知命令: ${command}，输入 help 查看可用命令`, 'red'));
          promptPromise().then(resolve);
          return;
        }

        promptPromise().then(resolve);
      });
    });
  };

  await promptPromise();
  rl.close();
  db.close();
}

function printHelp(): void {
  console.log(color(`
╭──────────────────────────────────────────────╮
│  欢迎使用等级评审材料闯关 CLI               │
├──────────────────────────────────────────────┤
│  start      - 开始新的闯关会话              │
│  scan       - 扫描材料目录                  │
│  submit     - 提交当前轮次材料              │
│  score      - 查看当前成绩                  │
│  report     - 生成差距报告                  │
│  hint       - 显示当前轮次提示              │
│  pause      - 暂停游戏                      │
│  resume     - 恢复游戏                      │
│  initconf   - 创建自定义配置文件            │
│  help       - 显示帮助信息                  │
│  quit       - 退出程序                      │
╰──────────────────────────────────────────────╯
  `, 'cyan'));
}

// 如果直接运行此文件
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}
