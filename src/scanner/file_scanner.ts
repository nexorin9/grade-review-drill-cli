/**
 * 文件系统扫描器
 * 实现文件存在性检测和格式校验功能
 */

import * as fs from 'fs';
import * as path from 'path';
import { glob } from 'glob';
import type {
  FileCheckResult,
  ScanResult,
  FormatError,
  ScanOptions,
  PatternMatchResult
} from './types.js';

export class FileScanner {
  private options: Required<ScanOptions>;

  constructor(options: Partial<ScanOptions> = {}) {
    this.options = {
      recursive: options.recursive ?? true,
      followSymlinks: options.followSymlinks ?? false,
      maxDepth: options.maxDepth ?? 10,
      ignoreHidden: options.ignoreHidden ?? true
    };
  }

  /**
   * 扫描指定目录，检测给定路径模式对应的文件
   */
  async scan(patterns: string[], baseDir: string): Promise<ScanResult> {
    const startTime = Date.now();
    const foundFiles: FileCheckResult[] = [];
    const missingFiles: string[] = [];
    const formatErrors: FormatError[] = [];
    let totalSize = 0;

    for (const pattern of patterns) {
      const resolvedPattern = path.isAbsolute(pattern)
        ? pattern
        : path.join(baseDir, pattern);

      const files = await this.matchPattern(resolvedPattern, baseDir);

      if (files.length === 0) {
        // 检查是目录不存在还是没有匹配文件
        const dirPart = pattern.split('*')[0] || pattern;
        const dirPath = path.dirname(dirPart.startsWith('/') || dirPart.startsWith('\\') ? dirPart : path.join(baseDir, dirPart));
        if (fs.existsSync(dirPath)) {
          missingFiles.push(pattern);
        } else {
          missingFiles.push(pattern);
        }
        continue;
      }

      for (const filePath of files) {
        const checkResult = await this.checkFile(filePath);
        foundFiles.push(checkResult);
        if (checkResult.exists) {
          totalSize += checkResult.size;
        }
      }
    }

    const scanTime = Date.now() - startTime;

    return {
      totalFiles: foundFiles.length + missingFiles.length,
      totalSize,
      foundFiles,
      missingFiles,
      formatErrors,
      scanTime,
      scannedAt: new Date().toISOString()
    };
  }

  /**
   * 检查单个文件的存在性和格式
   */
  async checkFile(filePath: string): Promise<FileCheckResult> {
    const result: FileCheckResult = {
      path: filePath,
      exists: false,
      size: 0,
      format: null,
      isValid: false
    };

    try {
      const stats = fs.statSync(filePath);
      result.exists = true;
      result.size = stats.size;

      // 检测格式
      result.format = this.detectFormat(filePath);

      // 检查文件是否可读
      fs.accessSync(filePath, fs.constants.R_OK);
      result.isValid = result.exists;
    } catch (error) {
      result.exists = false;
      result.error = error instanceof Error ? error.message : String(error);
    }

    return result;
  }

  /**
   * 使用 glob 模式匹配文件
   */
  async matchPattern(pattern: string, baseDir: string): Promise<string[]> {
    try {
      const normalizedPattern = pattern.replace(/\\/g, '/');

      const files = await glob(normalizedPattern, {
        cwd: baseDir,
        absolute: true,
        nodir: true,
        dot: !this.options.ignoreHidden,
        follow: this.options.followSymlinks
      });

      return files.filter(f => {
        if (this.options.ignoreHidden) {
          const basename = path.basename(f);
          return !basename.startsWith('.');
        }
        return true;
      });
    } catch (error) {
      console.error(`Pattern matching error for ${pattern}:`, error);
      return [];
    }
  }

  /**
   * 检测文件格式
   */
  detectFormat(filePath: string): string | null {
    const ext = path.extname(filePath).toLowerCase().slice(1);
    if (!ext) return null;

    const formatMap: Record<string, string[]> = {
      'pdf': ['pdf'],
      'doc': ['doc'],
      'docx': ['docx'],
      'xls': ['xls'],
      'xlsx': ['xlsx'],
      'ppt': ['ppt'],
      'pptx': ['pptx'],
      'txt': ['txt'],
      'md': ['md'],
      'json': ['json'],
      'yaml': ['yaml', 'yml'],
      'xml': ['xml'],
      'zip': ['zip'],
      'rar': ['rar'],
      '7z': ['7z'],
      'jpg': ['jpg', 'jpeg'],
      'png': ['png'],
      'gif': ['gif'],
      'bmp': ['bmp'],
      'svg': ['svg'],
      'tif': ['tif', 'tiff']
    };

    for (const [format, extensions] of Object.entries(formatMap)) {
      if (extensions.includes(ext)) {
        return format;
      }
    }

    return ext;
  }

  /**
   * 检测文件 magic bytes 格式
   */
  detectMagicBytes(filePath: string): string | null {
    try {
      const buffer = Buffer.alloc(8);
      const fd = fs.openSync(filePath, 'r');
      fs.readSync(fd, buffer, 0, 8, 0);
      fs.closeSync(fd);

      // PDF magic bytes
      if (buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46) {
        return 'pdf';
      }
      // DOCX (ZIP-based)
      if (buffer[0] === 0x50 && buffer[1] === 0x4B) {
        return 'zip-based'; // could be docx, xlsx, pptx
      }
      // PNG
      if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) {
        return 'png';
      }
      // JPEG
      if (buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) {
        return 'jpeg';
      }
    } catch {
      // ignore
    }
    return null;
  }

  /**
   * 验证文件格式是否匹配预期
   */
  checkFormat(filePath: string, expectedFormats: string[]): boolean {
    const actualFormat = this.detectFormat(filePath);
    if (!actualFormat) return false;

    const normalizedExpected = expectedFormats.map(f => f.toLowerCase());
    return normalizedExpected.includes(actualFormat) ||
           normalizedExpected.some(f => {
             const formatExtensions: Record<string, string[]> = {
               'pdf': ['pdf'],
               'word': ['doc', 'docx'],
               'excel': ['xls', 'xlsx'],
               'ppt': ['ppt', 'pptx'],
               'image': ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg'],
               'archive': ['zip', 'rar', '7z']
             };
             const exts = formatExtensions[f] || [f];
             return exts.includes(actualFormat);
           });
  }

  /**
   * 批量检查文件格式
   */
  checkFormats(files: string[], expectedFormats: string[]): FormatError[] {
    const errors: FormatError[] = [];

    for (const file of files) {
      if (!this.checkFormat(file, expectedFormats)) {
        const actualFormat = this.detectFormat(file) || 'unknown';
        errors.push({
          path: file,
          expectedFormat: expectedFormats.join(', '),
          actualFormat
        });
      }
    }

    return errors;
  }

  /**
   * 获取目录树结构
   */
  async getDirectoryTree(dirPath: string, depth = 0): Promise<Array<{ path: string; isDirectory: boolean; children?: Array<{ path: string; isDirectory: boolean; children?: unknown[] }> }>> {
    if (depth > this.options.maxDepth) return [];

    try {
      const entries = fs.readdirSync(dirPath, { withFileTypes: true });
      const result = [];

      for (const entry of entries) {
        if (this.options.ignoreHidden && entry.name.startsWith('.')) continue;

        const fullPath = path.join(dirPath, entry.name);
        if (entry.isDirectory()) {
          const children = await this.getDirectoryTree(fullPath, depth + 1);
          result.push({ path: fullPath, isDirectory: true, children });
        } else {
          result.push({ path: fullPath, isDirectory: false });
        }
      }

      return result;
    } catch {
      return [];
    }
  }
}