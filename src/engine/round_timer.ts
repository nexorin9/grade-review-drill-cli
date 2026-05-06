/**
 * 轮次计时器
 * 实现每个 round 的计时、超时告警和自动扣分
 */

import { GameStateMachine } from './game_state_machine.js';

export interface TimerState {
  isRunning: boolean;
  isPaused: boolean;
  elapsedMs: number;
  timeLimitMs: number;
  lastTick: number;
}

export class RoundTimer {
  private state: TimerState;
  private gameState: GameStateMachine;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private onTick: ((elapsed: number) => void) | null = null;
  private onWarning: ((elapsed: number) => void) | null = null;
  private warningThreshold: number = 10 * 60 * 1000; // 10 minutes

  constructor(gameState: GameStateMachine, timeLimitMinutes: number = 30) {
    this.gameState = gameState;
    this.state = {
      isRunning: false,
      isPaused: false,
      elapsedMs: 0,
      timeLimitMs: timeLimitMinutes * 60 * 1000,
      lastTick: 0
    };
  }

  /**
   * 设置超时警告阈值（分钟）
   */
  setWarningThreshold(minutes: number): void {
    this.warningThreshold = minutes * 60 * 1000;
  }

  /**
   * 设置计时器超时回调
   */
  setOnTick(callback: (elapsed: number) => void): void {
    this.onTick = callback;
  }

  /**
   * 设置警告回调
   */
  setOnWarning(callback: (elapsed: number) => void): void {
    this.onWarning = callback;
  }

  /**
   * 开始计时
   */
  start(): void {
    if (this.state.isRunning) return;

    this.state.isRunning = true;
    this.state.isPaused = false;
    this.state.lastTick = Date.now();

    this.intervalId = setInterval(() => {
      if (!this.state.isPaused) {
        const now = Date.now();
        const delta = now - this.state.lastTick;
        this.state.elapsedMs += delta;
        this.state.lastTick = now;

        // 调用 tick 回调
        if (this.onTick) {
          this.onTick(this.state.elapsedMs);
        }

        // 检查是否超时
        if (this.isTimeout()) {
          // 超时处理由 GameStateMachine 负责
        }

        // 检查是否到达警告阈值
        if (this.onWarning && this.state.elapsedMs >= this.warningThreshold) {
          this.onWarning(this.state.elapsedMs);
          // 只触发一次警告，所以设置为 0 避免重复触发
          this.warningThreshold = 0;
        }
      }
    }, 1000);
  }

  /**
   * 暂停计时
   */
  pause(): void {
    if (!this.state.isRunning || this.state.isPaused) return;
    this.state.isPaused = true;
  }

  /**
   * 恢复计时
   */
  resume(): void {
    if (!this.state.isPaused) return;
    this.state.isPaused = false;
    this.state.lastTick = Date.now();
  }

  /**
   * 停止计时
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.state.isRunning = false;
    this.state.isPaused = false;
  }

  /**
   * 检查是否超时
   */
  isTimeout(): boolean {
    return this.state.elapsedMs > this.state.timeLimitMs;
  }

  /**
   * 获取已用时间（毫秒）
   */
  getElapsed(): number {
    return this.state.elapsedMs;
  }

  /**
   * 获取已用时间（格式化字符串）
   */
  getElapsedFormatted(): string {
    const totalSeconds = Math.floor(this.state.elapsedMs / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  /**
   * 获取剩余时间（毫秒）
   */
  getRemaining(): number {
    return Math.max(0, this.state.timeLimitMs - this.state.elapsedMs);
  }

  /**
   * 获取剩余时间（格式化字符串）
   */
  getRemainingFormatted(): string {
    const remaining = this.getRemaining();
    const totalSeconds = Math.floor(remaining / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  /**
   * 获取进度（0-1）
   */
  getProgress(): number {
    if (this.state.timeLimitMs === 0) return 1;
    return Math.min(1, this.state.elapsedMs / this.state.timeLimitMs);
  }

  /**
   * 检查是否到达一半时间
   */
  isHalfTime(): boolean {
    return this.state.elapsedMs >= this.state.timeLimitMs / 2;
  }
}
