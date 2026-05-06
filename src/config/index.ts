/**
 * 材料配置模块导出
 */

// 类型导出
export {
  MaterialCategory,
  MaterialItem,
  MaterialConfig,
  RoundDefinition,
  LoadOptions,
  ValidationError,
  ValidationResult,
  DifficultyConfig,
  DIFFICULTY_CONFIGS
} from './types.js';

// 默认配置生成器
export { generateDefaultConfig } from './default_config.js';

// 配置加载器
export { MaterialConfigLoader } from './material_config.js';

// 默认实例（便捷使用）
import { MaterialConfigLoader } from './material_config.js';
import { generateDefaultConfig } from './default_config.js';

export const defaultMaterialConfig = generateDefaultConfig();
export const materialConfigLoader = new MaterialConfigLoader();