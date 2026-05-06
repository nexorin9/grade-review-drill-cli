/**
 * 材料配置模块的类型定义
 */

/**
 * 材料类别
 */
export enum MaterialCategory {
  HOSPITAL_QUALIFICATION = 'hospital_qualification',   // 医院资质
  DEPARTMENT_STAFF = 'department_staff',              // 科室人员
  REGULATIONS = 'regulations',                        // 制度流程
  MEDICAL_QUALITY = 'medical_quality',                // 医疗质量
  NURSING_MANAGEMENT = 'nursing_management',          // 护理管理
  INFECTION_CONTROL = 'infection_control',            // 院感管理
  MEDICAL_EQUIPMENT = 'medical_equipment',           // 医疗设备
  INFORMATION_SYSTEM = 'information_system',          // 信息系统
  SAFETY_MANAGEMENT = 'safety_management',            // 安全管理
  CLINICAL_PATHWAY = 'clinical_pathway',             // 临床路径
  DRUG_MANAGEMENT = 'drug_management',                // 药品管理
  EMERGENCY_MANAGEMENT = 'emergency_management',      // 应急管理
  MEDICAL_ETHICS = 'medical_ethics',                 // 医学伦理
  PATIENT_SATISFACTION = 'patient_satisfaction',     // 患者满意度
  SUBMISSION_DOCS = 'submission_docs'                // 申报材料
}

/**
 * 单个材料项
 */
export interface MaterialItem {
  /** 材料ID */
  id: string;
  /** 材料名称 */
  name: string;
  /** 所属类别 */
  category: MaterialCategory;
  /** 文件路径模式（支持 glob 通配符） */
  pathPattern: string;
  /** 支持的文件格式 */
  fileFormats: string[];
  /** 分值 */
  points: number;
  /** 是否为必检项 */
  isRequired: boolean;
  /** 所属评审轮次 */
  roundId?: number;
  /** 描述 */
  description?: string;
  /** 优先级（1-5，5 最高） */
  priority?: number;
}

/**
 * 材料配置
 */
export interface MaterialConfig {
  /** 配置文件版本 */
  version: string;
  /** 医院等级（如 三级甲等） */
  hospitalGrade: string;
  /** 评审类型 */
  reviewType: string;
  /** 配置创建时间 */
  createdAt: string;
  /** 材料项列表 */
  items: MaterialItem[];
  /** 评审轮次定义 */
  rounds: RoundDefinition[];
}

/**
 * 评审轮次定义
 */
export interface RoundDefinition {
  /** 轮次ID */
  id: number;
  /** 轮次名称 */
  name: string;
  /** 包含的类别 */
  categories: MaterialCategory[];
  /** 时间限制（分钟） */
  timeLimit: number;
  /** 描述 */
  description?: string;
}

/**
 * 配置加载选项
 */
export interface LoadOptions {
  /** 配置文件路径 */
  path?: string;
  /** 是否验证配置有效性 */
  validate?: boolean;
  /** 是否使用严格模式 */
  strict?: boolean;
}

/**
 * 验证错误
 */
export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

/**
 * 验证结果
 */
export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

/**
 * 难度等级配置
 */
export interface DifficultyConfig {
  name: string;
  /** 时间限制系数 */
  timeLimitMultiplier: number;
  /** 计分系数 */
  scoreMultiplier: number;
  /** 缺失项扣分倍数 */
  missingPenaltyMultiplier: number;
  /** 描述 */
  description: string;
}

export const DIFFICULTY_CONFIGS: Record<string, DifficultyConfig> = {
  easy: {
    name: '新手',
    timeLimitMultiplier: 1.5,
    scoreMultiplier: 1.0,
    missingPenaltyMultiplier: 0.5,
    description: '适合初次练习，时间充裕'
  },
  standard: {
    name: '标准',
    timeLimitMultiplier: 1.0,
    scoreMultiplier: 1.0,
    missingPenaltyMultiplier: 1.0,
    description: '标准评审难度'
  },
  challenge: {
    name: '挑战',
    timeLimitMultiplier: 0.8,
    scoreMultiplier: 1.2,
    missingPenaltyMultiplier: 1.5,
    description: '时间紧张，需要熟练掌握'
  },
  nightmare: {
    name: '炼狱',
    timeLimitMultiplier: 0.6,
    scoreMultiplier: 1.5,
    missingPenaltyMultiplier: 2.0,
    description: '极度挑战，几乎不可能完成'
  }
};