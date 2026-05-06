/**
 * 命令解析器
 * 实现 CLI 命令解析（start, scan, score, report, quit）
 */

export interface ParsedCommand {
  command: string;
  args: string[];
  raw: string;
}

export class CommandParser {
  private command: string = '';
  private args: string[] = [];
  private raw: string = '';

  /**
   * 解析输入行
   */
  parse(input: string): ParsedCommand {
    const trimmed = input.trim();
    this.raw = trimmed;

    if (!trimmed) {
      this.command = '';
      this.args = [];
      return this.getParsed();
    }

    const parts = trimmed.split(/\s+/);
    this.command = parts[0].toLowerCase();
    this.args = parts.slice(1);

    return this.getParsed();
  }

  /**
   * 获取命令名称
   */
  getCommand(): string {
    return this.command;
  }

  /**
   * 获取参数列表
   */
  getArgs(): string[] {
    return this.args;
  }

  /**
   * 获取原始输入
   */
  getRaw(): string {
    return this.raw;
  }

  /**
   * 获取解析结果
   */
  private getParsed(): ParsedCommand {
    return {
      command: this.command,
      args: this.args,
      raw: this.raw
    };
  }

  /**
   * 获取帮助信息
   */
  static getHelp(): string {
    return `
可用命令:
  start      - 开始新的闯关会话
  scan       - 扫描材料目录
  submit     - 提交当前轮次材料
  score      - 查看当前成绩
  report     - 生成差距报告
  hint       - 显示当前轮次提示
  pause      - 暂停游戏
  resume     - 恢复游戏
  last-score - 查看上次成绩
  initconf   - 创建自定义配置文件
  help       - 显示帮助信息
  quit/exit  - 退出程序

使用 help <command> 查看特定命令的详细帮助
`.trim();
  }

  /**
   * 获取特定命令的帮助
   */
  static getCommandHelp(command: string): string {
    const helpMap: Record<string, string> = {
      start: `
start - 开始新的闯关会话

用法: start [config_file]

示例:
  start           - 使用默认配置开始
  start custom.yml - 使用自定义配置文件开始
`,
      scan: `
scan - 扫描材料目录

用法: scan <directory_path>

示例:
  scan ./materials - 扫描当前目录下的 materials 文件夹
  scan /data/docs  - 扫描指定目录
`,
      submit: `
submit - 提交当前轮次材料

用法: submit

提交当前轮次的材料进行计分和差距检测。
`,
      score: `
score - 查看当前成绩

用法: score

显示当前会话的积分、排名、已完成轮次情况。
`,
      report: `
report - 生成差距报告

用法: report [options]

选项:
  --format <format>  - 输出格式 (json/csv/text，默认 text)
  --output <file>   - 导出到文件

示例:
  report              - 在终端显示报告
  report --format json - 输出 JSON 格式
  report --output gap_report.csv - 导出为 CSV
`,
      hint: `
hint - 显示当前轮次提示

用法: hint [-v|--verbose]

显示当前状态下的提示信息。
`,
      pause: `
pause - 暂停游戏

用法: pause

保存当前进度并暂停游戏。
`,
      resume: `
resume - 恢复游戏

用法: resume

恢复已暂停的游戏会话。
`,
      'last-score': `
last-score - 查看上次成绩

用法: last-score

显示历史最高分和最近一次会话成绩。
`,
      initconf: `
initconf - 创建自定义配置文件

用法: initconf

通过交互式问卷创建自定义材料配置文件。
`,
      help: `
help - 显示帮助信息

用法: help [command]

示例:
  help       - 显示所有命令
  help scan  - 显示 scan 命令的详细帮助
`,
      quit: `
quit - 退出程序

用法: quit

保存进度并退出程序。
`
    };

    return helpMap[command.toLowerCase()] || `未找到命令 "${command}" 的帮助信息`;
  }
}
