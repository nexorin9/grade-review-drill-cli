/**
 * 材料配置加载器
 * 支持 YAML/JSON 格式配置加载和验证
 */

import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import {
  MaterialConfig,
  LoadOptions,
  ValidationResult,
  ValidationError,
  MaterialItem,
  MaterialCategory,
  RoundDefinition
} from './types.js';
import { generateDefaultConfig } from './default_config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * 材料配置加载器
 */
export class MaterialConfigLoader {
  private config: MaterialConfig | null = null;
  private configPath: string | null = null;

  /**
   * 加载配置文件
   * @param path 配置文件路径（YAML 或 JSON）
   */
  loadFromYaml(path: string): MaterialConfig {
    try {
      const fullPath = resolve(process.cwd(), path);
      const content = readFileSync(fullPath, 'utf-8');

      // 简单 YAML 解析（支持基本格式）
      const config = this.parseYaml(content);
      this.config = config as MaterialConfig;
      this.configPath = fullPath;

      return this.config;
    } catch (error) {
      throw new Error(`加载 YAML 配置失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  /**
   * 从 JSON 加载配置
   * @param path JSON 配置文件路径
   */
  loadFromJson(path: string): MaterialConfig {
    try {
      const fullPath = resolve(process.cwd(), path);
      const content = readFileSync(fullPath, 'utf-8');
      const config = JSON.parse(content) as MaterialConfig;

      this.validate(config);
      this.config = config;
      this.configPath = fullPath;

      return this.config;
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new Error(`JSON 解析失败: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * 生成默认配置
   */
  generateDefault(): MaterialConfig {
    this.config = generateDefaultConfig();
    return this.config;
  }

  /**
   * 获取当前配置
   */
  getConfig(): MaterialConfig {
    if (!this.config) {
      this.config = generateDefaultConfig();
    }
    return this.config;
  }

  /**
   * 验证配置有效性
   * @param config 要验证的配置（默认为当前配置）
   */
  validate(config?: MaterialConfig): ValidationResult {
    const cfg = config || this.config;
    if (!cfg) {
      return {
        valid: false,
        errors: [{ field: 'config', message: '配置不存在' }]
      };
    }

    const errors: ValidationError[] = [];

    // 验证必填字段
    if (!cfg.version) {
      errors.push({ field: 'version', message: '缺少版本号' });
    }
    if (!cfg.hospitalGrade) {
      errors.push({ field: 'hospitalGrade', message: '缺少医院等级' });
    }
    if (!cfg.reviewType) {
      errors.push({ field: 'reviewType', message: '缺少评审类型' });
    }

    // 验证材料项
    if (!cfg.items || !Array.isArray(cfg.items)) {
      errors.push({ field: 'items', message: '缺少材料项列表' });
    } else {
      cfg.items.forEach((item, index) => {
        const itemErrors = this.validateMaterialItem(item, index);
        errors.push(...itemErrors);
      });
    }

    // 验证轮次定义
    if (!cfg.rounds || !Array.isArray(cfg.rounds)) {
      errors.push({ field: 'rounds', message: '缺少轮次定义' });
    } else {
      cfg.rounds.forEach((round, index) => {
        const roundErrors = this.validateRound(round, index);
        errors.push(...roundErrors);
      });
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * 验证单个材料项
   */
  private validateMaterialItem(item: MaterialItem, index: number): ValidationError[] {
    const errors: ValidationError[] = [];
    const prefix = `items[${index}]`;

    if (!item.id) {
      errors.push({ field: `${prefix}.id`, message: '缺少材料ID' });
    }
    if (!item.name) {
      errors.push({ field: `${prefix}.name`, message: '缺少材料名称' });
    }
    if (!item.category) {
      errors.push({ field: `${prefix}.category`, message: '缺少材料类别' });
    } else if (!Object.values(MaterialCategory).includes(item.category)) {
      errors.push({ field: `${prefix}.category`, message: `无效的材料类别: ${item.category}`, value: item.category });
    }
    if (!item.pathPattern) {
      errors.push({ field: `${prefix}.pathPattern`, message: '缺少路径模式' });
    }
    if (!item.fileFormats || !Array.isArray(item.fileFormats) || item.fileFormats.length === 0) {
      errors.push({ field: `${prefix}.fileFormats`, message: '缺少文件格式列表' });
    }
    if (typeof item.points !== 'number' || item.points < 0) {
      errors.push({ field: `${prefix}.points`, message: '分值必须是非负数字', value: item.points });
    }

    return errors;
  }

  /**
   * 验证轮次定义
   */
  private validateRound(round: RoundDefinition, index: number): ValidationError[] {
    const errors: ValidationError[] = [];
    const prefix = `rounds[${index}]`;

    if (!round.id) {
      errors.push({ field: `${prefix}.id`, message: '缺少轮次ID' });
    }
    if (!round.name) {
      errors.push({ field: `${prefix}.name`, message: '缺少轮次名称' });
    }
    if (!round.categories || !Array.isArray(round.categories) || round.categories.length === 0) {
      errors.push({ field: `${prefix}.categories`, message: '缺少轮次类别' });
    }
    if (typeof round.timeLimit !== 'number' || round.timeLimit <= 0) {
      errors.push({ field: `${prefix}.timeLimit`, message: '时间限制必须是正数', value: round.timeLimit });
    }

    return errors;
  }

  /**
   * 简单 YAML 解析器
   * 支持基本的多行字符串、数组、嵌套对象
   */
  private parseYaml(content: string): MaterialConfig {
    const lines = content.split('\n');
    const result: any = {};
    let currentKey = '';
    let currentIndent = 0;
    let inArray = false;
    let arrayItems: any[] = [];
    let currentObject: any = null;
    let objectKey = '';

    for (const rawLine of lines) {
      const line = rawLine.replace(/\r$/, ''); // 处理 Windows 换行符
      if (!line.trim() || line.trim().startsWith('#')) continue;

      const indent = line.search(/\S/);
      const trimmed = line.trim();

      // 检测数组开始
      if (trimmed.endsWith(':') && !trimmed.includes('[') && !trimmed.includes('{')) {
        const key = trimmed.slice(0, -1).trim();
        if (indent > currentIndent || !inArray) {
          if (objectKey) {
            // 嵌套对象结束
            if (currentObject) {
              if (Array.isArray(result[currentKey])) {
                result[currentKey].push(currentObject);
              }
            }
            objectKey = '';
            currentObject = null;
          }
          currentKey = key;
          currentIndent = indent;
          inArray = false;
          arrayItems = [];
        } else if (inArray) {
          // 数组中的对象结束
          if (currentObject) {
            arrayItems.push(currentObject);
          }
          currentObject = null;
          objectKey = '';
        }
        continue;
      }

      // 检测嵌套对象开始（带有 : 后跟内容）
      if (trimmed.includes(':') && !trimmed.startsWith('-')) {
        const [key, ...valueParts] = trimmed.split(':');
        const value = valueParts.join(':').trim();

        if (inArray && objectKey) {
          // 在嵌套对象中
          if (currentObject && objectKey) {
            currentObject[key.trim()] = this.parseValue(value);
          }
        } else {
          result[key.trim()] = this.parseValue(value);
        }
        continue;
      }

      // 检测数组元素
      if (trimmed.startsWith('-')) {
        const content = trimmed.slice(1).trim();

        if (content.includes(':')) {
          // 对象作为数组元素
          if (currentObject && objectKey) {
            arrayItems.push(currentObject);
          }
          const [key, ...valueParts] = content.split(':');
          objectKey = key.trim();
          currentObject = { [objectKey]: this.parseValue(valueParts.join(':').trim()) };
          inArray = true;
        } else if (content) {
          // 简单值数组
          if (!inArray || !objectKey) {
            arrayItems.push(this.parseValue(content));
            inArray = true;
          } else if (currentObject) {
            currentObject = this.parseValue(content);
          }
        }
        continue;
      }
    }

    // 处理最后的数组/对象
    if (objectKey && currentObject) {
      arrayItems.push(currentObject);
    }
    if (arrayItems.length > 0) {
      result[currentKey] = arrayItems;
    }

    // 处理 items 数组中的材料项
    if (result.items && Array.isArray(result.items)) {
      result.items = result.items.map((item: any) => this.normalizeMaterialItem(item));
    }

    // 处理 rounds 数组
    if (result.rounds && Array.isArray(result.rounds)) {
      result.rounds = result.rounds.map((round: any) => this.normalizeRound(round));
    }

    return result as MaterialConfig;
  }

  /**
   * 解析值为适当的类型
   */
  private parseValue(value: string): any {
    if (!value) return '';
    const trimmed = value.trim();

    // 布尔值
    if (trimmed === 'true') return true;
    if (trimmed === 'false') return false;

    // 数字
    if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
      return parseFloat(trimmed);
    }

    // 去除引号
    if ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
        (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
      return trimmed.slice(1, -1);
    }

    return trimmed;
  }

  /**
   * 标准化材料项（驼峰转下划线等）
   */
  private normalizeMaterialItem(item: any): MaterialItem {
    return {
      id: item.id || item.material_id || '',
      name: item.name || item.material_name || '',
      category: item.category || item.material_category || '',
      pathPattern: item.pathPattern || item.path_pattern || item.path || '',
      fileFormats: item.fileFormats || item.file_formats || item.formats || [],
      points: item.points || item.score || 10,
      isRequired: item.isRequired ?? item.is_required ?? item.required ?? true,
      roundId: item.roundId || item.round_id || item.round,
      description: item.description || item.desc || '',
      priority: item.priority || 3
    };
  }

  /**
   * 标准化轮次定义
   */
  private normalizeRound(round: any): RoundDefinition {
    return {
      id: round.id || round.round_id || 1,
      name: round.name || round.round_name || `Round ${round.id}`,
      categories: round.categories || round.category || [],
      timeLimit: round.timeLimit || round.time_limit || round.timeLimit || 30,
      description: round.description || round.desc || ''
    };
  }

  /**
   * 保存配置到文件
   * @param path 输出路径（默认使用加载时的路径）
   * @param format 输出格式 ('json' 或 'yaml')
   */
  save(path?: string, format: 'json' | 'yaml' = 'json'): void {
    if (!this.config) {
      throw new Error('没有可保存的配置');
    }

    const outputPath = path || this.configPath;
    if (!outputPath) {
      throw new Error('未指定输出路径且没有原始配置路径');
    }

    const fullPath = resolve(process.cwd(), outputPath);

    if (format === 'json') {
      writeFileSync(fullPath, JSON.stringify(this.config, null, 2), 'utf-8');
    } else {
      // YAML 格式输出（简化版）
      const yaml = this.configToYaml(this.config);
      writeFileSync(fullPath, yaml, 'utf-8');
    }
  }

  /**
   * 配置转 YAML 字符串
   */
  private configToYaml(config: MaterialConfig): string {
    const lines: string[] = [
      `# 等级评审材料配置`,
      `# 生成时间: ${config.createdAt}`,
      `# 医院等级: ${config.hospitalGrade}`,
      `# 评审类型: ${config.reviewType}`,
      '',
      `version: "${config.version}"`,
      `hospitalGrade: "${config.hospitalGrade}"`,
      `reviewType: "${config.reviewType}"`,
      `createdAt: "${config.createdAt}"`,
      ''
    ];

    lines.push('items:');
    for (const item of config.items) {
      lines.push(`  - id: "${item.id}"`);
      lines.push(`    name: "${item.name}"`);
      lines.push(`    category: "${item.category}"`);
      lines.push(`    pathPattern: "${item.pathPattern}"`);
      lines.push(`    fileFormats: [${item.fileFormats.map(f => `"${f}"`).join(', ')}]`);
      lines.push(`    points: ${item.points}`);
      lines.push(`    isRequired: ${item.isRequired}`);
      if (item.roundId) lines.push(`    roundId: ${item.roundId}`);
      if (item.description) lines.push(`    description: "${item.description}"`);
      if (item.priority) lines.push(`    priority: ${item.priority}`);
      lines.push('');
    }

    lines.push('rounds:');
    for (const round of config.rounds) {
      lines.push(`  - id: ${round.id}`);
      lines.push(`    name: "${round.name}"`);
      lines.push(`    categories: [${round.categories.map(c => `"${c}"`).join(', ')}]`);
      lines.push(`    timeLimit: ${round.timeLimit}`);
      if (round.description) lines.push(`    description: "${round.description}"`);
      lines.push('');
    }

    return lines.join('\n');
  }

  /**
   * 按类别获取材料项
   */
  getItemsByCategory(category: MaterialCategory): MaterialItem[] {
    const config = this.getConfig();
    return config.items.filter(item => item.category === category);
  }

  /**
   * 按轮次获取材料项
   */
  getItemsByRound(roundId: number): MaterialItem[] {
    const config = this.getConfig();
    return config.items.filter(item => item.roundId === roundId);
  }

  /**
   * 获取必检材料项
   */
  getRequiredItems(): MaterialItem[] {
    const config = this.getConfig();
    return config.items.filter(item => item.isRequired);
  }

  /**
   * 获取所有材料类别
   */
  getCategories(): MaterialCategory[] {
    const config = this.getConfig();
    const categories = new Set(config.items.map(item => item.category));
    return Array.from(categories);
  }

  /**
   * 获取轮次信息
   */
  getRounds(): RoundDefinition[] {
    const config = this.getConfig();
    return config.rounds;
  }

  /**
   * 获取单个轮次信息
   */
  getRound(roundId: number): RoundDefinition | undefined {
    const config = this.getConfig();
    return config.rounds.find(r => r.id === roundId);
  }

  /**
   * 获取配置统计信息
   */
  getStats(): { totalItems: number; requiredItems: number; totalPoints: number; categories: number; rounds: number } {
    const config = this.getConfig();
    return {
      totalItems: config.items.length,
      requiredItems: config.items.filter(i => i.isRequired).length,
      totalPoints: config.items.reduce((sum, i) => sum + i.points, 0),
      categories: this.getCategories().length,
      rounds: config.rounds.length
    };
  }
}

export default MaterialConfigLoader;