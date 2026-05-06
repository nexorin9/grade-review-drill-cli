-- 材料配置表：存储评审材料清单
CREATE TABLE IF NOT EXISTS materials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL,
    name TEXT NOT NULL,
    path_pattern TEXT NOT NULL,
    file_formats TEXT NOT NULL,
    points INTEGER DEFAULT 10,
    is_required INTEGER DEFAULT 1,
    round_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 游戏会话表：存储每次闯关会话
CREATE TABLE IF NOT EXISTS game_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    start_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    end_time DATETIME,
    status TEXT DEFAULT 'in_progress',
    total_score INTEGER DEFAULT 0,
    difficulty TEXT DEFAULT 'standard',
    config_name TEXT DEFAULT 'default',
    current_round INTEGER DEFAULT 1,
    elapsed_time INTEGER DEFAULT 0,
    last_action_time DATETIME
);

-- 分数记录表：存储每轮得分详情
CREATE TABLE IF NOT EXISTS scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    category TEXT NOT NULL,
    score INTEGER DEFAULT 0,
    max_score INTEGER DEFAULT 0,
    round_num INTEGER NOT NULL,
    submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES game_sessions(id)
);

-- 审计日志表：记录所有操作
CREATE TABLE IF NOT EXISTS audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    action TEXT NOT NULL,
    details TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES game_sessions(id)
);