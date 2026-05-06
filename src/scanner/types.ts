/**
 * 文件扫描器类型定义
 */

export interface FileCheckResult {
  path: string;
  exists: boolean;
  size: number;
  format: string | null;
  isValid: boolean;
  error?: string;
}

export interface ScanResult {
  totalFiles: number;
  totalSize: number;
  foundFiles: FileCheckResult[];
  missingFiles: string[];
  formatErrors: FormatError[];
  scanTime: number;
  scannedAt: string;
}

export interface FormatError {
  path: string;
  expectedFormat: string;
  actualFormat: string;
}

export interface ScanOptions {
  recursive?: boolean;
  followSymlinks?: boolean;
  maxDepth?: number;
  ignoreHidden?: boolean;
}

export interface PatternMatchResult {
  pattern: string;
  matchedFiles: string[];
  unmatchedPatterns: string[];
}