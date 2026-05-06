import Database from 'better-sqlite3';
import { mkdirSync } from 'fs';

export class DatabaseManager {
  private db: Database.Database | null = null;
  private dbPath: string;

  constructor(dbPath: string = 'data/grade-review.db') {
    this.dbPath = dbPath;
  }

  init(): void {
    // Ensure data directory exists
    const dataDir = this.dbPath.split('/').slice(0, -1).join('/');
    if (dataDir) {
      mkdirSync(dataDir, { recursive: true });
    }

    this.db = new Database(this.dbPath);
    this.db.pragma('journal_mode = WAL');
    this.migrate();
  }

  getDb(): Database.Database {
    if (!this.db) {
      throw new Error('Database not initialized. Call init() first.');
    }
    return this.db;
  }

  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }

  migrate(): void {
    if (!this.db) return;

    // Inline schema to avoid path issues after compilation
    const schema = `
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

CREATE TABLE IF NOT EXISTS audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    action TEXT NOT NULL,
    details TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES game_sessions(id)
);
    `.trim();

    // Execute each CREATE TABLE statement
    const statements = schema.split(';').filter(s => s.trim());
    for (const statement of statements) {
      if (statement.trim()) {
        this.db.exec(statement);
      }
    }
  }

  // Helper methods for common operations
  createSession(configName: string = 'default', difficulty: string = 'standard'): number {
    const db = this.getDb();
    const stmt = db.prepare(`
      INSERT INTO game_sessions (config_name, difficulty, status, start_time)
      VALUES (?, ?, 'in_progress', datetime('now'))
    `);
    const result = stmt.run(configName, difficulty);
    return result.lastInsertRowid as number;
  }

  updateSessionScore(sessionId: number, totalScore: number): void {
    const db = this.getDb();
    const stmt = db.prepare(`
      UPDATE game_sessions
      SET total_score = ?, last_action_time = datetime('now')
      WHERE id = ?
    `);
    stmt.run(totalScore, sessionId);
  }

  endSession(sessionId: number, status: string = 'completed'): void {
    const db = this.getDb();
    const stmt = db.prepare(`
      UPDATE game_sessions
      SET status = ?, end_time = datetime('now'), last_action_time = datetime('now')
      WHERE id = ?
    `);
    stmt.run(status, sessionId);
  }

  addScoreRecord(sessionId: number, category: string, score: number, maxScore: number, roundNum: number): void {
    const db = this.getDb();
    const stmt = db.prepare(`
      INSERT INTO scores (session_id, category, score, max_score, round_num, submitted_at)
      VALUES (?, ?, ?, ?, ?, datetime('now'))
    `);
    stmt.run(sessionId, category, score, maxScore, roundNum);
  }

  logAction(sessionId: number, action: string, details: string): void {
    const db = this.getDb();
    const stmt = db.prepare(`
      INSERT INTO audit_log (session_id, action, details, timestamp)
      VALUES (?, ?, ?, datetime('now'))
    `);
    stmt.run(sessionId, action, details);
  }

  getSession(sessionId: number): any {
    const db = this.getDb();
    const stmt = db.prepare('SELECT * FROM game_sessions WHERE id = ?');
    return stmt.get(sessionId);
  }

  getSessionScores(sessionId: number): any[] {
    const db = this.getDb();
    const stmt = db.prepare('SELECT * FROM scores WHERE session_id = ? ORDER BY round_num');
    return stmt.all(sessionId);
  }

  getLeaderboard(limit: number = 10): any[] {
    const db = this.getDb();
    const stmt = db.prepare(`
      SELECT session_id, total_score, config_name, difficulty, start_time, end_time
      FROM game_sessions
      WHERE status = 'completed'
      ORDER BY total_score DESC
      LIMIT ?
    `);
    return stmt.all(limit);
  }
}