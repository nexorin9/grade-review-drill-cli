# Hospital Grade Review Drill CLI

A gamified CLI game that turns hospital accreditation (grade review) material preparation into an过关式 (challenge-style) experience. Designed for IT department self-checks, drill training, supporting material scanning, gap detection, real-time scoring, and report export.

## Features

- **Gamified Challenge Design**: Material preparation is divided into multiple rounds with alternating submissions and real-time scoring
- **Gap Detection**: Automatically compare material checklists against actual files, outputting missing item lists and remediation suggestions
- **Multiple Difficulty Levels**: Beginner / Standard / Challenge / Inferno modes
- **Achievement System**: Unlock achievements for first completion, perfect score, no timeout, etc.
- **Session Persistence**: Support pause/resume; continue after unexpected exit
- **Report Export**: Support CSV/JSON/Text format gap reports
- **Audit Log**: Record all operations, support session replay

## Tech Stack

- Node.js / TypeScript
- SQLite (better-sqlite3)

## Directory Structure

```
grade-review-drill-cli/
├── src/
│   ├── cli/          # CLI main program and commands
│   ├── config/       # Configuration loading
│   ├── db/           # Database module
│   ├── engine/       # Game engine (state machine, scoring, gap detection)
│   ├── exporters/    # Report export
│   └── ui/           # UI components
├── examples/         # Sample configurations and data
├── buymeacoffee.png  # Donation image
└── package.json
```

## Quick Start

```bash
# Install dependencies
npm install

# Build project
npm run build

# Start CLI
npm start

# View help
npm start -- help
```

## Commands

| Command | Description |
|---------|-------------|
| `start` | Start a new challenge session |
| `scan <dir>` | Scan materials in specified directory |
| `submit` | Submit current round materials |
| `score` | View current score and ranking |
| `report` | Generate gap report |
| `hint` | Show hints for current round |
| `pause` | Pause current game |
| `resume` | Resume paused game |
| `initconf` | Create custom material configuration |

## Usage Example

```bash
# Start challenge
> start

# Scan materials directory
> scan /path/to/materials

# Submit current round
> submit

# View score
> score

# Generate report
> report --format json --output report.json
```

## Difficulty Levels

| Level | Time Limit | Score Multiplier | Missing Item Limit |
|-------|------------|------------------|-------------------|
| Beginner | 30 min/round | 1.0x | None |
| Standard | 20 min/round | 1.5x | 5 items |
| Challenge | 15 min/round | 2.0x | 3 items |
| Inferno | 10 min/round | 3.0x | 1 item |

## Achievement System

- First Completion: Complete any difficulty for the first time
- Perfect Score: Achieve a perfect score in any round
- No Timeout: Complete the game without any timeout penalty
- Zero Missing: All materials submitted in a round
- Full Category: All material categories completed
