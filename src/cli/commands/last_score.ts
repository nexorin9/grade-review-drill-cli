/**
 * last-score 命令 - 查看上次成绩
 */

import { DatabaseManager } from '../../db/database.js';

const ESCAPE = {
  reset: '\x1b[0m',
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
 * 处理 last-score 命令
 */
export async function handleLastScore(db: DatabaseManager): Promise<void> {
  const leaderboard = db.getLeaderboard(5);

  console.log(color(`
╭──────────────────────────────────────────────╮
│              历史最高分                     │
╰──────────────────────────────────────────────╯
  `, 'cyan'));

  if (leaderboard.length === 0) {
    console.log('\n暂无历史记录');
    return;
  }

  console.log(color('\n【排行榜 Top 5】', 'yellow'));
  leaderboard.forEach((entry, index) => {
    const rankEmoji = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
    console.log(`  ${rankEmoji} 会话 ${entry.session_id}: ${color(entry.total_score.toString(), 'green')} 分`);
    console.log(`     难度: ${entry.difficulty} | 配置: ${entry.config_name}`);
    console.log(`     开始时间: ${entry.start_time}`);
  });
}
