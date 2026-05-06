/**
 * resume 命令 - 恢复游戏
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
 * 处理 resume 命令
 */
export async function handleResume(gameState: GameStateMachine): Promise<boolean> {
  try {
    gameState.resume();
    const state = gameState.getState();
    console.log(color('\n游戏已恢复', 'green'));
    console.log(`当前轮次: 第 ${state.currentRound} 轮`);
    return true;
  } catch (error) {
    console.log(color(`恢复失败: ${error}`, 'red'));
    return false;
  }
}
