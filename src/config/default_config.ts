/**
 * 默认材料配置生成器
 * 生成三级甲等医院评审材料配置
 */

import {
  MaterialConfig,
  MaterialItem,
  MaterialCategory,
  RoundDefinition
} from './types.js';

/**
 * 生成默认三级甲等医院评审材料配置
 */
export function generateDefaultConfig(): MaterialConfig {
  const items: MaterialItem[] = [
    // === 医院资质 ===
    {
      id: 'HQ-001',
      name: '医疗机构执业许可证',
      category: MaterialCategory.HOSPITAL_QUALIFICATION,
      pathPattern: 'docs/**/医疗机构执业许可证*',
      fileFormats: ['pdf', 'jpg', 'png'],
      points: 10,
      isRequired: true,
      roundId: 1,
      description: '医院合法执业的核心证件',
      priority: 5
    },
    {
      id: 'HQ-002',
      name: '组织机构代码证',
      category: MaterialCategory.HOSPITAL_QUALIFICATION,
      pathPattern: 'docs/**/组织机构代码*',
      fileFormats: ['pdf', 'jpg', 'png'],
      points: 8,
      isRequired: true,
      roundId: 1,
      description: '医院组织机构身份证明',
      priority: 4
    },
    {
      id: 'HQ-003',
      name: '医院等级批准文件',
      category: MaterialCategory.HOSPITAL_QUALIFICATION,
      pathPattern: 'docs/**/等级批准*',
      fileFormats: ['pdf'],
      points: 10,
      isRequired: true,
      roundId: 1,
      description: '卫生行政部门出具的等级评定文件',
      priority: 5
    },
    {
      id: 'HQ-004',
      name: '消防验收合格证明',
      category: MaterialCategory.HOSPITAL_QUALIFICATION,
      pathPattern: 'docs/**/消防*验收*',
      fileFormats: ['pdf'],
      points: 8,
      isRequired: true,
      roundId: 1,
      description: '建筑物消防安全证明',
      priority: 4
    },
    {
      id: 'HQ-005',
      name: '辐射安全许可证',
      category: MaterialCategory.HOSPITAL_QUALIFICATION,
      pathPattern: 'docs/**/辐射安全*',
      fileFormats: ['pdf'],
      points: 6,
      isRequired: true,
      roundId: 2,
      description: '放射性设备使用许可',
      priority: 3
    },

    // === 科室人员 ===
    {
      id: 'DS-001',
      name: '科室人员编制表',
      category: MaterialCategory.DEPARTMENT_STAFF,
      pathPattern: 'docs/**/人员编制*',
      fileFormats: ['pdf', 'xlsx', 'xls'],
      points: 8,
      isRequired: true,
      roundId: 1,
      description: '各科室人员数量与配置',
      priority: 4
    },
    {
      id: 'DS-002',
      name: '执业医师资格证统计',
      category: MaterialCategory.DEPARTMENT_STAFF,
      pathPattern: 'docs/**/执业医师*',
      fileFormats: ['pdf', 'xlsx'],
      points: 10,
      isRequired: true,
      roundId: 1,
      description: '注册执业医师名册与资质',
      priority: 5
    },
    {
      id: 'DS-003',
      name: '护士执业证统计',
      category: MaterialCategory.DEPARTMENT_STAFF,
      pathPattern: 'docs/**/护士*执业*',
      fileFormats: ['pdf', 'xlsx'],
      points: 8,
      isRequired: true,
      roundId: 2,
      description: '注册护士名册与资质',
      priority: 4
    },
    {
      id: 'DS-004',
      name: '大型设备上岗证',
      category: MaterialCategory.DEPARTMENT_STAFF,
      pathPattern: 'docs/**/大型设备*上岗*',
      fileFormats: ['pdf'],
      points: 6,
      isRequired: true,
      roundId: 2,
      description: 'CT/MRI等大型设备操作资质',
      priority: 3
    },
    {
      id: 'DS-005',
      name: '继续医学教育学分统计',
      category: MaterialCategory.DEPARTMENT_STAFF,
      pathPattern: 'docs/**/继续医学教育*',
      fileFormats: ['pdf', 'xlsx'],
      points: 5,
      isRequired: false,
      roundId: 3,
      description: '年度继续医学教育完成情况',
      priority: 2
    },

    // === 制度流程 ===
    {
      id: 'RP-001',
      name: '医院章程',
      category: MaterialCategory.REGULATIONS,
      pathPattern: 'docs/**/医院章程*',
      fileFormats: ['pdf'],
      points: 10,
      isRequired: true,
      roundId: 1,
      description: '医院基本管理制度',
      priority: 5
    },
    {
      id: 'RP-002',
      name: '党委会议事规则',
      category: MaterialCategory.REGULATIONS,
      pathPattern: 'docs/**/党委*议事*',
      fileFormats: ['pdf'],
      points: 6,
      isRequired: true,
      roundId: 1,
      description: '党委决策制度',
      priority: 3
    },
    {
      id: 'RP-003',
      name: '院长办公会议事规则',
      category: MaterialCategory.REGULATIONS,
      pathPattern: 'docs/**/院长*办公*议事*',
      fileFormats: ['pdf'],
      points: 6,
      isRequired: true,
      roundId: 1,
      description: '院长办公会决策制度',
      priority: 3
    },
    {
      id: 'RP-004',
      name: '科室工作制度汇编',
      category: MaterialCategory.REGULATIONS,
      pathPattern: 'docs/**/科室*制度*',
      fileFormats: ['pdf'],
      points: 8,
      isRequired: true,
      roundId: 2,
      description: '各科室工作制度',
      priority: 4
    },
    {
      id: 'RP-005',
      name: '医疗质量管理委员会文件',
      category: MaterialCategory.REGULATIONS,
      pathPattern: 'docs/**/医疗质量*委员会*',
      fileFormats: ['pdf'],
      points: 8,
      isRequired: true,
      roundId: 2,
      description: '医疗质量管理组织文件',
      priority: 4
    },
    {
      id: 'RP-006',
      name: '应急预案汇编',
      category: MaterialCategory.REGULATIONS,
      pathPattern: 'docs/**/应急预案*',
      fileFormats: ['pdf'],
      points: 8,
      isRequired: true,
      roundId: 3,
      description: '各类突发事件应急预案',
      priority: 4
    },

    // === 医疗质量 ===
    {
      id: 'MQ-001',
      name: '医疗质量管理制度',
      category: MaterialCategory.MEDICAL_QUALITY,
      pathPattern: 'docs/**/医疗质量*制度*',
      fileFormats: ['pdf'],
      points: 10,
      isRequired: true,
      roundId: 2,
      description: '核心医疗质量管理制度',
      priority: 5
    },
    {
      id: 'MQ-002',
      name: '病历质量评价标准',
      category: MaterialCategory.MEDICAL_QUALITY,
      pathPattern: 'docs/**/病历*质量*',
      fileFormats: ['pdf'],
      points: 8,
      isRequired: true,
      roundId: 2,
      description: '病历书写与质量评价规范',
      priority: 4
    },
    {
      id: 'MQ-003',
      name: '手术分级管理制度',
      category: MaterialCategory.MEDICAL_QUALITY,
      pathPattern: 'docs/**/手术*分级*',
      fileFormats: ['pdf'],
      points: 8,
      isRequired: true,
      roundId: 2,
      description: '手术权限管理与分级制度',
      priority: 4
    },
    {
      id: 'MQ-004',
      name: '处方点评制度',
      category: MaterialCategory.MEDICAL_QUALITY,
      pathPattern: 'docs/**/处方点评*',
      fileFormats: ['pdf'],
      points: 6,
      isRequired: true,
      roundId: 3,
      description: '处方质量评价与点评制度',
      priority: 3
    },
    {
      id: 'MQ-005',
      name: '不良事件报告制度',
      category: MaterialCategory.MEDICAL_QUALITY,
      pathPattern: 'docs/**/不良事件*',
      fileFormats: ['pdf'],
      points: 8,
      isRequired: true,
      roundId: 3,
      description: '医疗不良事件报告与分析',
      priority: 4
    },

    // === 护理管理 ===
    {
      id: 'NM-001',
      name: '护理管理制度',
      category: MaterialCategory.NURSING_MANAGEMENT,
      pathPattern: 'docs/**/护理*制度*',
      fileFormats: ['pdf'],
      points: 10,
      isRequired: true,
      roundId: 2,
      description: '护理质量管理制度',
      priority: 5
    },
    {
      id: 'NM-002',
      name: '护理人员分层管理方案',
      category: MaterialCategory.NURSING_MANAGEMENT,
      pathPattern: 'docs/**/护理*分层*',
      fileFormats: ['pdf'],
      points: 6,
      isRequired: true,
      roundId: 3,
      description: '护理人员能力分层配置',
      priority: 3
    },
    {
      id: 'NM-003',
      name: '护理安全管理规定',
      category: MaterialCategory.NURSING_MANAGEMENT,
      pathPattern: 'docs/**/护理*安全*',
      fileFormats: ['pdf'],
      points: 8,
      isRequired: true,
      roundId: 3,
      description: '护理安全管理制度',
      priority: 4
    },
    {
      id: 'NM-004',
      name: '护理质量评价标准',
      category: MaterialCategory.NURSING_MANAGEMENT,
      pathPattern: 'docs/**/护理*质量*评价*',
      fileFormats: ['pdf'],
      points: 6,
      isRequired: false,
      roundId: 3,
      description: '护理质量考核标准',
      priority: 3
    },

    // === 院感管理 ===
    {
      id: 'IC-001',
      name: '医院感染管理制度',
      category: MaterialCategory.INFECTION_CONTROL,
      pathPattern: 'docs/**/院感*制度*',
      fileFormats: ['pdf'],
      points: 10,
      isRequired: true,
      roundId: 3,
      description: '院感防控核心制度',
      priority: 5
    },
    {
      id: 'IC-002',
      name: '消毒隔离制度',
      category: MaterialCategory.INFECTION_CONTROL,
      pathPattern: 'docs/**/消毒*隔离*',
      fileFormats: ['pdf'],
      points: 8,
      isRequired: true,
      roundId: 3,
      description: '消毒与隔离规范',
      priority: 4
    },
    {
      id: 'IC-003',
      name: '医疗废物管理制度',
      category: MaterialCategory.INFECTION_CONTROL,
      pathPattern: 'docs/**/医疗废物*',
      fileFormats: ['pdf'],
      points: 6,
      isRequired: true,
      roundId: 4,
      description: '医疗废物处理规范',
      priority: 3
    },
    {
      id: 'IC-004',
      name: '传染病报告制度',
      category: MaterialCategory.INFECTION_CONTROL,
      pathPattern: 'docs/**/传染病*报告*',
      fileFormats: ['pdf'],
      points: 6,
      isRequired: true,
      roundId: 4,
      description: '传染病疫情报告制度',
      priority: 3
    },

    // === 医疗设备 ===
    {
      id: 'ME-001',
      name: '医疗设备台账',
      category: MaterialCategory.MEDICAL_EQUIPMENT,
      pathPattern: 'docs/**/设备*台账*',
      fileFormats: ['pdf', 'xlsx'],
      points: 8,
      isRequired: true,
      roundId: 2,
      description: '全院医疗设备清单',
      priority: 4
    },
    {
      id: 'ME-002',
      name: '大型设备配置许可证',
      category: MaterialCategory.MEDICAL_EQUIPMENT,
      pathPattern: 'docs/**/大型设备*配置*',
      fileFormats: ['pdf'],
      points: 10,
      isRequired: true,
      roundId: 2,
      description: '甲类、乙类大型设备配置许可',
      priority: 5
    },
    {
      id: 'ME-003',
      name: '设备维修保养记录',
      category: MaterialCategory.MEDICAL_EQUIPMENT,
      pathPattern: 'docs/**/设备*维修*',
      fileFormats: ['pdf', 'xlsx'],
      points: 6,
      isRequired: true,
      roundId: 4,
      description: '设备定期维护记录',
      priority: 3
    },

    // === 信息系统 ===
    {
      id: 'IS-001',
      name: '医院信息系统管理制度',
      category: MaterialCategory.INFORMATION_SYSTEM,
      pathPattern: 'docs/**/信息系统*制度*',
      fileFormats: ['pdf'],
      points: 8,
      isRequired: true,
      roundId: 3,
      description: 'HIS/EMR等系统管理制度',
      priority: 4
    },
    {
      id: 'IS-002',
      name: '信息安全管理制度',
      category: MaterialCategory.INFORMATION_SYSTEM,
      pathPattern: 'docs/**/信息安全*',
      fileFormats: ['pdf'],
      points: 8,
      isRequired: true,
      roundId: 3,
      description: '网络安全与数据安全制度',
      priority: 4
    },
    {
      id: 'IS-003',
      name: '数据备份与灾难恢复方案',
      category: MaterialCategory.INFORMATION_SYSTEM,
      pathPattern: 'docs/**/数据*备份*',
      fileFormats: ['pdf'],
      points: 6,
      isRequired: true,
      roundId: 4,
      description: '数据安全备份与恢复机制',
      priority: 3
    },

    // === 安全管理 ===
    {
      id: 'SM-001',
      name: '安全生产管理制度',
      category: MaterialCategory.SAFETY_MANAGEMENT,
      pathPattern: 'docs/**/安全生产*',
      fileFormats: ['pdf'],
      points: 8,
      isRequired: true,
      roundId: 3,
      description: '医院安全生产管理',
      priority: 4
    },
    {
      id: 'SM-002',
      name: '危险化学品管理制度',
      category: MaterialCategory.SAFETY_MANAGEMENT,
      pathPattern: 'docs/**/危险化学品*',
      fileFormats: ['pdf'],
      points: 6,
      isRequired: true,
      roundId: 4,
      description: '危化品安全管理',
      priority: 3
    },

    // === 临床路径 ===
    {
      id: 'CP-001',
      name: '临床路径管理制度',
      category: MaterialCategory.CLINICAL_PATHWAY,
      pathPattern: 'docs/**/临床路径*',
      fileFormats: ['pdf'],
      points: 8,
      isRequired: true,
      roundId: 3,
      description: '临床路径管理规范',
      priority: 4
    },
    {
      id: 'CP-002',
      name: '单病种质量管理制度',
      category: MaterialCategory.CLINICAL_PATHWAY,
      pathPattern: 'docs/**/单病种*',
      fileFormats: ['pdf'],
      points: 6,
      isRequired: false,
      roundId: 4,
      description: '单病种质量管理',
      priority: 3
    },

    // === 药品管理 ===
    {
      id: 'DM-001',
      name: '药品管理制度',
      category: MaterialCategory.DRUG_MANAGEMENT,
      pathPattern: 'docs/**/药品*制度*',
      fileFormats: ['pdf'],
      points: 8,
      isRequired: true,
      roundId: 2,
      description: '药品采购、存储、使用管理制度',
      priority: 4
    },
    {
      id: 'DM-002',
      name: '麻醉药品管理制度',
      category: MaterialCategory.DRUG_MANAGEMENT,
      pathPattern: 'docs/**/麻醉药品*',
      fileFormats: ['pdf'],
      points: 10,
      isRequired: true,
      roundId: 2,
      description: '麻醉药品与精神药品管理',
      priority: 5
    },
    {
      id: 'DM-003',
      name: '处方管理制度',
      category: MaterialCategory.DRUG_MANAGEMENT,
      pathPattern: 'docs/**/处方*制度*',
      fileFormats: ['pdf'],
      points: 6,
      isRequired: true,
      roundId: 3,
      description: '处方开具与管理规范',
      priority: 3
    },

    // === 应急管理 ===
    {
      id: 'EM-001',
      name: '应急管理组织架构',
      category: MaterialCategory.EMERGENCY_MANAGEMENT,
      pathPattern: 'docs/**/应急*组织*',
      fileFormats: ['pdf'],
      points: 6,
      isRequired: true,
      roundId: 3,
      description: '应急管理领导小组',
      priority: 3
    },
    {
      id: 'EM-002',
      name: '突发公共卫生事件预案',
      category: MaterialCategory.EMERGENCY_MANAGEMENT,
      pathPattern: 'docs/**/突发*公共卫生*',
      fileFormats: ['pdf'],
      points: 8,
      isRequired: true,
      roundId: 4,
      description: '突发公共卫生事件应对预案',
      priority: 4
    },

    // === 医学伦理 ===
    {
      id: 'ME-001',
      name: '医学伦理委员会文件',
      category: MaterialCategory.MEDICAL_ETHICS,
      pathPattern: 'docs/**/伦理*委员会*',
      fileFormats: ['pdf'],
      points: 8,
      isRequired: true,
      roundId: 4,
      description: '伦理委员会组织与制度',
      priority: 4
    },
    {
      id: 'ME-002',
      name: '知情同意书管理制度',
      category: MaterialCategory.MEDICAL_ETHICS,
      pathPattern: 'docs/**/知情同意*',
      fileFormats: ['pdf'],
      points: 6,
      isRequired: true,
      roundId: 4,
      description: '患者知情同意管理',
      priority: 3
    },

    // === 患者满意度 ===
    {
      id: 'PS-001',
      name: '患者满意度调查报告',
      category: MaterialCategory.PATIENT_SATISFACTION,
      pathPattern: 'docs/**/满意度*',
      fileFormats: ['pdf', 'xlsx'],
      points: 6,
      isRequired: false,
      roundId: 4,
      description: '第三方满意度调查结果',
      priority: 2
    },
    {
      id: 'PS-002',
      name: '投诉处理记录',
      category: MaterialCategory.PATIENT_SATISFACTION,
      pathPattern: 'docs/**/投诉*',
      fileFormats: ['pdf'],
      points: 5,
      isRequired: false,
      roundId: 4,
      description: '患者投诉处理档案',
      priority: 2
    }
  ];

  const rounds: RoundDefinition[] = [
    {
      id: 1,
      name: '基础资质与人员',
      categories: [
        MaterialCategory.HOSPITAL_QUALIFICATION,
        MaterialCategory.DEPARTMENT_STAFF,
        MaterialCategory.REGULATIONS
      ],
      timeLimit: 30,
      description: '医院基础资质证照与人员配置审查'
    },
    {
      id: 2,
      name: '医疗质量与护理',
      categories: [
        MaterialCategory.MEDICAL_QUALITY,
        MaterialCategory.NURSING_MANAGEMENT,
        MaterialCategory.DRUG_MANAGEMENT
      ],
      timeLimit: 35,
      description: '医疗质量、护理管理与药品管理审查'
    },
    {
      id: 3,
      name: '感控与安全',
      categories: [
        MaterialCategory.INFECTION_CONTROL,
        MaterialCategory.SAFETY_MANAGEMENT,
        MaterialCategory.INFORMATION_SYSTEM,
        MaterialCategory.CLINICAL_PATHWAY,
        MaterialCategory.EMERGENCY_MANAGEMENT
      ],
      timeLimit: 40,
      description: '院感控制、安全管理、信息系统与应急管理审查'
    },
    {
      id: 4,
      name: '综合评审',
      categories: [
        MaterialCategory.MEDICAL_EQUIPMENT,
        MaterialCategory.MEDICAL_ETHICS,
        MaterialCategory.PATIENT_SATISFACTION,
        MaterialCategory.SUBMISSION_DOCS
      ],
      timeLimit: 45,
      description: '综合申报材料与最终评审'
    }
  ];

  return {
    version: '1.0.0',
    hospitalGrade: '三级甲等',
    reviewType: '医院等级评审',
    createdAt: new Date().toISOString(),
    items,
    rounds
  };
}

export default generateDefaultConfig;