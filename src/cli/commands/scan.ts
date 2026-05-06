/**
 * scan 命令 - 扫描材料目录
 */

import * as path from 'path';
import { FileScanner } from '../../scanner/file_scanner.js';
import { MaterialConfig, MaterialCategory } from '../../config/types.js';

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

export interface ScanResultData {
  foundFiles: string[];
  missingFiles: string[];
  totalFound: number;
  totalMissing: number;
}

/**
 * 处理 scan 命令
 */
export async function handleScan(
  baseDir: string,
  config: MaterialConfig,
  currentRound: number = 1
): Promise<ScanResultData> {
  // 获取当前轮次的材料项
  const roundItems = config.items.filter(item => item.roundId === currentRound);

  if (roundItems.length === 0) {
    console.log(color('当前轮次没有材料项需要扫描', 'yellow'));
    return {
      foundFiles: [],
      missingFiles: [],
      totalFound: 0,
      totalMissing: 0
    };
  }

  // 提取路径模式
  const patterns = roundItems.map(item => item.pathPattern);

  // 创建扫描器
  const scanner = new FileScanner({ recursive: true });

  // 执行扫描
  console.log(color(`\n开始扫描目录: ${baseDir}`, 'cyan'));
  console.log(`正在检查 ${roundItems.length} 项材料...\n`);

  const result = await scanner.scan(patterns, baseDir);

  // 输出结果摘要
  console.log(color('╭──────────────────────────────────────────────╮', 'cyan'));
  console.log(color('│              扫描结果摘要                    │', 'cyan'));
  console.log(color('╰──────────────────────────────────────────────╯', 'cyan'));

  console.log(`\n  总文件数: ${color(result.totalFiles.toString(), 'yellow')}`);
  console.log(`  找到文件: ${color(result.foundFiles.length.toString(), 'green')}`);
  console.log(`  缺失文件: ${color(result.missingFiles.length.toString(), result.missingFiles.length > 0 ? 'red' : 'green')}`);

  if (result.totalSize > 0) {
    const sizeMB = (result.totalSize / 1024 / 1024).toFixed(2);
    console.log(`  总大小: ${color(sizeMB + ' MB', 'cyan')}`);
  }

  console.log(`  扫描耗时: ${color(result.scanTime + ' ms', 'yellow')}`);

  // 显示缺失的材料项
  if (result.missingFiles.length > 0) {
    console.log(color('\n【缺失材料】', 'red'));
    roundItems.forEach((item, index) => {
      const isMissing = result.missingFiles.includes(item.pathPattern);
      if (isMissing) {
        console.log(`  ${index + 1}. ${color(item.name, 'yellow')} (${item.category})`);
        console.log(`     路径: ${item.pathPattern}`);
      }
    });
  }

  // 显示找到的文件
  if (result.foundFiles.length > 0) {
    console.log(color('\n【已找到文件】', 'green'));
    result.foundFiles.slice(0, 10).forEach((file, index) => {
      console.log(`  ${index + 1}. ${color(file.path, 'cyan')} (${file.size} bytes)`);
    });
    if (result.foundFiles.length > 10) {
      console.log(`  ... 还有 ${result.foundFiles.length - 10} 个文件`);
    }
  }

  return {
    foundFiles: result.foundFiles.map(f => f.path),
    missingFiles: result.missingFiles,
    totalFound: result.foundFiles.length,
    totalMissing: result.missingFiles.length
  };
}

/**
 * 按类别统计扫描结果
 */
export function summarizeByCategory(
  config: MaterialConfig,
  foundFiles: string[],
  missingFiles: string[]
): Map<MaterialCategory, { found: number; missing: number; items: string[] }> {
  const summary = new Map<MaterialCategory, { found: number; missing: number; items: string[] }>();

  config.items.forEach(item => {
    if (!summary.has(item.category)) {
      summary.set(item.category, { found: 0, missing: 0, items: [] });
    }
    const entry = summary.get(item.category)!;
    entry.items.push(item.name);

    if (missingFiles.includes(item.pathPattern)) {
      entry.missing++;
    } else if (foundFiles.some(f => f.includes(item.name) || f.match(item.pathPattern))) {
      entry.found++;
    }
  });

  return summary;
}
