/**
 * Phase 6: MRL 预审
 * 
 * 自动进行 Medical, Regulatory, Legal 三层合规预检
 * 包含 3 条消息
 */

import {
  ConversationMessage,
  ConversationPhase,
  TextMessage,
  ProgressMessage,
  ReviewResultMessage,
  ReviewDimension,
  CollectedData,
} from './types';

// 基础时间戳（接续 Phase 5）
const BASE_TIME = 1735714200000 + 660000;

/**
 * 消息 6.1: 用户触发预审
 */
export const msg_6_1_user_trigger: TextMessage = {
  id: 'msg_6_1',
  role: 'user',
  timestamp: BASE_TIME,
  phase: ConversationPhase.PRE_REVIEW_RUNNING,
  type: 'text',
  content: '开始MRL预审',
};

/**
 * 消息 6.2: 预审进度
 */
export const msg_6_2_reviewing: ProgressMessage = {
  id: 'msg_6_2',
  role: 'agent',
  timestamp: BASE_TIME + 2000,
  phase: ConversationPhase.PRE_REVIEW_RUNNING,
  type: 'progress',
  content: '正在进行 MRL 合规预审...',
  steps: [
    {
      id: 'medical',
      label: 'Medical 医学审核',
      status: 'done',
      detail: '8个维度，32项检查',
    },
    {
      id: 'regulatory',
      label: 'Regulatory 法规审核',
      status: 'running',
      detail: '10个维度，45项检查',
    },
    {
      id: 'legal',
      label: 'Legal 法务审核',
      status: 'pending',
      detail: '9个维度，38项检查',
    },
  ],
  currentStep: 1,
  overallProgress: 45,
};

/**
 * 预审结果维度数据
 */
export const preReviewDimensions: ReviewDimension[] = [
  {
    id: 'medical',
    name: 'Medical 医学审核',
    icon: '🏥',
    status: 'pass',
    checks: [
      { rule: '科学准确性：内容与当前医学共识一致', status: 'pass' },
      { rule: '循证依据：引用的数据有可追溯来源（STEP研究）', status: 'pass' },
      { rule: '适应症与人群：未超出替尔泊肽获批适应症范围', status: 'pass' },
      { rule: '疗效声明：使用"可能"、"有助于"等适当措辞', status: 'pass' },
      { rule: '安全信息：未涉及具体用药剂量，符合科普定位', status: 'pass' },
      { rule: '获益-风险平衡：侧重疾病认知，未做效果承诺', status: 'pass' },
      { rule: '医学语境完整性：讲者身份明确，学术背景清晰', status: 'pass' },
      { rule: '医学伦理：尊重患者知情权，无歧视性表述', status: 'pass' },
    ],
  },
  {
    id: 'regulatory',
    name: 'Regulatory 法规审核',
    icon: '📋',
    status: 'note',
    checks: [
      { rule: '内容分类：属于科普教育类，非药品广告', status: 'pass' },
      { rule: '受众与渠道：面向医生，符合HCP传播要求', status: 'pass' },
      { rule: 'PI一致性：未涉及具体处方信息', status: 'pass' },
      { rule: '声明合规：疗效表述使用适当限定词', status: 'pass' },
      { rule: '风险披露：科普内容无需完整风险信息', status: 'pass' },
      { rule: '数据呈现：引用STEP研究，需确认引用格式', status: 'note', note: '建议在视频中添加参考文献标注' },
      { rule: '必要声明：品牌水印已包含', status: 'pass' },
      { rule: '剪辑边界：未改变讲者原意', status: 'pass' },
      { rule: 'PV/医学咨询触发：无不良反应讨论', status: 'pass' },
      { rule: '可审计性：每个片段有完整时间戳记录', status: 'pass' },
    ],
  },
  {
    id: 'legal',
    name: 'Legal 法务审核',
    icon: '⚖️',
    status: 'pass',
    checks: [
      { rule: '版权：素材来源于公司授权会议录像', status: 'pass' },
      { rule: '讲者权益：张明教授已签署内容授权协议', status: 'pass' },
      { rule: '第三方肖像：视频中无第三方人物出现', status: 'pass' },
      { rule: '个人信息保护：无患者个人信息', status: 'pass' },
      { rule: '合同合规：使用范围在授权范围内', status: 'pass' },
      { rule: 'AI/剪辑边界：剪辑未改变原始表述', status: 'pass' },
      { rule: '虚假陈述风险：内容真实，无夸大', status: 'pass' },
      { rule: '免责声明：品牌结尾包含必要声明', status: 'pass' },
      { rule: '审计准备：完整BOM（物料清单）可追溯', status: 'pass' },
    ],
  },
];

/**
 * 消息 6.3: 预审结果
 */
export const msg_6_3_result: ReviewResultMessage = {
  id: 'msg_6_3',
  role: 'agent',
  timestamp: BASE_TIME + 25000,
  phase: ConversationPhase.PRE_REVIEW_RESULT,
  type: 'review_result',
  content: '✅ **MRL 预审完成**',
  reviewType: 'pre',
  overallStatus: 'pass_with_notes',
  dimensions: preReviewDimensions,
  pendingConfirmations: [
    {
      id: 'ref_confirm',
      question: 'Regulatory建议：是否需要在视频中添加STEP研究的参考文献标注？',
      options: [
        { label: '是，添加文献标注', action: 'add_reference' },
        { label: '否，维持现状', action: 'skip_reference' },
      ],
    },
  ],
  auditTrail: {
    documentId: 'PRE-2026-001-001',
    reviewedAt: '2026-01-01 11:15:00',
    validUntil: '2026-01-31',
    rulesetVersion: 'MRL-Ruleset-v2.1.0',
  },
  actions: [
    {
      id: 'proceed',
      label: '确认，继续',
      primary: true,
    },
    {
      id: 'adjust',
      label: '我有意见需要调整',
    },
  ],
};

/**
 * Phase 6 所有消息
 */
export const phase6Messages: ConversationMessage[] = [
  msg_6_1_user_trigger,
  msg_6_2_reviewing,
  msg_6_3_result,
];

/**
 * Phase 6 累积数据
 */
export const phase6CollectedData: Partial<CollectedData> = {
  preReviewResult: preReviewDimensions,
};

