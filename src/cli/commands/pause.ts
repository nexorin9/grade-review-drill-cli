/**
 * pause 命令 - 暂停游戏
 */

import { GameStateMachine } from '../../engine/game_state_machine.js';

const ESCAPE = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m'
};

function color(text: string, c: keyof typeof ESCAPE): string {
  return `${ESCAPE[c]}${text}${ESCAPE.reset}`;
}

/**
 * 处理 pause 命令
 */
export async function handlePause(gameState: GameStateMachine): Promise<boolean> {
  try {
    gameState.pause();
    console.log(color('\n游戏已暂停，进度已保存', 'yellow'));
    console.log('使用 resume 命令恢复游戏');
    return true;
  } catch (error) {
    console.log(color(`暂停失败: ${error}`, 'red'));
    return false;
  }
}
