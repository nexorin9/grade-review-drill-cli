# 等级评审材料闯关 CLI

将等级评审（医院评审）材料准备流程设计为闯关式 CLI 游戏。适用于信息科自查、演练培训，支持材料扫描、差距检测、实时计分和报告导出。

## 功能特性

- **闯关式游戏化设计**：将评审材料准备分为多个 round，轮流提交材料、实时计分
- **差距检测**：自动比对材料清单与实际文件，输出缺失清单和整改建议
- **多种难度等级**：新手/标准/挑战/炼狱模式
- **成就系统**：首次通关、满分通关、无超时等成就解锁
- **会话持久化**：支持暂停/恢复，异常退出后可继续
- **报告导出**：支持 CSV/JSON/Text 格式差距报告
- **审计日志**：记录所有操作，支持会话回放

## 技术栈

- Node.js / TypeScript
- SQLite（better-sqlite3）

## 目录结构

```
grade-review-drill-cli/
├── src/
│   ├── cli/          # CLI 主程序和命令
│   ├── config/       # 配置加载
│   ├── db/           # 数据库模块
│   ├── engine/       # 游戏引擎（状态机、计分、差距检测）
│   ├── exporters/    # 报告导出
│   └── ui/           # UI 组件
├── examples/         # 示例配置和数据
├── buymeacoffee.png  # 打赏图片
└── package.json
```

## 快速开始

```bash
# 安装依赖
npm install

# 构建项目
npm run build

# 启动 CLI
npm start

# 查看帮助
npm start -- help
```

## 命令说明

| 命令 | 说明 |
|------|------|
| `start` | 开始新的闯关会话 |
| `scan <dir>` | 扫描指定目录的材料 |
| `submit` | 提交当前 round 材料 |
| `score` | 查看当前成绩和排名 |
| `report` | 生成差距报告 |
| `hint` | 显示当前 round 提示 |
| `pause` | 暂停当前游戏 |
| `resume` | 恢复已暂停的游戏 |
| `initconf` | 创建自定义材料配置 |

## 使用示例

```bash
# 开始闯关
> start

# 扫描材料目录
> scan /path/to/materials

# 提交当前 round
> submit

# 查看成绩
> score

# 生成报告
> report --format json --output report.json
```

## 难度等级

| 等级 | 时间限制 | 计分系数 | 缺失项限制 |
|------|----------|----------|------------|
| 新手 | 30 分钟/round | 1.0x | 无 |
| 标准 | 20 分钟/round | 1.5x | 5 项 |
| 挑战 | 15 分钟/round | 2.0x | 3 项 |
| 炼狱 | 10 分钟/round | 3.0x | 1 项 |

## 成就系统

- 首次通关：完成任意难度首次通关
- 满分通关：某 round 获得满分
- 无超时：完成游戏且无超时扣分
- 零遗漏：某 round 所有材料均已提交
- 全类别完成：所有材料类别均完成提交

---

## 支持作者

如果您觉得这个项目对您有帮助，欢迎打赏支持！
Wechat:gdgdmp
![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| 币种 | 地址 |
|------|------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |