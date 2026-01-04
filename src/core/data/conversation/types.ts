/**
 * 礼来内容引擎 - 对话流类型定义
 * 
 * 定义完整的11阶段对话流程所需的所有类型
 */

// ==================== 枚举定义 ====================

/**
 * 对话流程的11个阶段
 */
export enum ConversationPhase {
  // Phase 1: 需求探索（多轮对话）
  EXPLORE_INIT = 'explore_init',
  EXPLORE_DIRECTION = 'explore_direction',
  EXPLORE_FOCUS = 'explore_focus',
  EXPLORE_CONFIRM = 'explore_confirm',
  
  // Phase 2: 素材推荐
  SEARCH_LOADING = 'search_loading',
  SEARCH_RESULT = 'search_result',
  
  // Phase 3: 需求细化
  SPECIFY_FORM = 'specify_form',
  
  // Phase 4: 任务确认
  TASK_SUMMARY = 'task_summary',
  
  // Phase 5: 智能剪辑
  GENERATE_ANALYZING = 'generate_analyzing',
  GENERATE_PLANNING = 'generate_planning',
  GENERATE_RENDERING = 'generate_rendering',
  
  // Phase 6: MRL预审
  PRE_REVIEW_RUNNING = 'pre_review_running',
  PRE_REVIEW_RESULT = 'pre_review_result',
  
  // Phase 7: 用户反馈
  USER_FEEDBACK = 'user_feedback',
  FEEDBACK_ADJUSTING = 'feedback_adjusting',
  
  // Phase 8: MRL正式审核
  FORMAL_REVIEW_SUBMITTED = 'formal_review_submitted',
  FORMAL_REVIEW_PENDING = 'formal_review_pending',
  FORMAL_REVIEW_RESULT = 'formal_review_result',
  FORMAL_REVIEW_FIXING = 'formal_review_fixing',
  FORMAL_REVIEW_PASSED = 'formal_review_passed',
  
  // Phase 9: 多尺寸延展
  EXTEND_SELECT = 'extend_select',
  EXTEND_GENERATING = 'extend_generating',
  
  // Phase 10: 精细编辑
  EDIT_LIST = 'edit_list',
  EDIT_DETAIL = 'edit_detail',
  
  // Phase 11: 最终确认
  FINAL_PREVIEW = 'final_preview',
  FINAL_COMPLETE = 'final_complete',
}

/**
 * 消息发送者
 */
export type MessageRole = 'agent' | 'user' | 'system';

/**
 * 消息内容类型
 */
export type MessageContentType = 
  | 'text'
  | 'text_with_options'
  | 'direction_confirm'
  | 'search_loading'
  | 'video_recommend'
  | 'form_input'
  | 'task_card'
  | 'progress'
  | 'video_plan'
  | 'review_result'
  | 'video_preview'
  | 'format_select'
  | 'video_gallery'
  | 'video_editor'
  | 'final_output'
  | 'complete';

// ==================== 基础类型 ====================

/**
 * 基础消息结构
 */
export interface BaseMessage {
  id: string;
  role: MessageRole;
  timestamp: number;
  phase: ConversationPhase;
}

/**
 * 通用选项
 */
export interface Option {
  id: string;
  label: string;
  icon?: string;
  description?: string;
  selected?: boolean;
}

/**
 * 通用操作按钮
 */
export interface ActionButton {
  id: string;
  label: string;
  primary?: boolean;
  icon?: string;
}

// ==================== 消息类型定义 ====================

/**
 * 纯文本消息
 */
export interface TextMessage extends BaseMessage {
  type: 'text';
  content: string;
}

/**
 * 带选项的文本消息
 */
export interface TextWithOptionsMessage extends BaseMessage {
  type: 'text_with_options';
  content: string;
  options: Option[];
  allowMultiple?: boolean;
}

/**
 * 方向确认卡片消息
 */
export interface DirectionConfirmMessage extends BaseMessage {
  type: 'direction_confirm';
  content: string;
  summary: {
    product: string;
    contentType: string;
    coreMessage: string;
    focusPoints: string[];
  };
  actions: ActionButton[];
}

/**
 * 检索加载消息
 */
export interface SearchLoadingMessage extends BaseMessage {
  type: 'search_loading';
  content: string;
  searchCriteria: {
    product: string;
    indication: string;
    themes: string[];
  };
}

/**
 * 视频匹配分析
 */
export interface VideoMatchAnalysis {
  dimension: string;
  score: number; // 1-5
  description: string;
}

/**
 * 视频素材
 */
export interface VideoAsset {
  id: string;
  title: string;
  speaker: string;
  duration: number;
  durationFormatted: string;
  source: string;
  date: string;
  thumbnail?: string;
  matchAnalysis: VideoMatchAnalysis[];
  isRecommended: boolean;
  recommendReason?: string;
}

/**
 * 视频推荐消息
 */
export interface VideoRecommendMessage extends BaseMessage {
  type: 'video_recommend';
  content: string;
  videos: VideoAsset[];
  recommendation: {
    videoId: string;
    reasons: string[];
  };
  actions: ActionButton[];
}

/**
 * 渠道选项
 */
export interface ChannelOption {
  id: string;
  label: string;
  format: string;
  selected: boolean;
}

/**
 * 时长设置
 */
export interface DurationSetting {
  min: number;
  max: number;
  value: number;
  unit: string;
}

/**
 * 表单输入消息
 */
/**
 * 时长目标配置
 */
export interface DurationTarget {
  id: string;
  duration: number; // 秒
  durationDisplay: string; // 显示文本，如 "2分钟"
  quantity: number;
}

export interface FormInputMessage extends BaseMessage {
  type: 'form_input';
  content: string;
  formFields: {
    // 时长目标设置（新增）
    durationTargets: {
      label: string;
      targets: DurationTarget[];
      durationRange: {
        min: number;
        max: number;
        step: number;
        unit: string;
      };
    };
    audience: {
      label: string;
      options: Option[];
    };
    extras: {
      label: string;
      options: Array<{ id: string; label: string; checked: boolean }>;
    };
  };
  actions: ActionButton[];
}

/**
 * 输出需求项
 */
export interface OutputRequirement {
  channel: string;
  quantity: number;
  duration: string;
  format: string;
}

/**
 * 任务卡片数据
 */
export interface TaskCardData {
  id: string;
  sourceVideo: {
    title: string;
    duration: string;
    source: string;
  };
  contentDirection: {
    product: string;
    contentType: string;
    coreMessage: string;
    focusPoints: string[];
  };
  outputRequirements: OutputRequirement[];
  audience: string;
  extras: string[];
}

/**
 * 任务卡片消息
 */
export interface TaskCardMessage extends BaseMessage {
  type: 'task_card';
  content: string;
  taskCard: TaskCardData;
  editable: boolean;
  actions: ActionButton[];
}

/**
 * 进度步骤
 */
export interface ProgressStep {
  id: string;
  label: string;
  status: 'pending' | 'running' | 'done' | 'error';
  detail?: string;
}

/**
 * 发现项
 */
export interface Discovery {
  icon: string;
  text: string;
}

/**
 * 进度消息
 */
export interface ProgressMessage extends BaseMessage {
  type: 'progress';
  content: string;
  steps: ProgressStep[];
  currentStep: number;
  overallProgress?: number;
  discoveries?: Discovery[];
}

/**
 * 视频片段
 */
export interface VideoSegmentInfo {
  order: number;
  segmentId: string;
  label: string;
  timeRange: string;
  duration: string;
  role: string;
  text?: string;
}

/**
 * 视频规划
 */
export interface VideoPlan {
  id: string;
  title: string;
  channel: string;
  format: string;
  duration: number;
  durationFormatted: string;
  segments: VideoSegmentInfo[];
  logic: string;
}

/**
 * 视频规划消息
 */
export interface VideoPlanMessage extends BaseMessage {
  type: 'video_plan';
  content: string;
  plans: VideoPlan[];
  actions?: ActionButton[];
}

/**
 * 审核检查项
 */
export interface ReviewCheck {
  rule: string;
  status: 'pass' | 'note' | 'warning' | 'error';
  note?: string;
}

/**
 * 审核维度
 */
export interface ReviewDimension {
  id: string;
  name: string;
  icon: string;
  status: 'pass' | 'note' | 'warning' | 'error';
  checks: ReviewCheck[];
}

/**
 * 待确认项
 */
export interface PendingConfirmation {
  id: string;
  question: string;
  options: Array<{ label: string; action: string }>;
}

/**
 * 审核记录
 */
export interface AuditTrail {
  documentId: string;
  reviewedAt: string;
  reviewedBy?: string;
  validUntil: string;
  rulesetVersion: string;
}

/**
 * 视频审核问题
 */
export interface VideoIssue {
  timestamp: string;
  issue: string;
  suggestion: string;
  type: string;
}

/**
 * 视频审核状态
 */
export interface VideoReviewStatus {
  id: string;
  title: string;
  status: 'pass' | 'needs_revision';
  issues?: VideoIssue[];
}

/**
 * 审核结果消息
 */
export interface ReviewResultMessage extends BaseMessage {
  type: 'review_result';
  content: string;
  reviewType: 'pre' | 'formal';
  overallStatus: 'pass' | 'pass_with_notes' | 'needs_revision' | 'rejected';
  dimensions: ReviewDimension[];
  pendingConfirmations?: PendingConfirmation[];
  auditTrail?: AuditTrail;
  videos?: VideoReviewStatus[];
  actions: ActionButton[];
}

/**
 * 视频预览项
 */
export interface VideoPreviewItem {
  id: string;
  title: string;
  channel: string;
  format: string;
  duration: string;
  status: 'ready' | 'adjusted' | 'pending';
  adjustments?: string[];
  previewUrl: string;
  thumbnailUrl: string;
}

/**
 * 视频预览消息
 */
export interface VideoPreviewMessage extends BaseMessage {
  type: 'video_preview';
  content: string;
  videos: VideoPreviewItem[];
  actions: ActionButton[];
}

/**
 * 格式扩展选项
 */
export interface FormatExtension {
  id: string;
  format: string;        // 如 "16:9 横屏", "9:16 竖屏"
  aspectRatio: string;   // 如 "16:9", "9:16"
  duration: string;
  selected: boolean;
  isOriginal?: boolean;
  isCustom?: boolean;    // 是否为用户自定义尺寸
}

/**
 * 视频扩展选项
 */
export interface VideoExtensionOption {
  id: string;
  title: string;
  baseFormat: string;
  baseDuration: string;
  extensions: FormatExtension[];
}

/**
 * 格式选择消息
 */
export interface FormatSelectMessage extends BaseMessage {
  type: 'format_select';
  content: string;
  videos: VideoExtensionOption[];
  actions: ActionButton[];
}

/**
 * 画廊视频项
 */
export interface GalleryVideoItem {
  id: string;
  title: string;
  channel: string;
  format: string;
  duration: string;
  thumbnailUrl: string;
  previewUrl: string;
  canEdit: boolean;
}

/**
 * 视频画廊消息
 */
export interface VideoGalleryMessage extends BaseMessage {
  type: 'video_gallery';
  content: string;
  videos: GalleryVideoItem[];
  actions?: ActionButton[];
}

/**
 * 时间轴项
 */
export interface TimelineItem {
  id: string;
  type: 'opening' | 'segment' | 'ending' | 'transition';
  label: string;
  duration: string;
}

/**
 * 编辑器设置项
 */
export interface EditorSetting {
  current: string;
  options: string[];
}

/**
 * 编辑器设置
 */
export interface EditorSettings {
  // 转场动画
  transitionStyle?: EditorSetting;
  // 字幕相关
  subtitleStyle: EditorSetting;
  subtitlePosition?: EditorSetting;
  subtitleSize?: EditorSetting;
  // 背景音乐
  bgm: EditorSetting & { volume: number };
  // 旧版兼容（可选）
  openingTemplate?: EditorSetting;
  openingText?: EditorSetting;
  endingTemplate?: EditorSetting;
  endingText?: EditorSetting;
}

/**
 * 带编辑按钮的视频列表消息
 */
export interface VideoListWithEditMessage extends BaseMessage {
  type: 'video_list_with_edit';
  content: string;
  videos: VideoPreviewItem[];
  actions?: ActionButton[];
}

/**
 * 视频编辑器消息
 */
export interface VideoEditorMessage extends BaseMessage {
  type: 'video_editor';
  videoId: string;
  videoTitle: string;
  channel: string;
  format: string;
  previewUrl: string;
  timeline: TimelineItem[];
  settings: EditorSettings;
  actions: ActionButton[];
}

/**
 * 输出视频
 */
export interface OutputVideo {
  id: string;
  title: string;
  duration: string;
  format: string;
  thumbnailUrl?: string;
  previewUrl: string;
  downloadUrl: string;
  confirmed: boolean;
}

/**
 * 渠道输出
 */
export interface ChannelOutput {
  channel: string;
  channelIcon: string;
  videos: OutputVideo[];
}

/**
 * 附件
 */
export interface Attachment {
  name: string;
  type: string;
  icon: string;
  downloadUrl: string;
}

/**
 * 最终输出消息
 */
export interface FinalOutputMessage extends BaseMessage {
  type: 'final_output';
  content: string;
  taskId: string;
  mrlDocumentId: string;
  validPeriod: {
    from: string;
    to: string;
  };
  outputs: ChannelOutput[];
  attachments: Attachment[];
  actions: ActionButton[];
}

/**
 * 统计信息
 */
export interface CompletionStats {
  totalVideos: number;
  channels: string[];
  totalDuration: string;
  processingTime: string;
}

/**
 * 完成消息
 */
export interface CompleteMessage extends BaseMessage {
  type: 'complete';
  content: string;
  stats: CompletionStats;
  nextActions: Array<{
    id: string;
    label: string;
    icon: string;
    description?: string;
  }>;
}

// ==================== 联合类型 ====================

/**
 * 所有消息类型的联合
 */
export type ConversationMessage = 
  | TextMessage
  | TextWithOptionsMessage
  | DirectionConfirmMessage
  | SearchLoadingMessage
  | VideoRecommendMessage
  | FormInputMessage
  | TaskCardMessage
  | ProgressMessage
  | VideoPlanMessage
  | ReviewResultMessage
  | VideoPreviewMessage
  | FormatSelectMessage
  | VideoGalleryMessage
  | VideoEditorMessage
  | VideoListWithEditMessage
  | FinalOutputMessage
  | CompleteMessage;

// ==================== 对话状态 ====================

/**
 * 累积数据
 */
export interface CollectedData {
  // Phase 1: 需求探索
  product?: string;
  indication?: string;
  contentType?: string;
  coreMessage?: string;
  focusPoints?: string[];
  
  // Phase 2: 素材选择
  selectedVideoId?: string;
  selectedVideo?: VideoAsset;
  
  // Phase 3: 需求细化
  targetChannels?: string[];
  quantityPerChannel?: Record<string, number>;
  durationPerChannel?: Record<string, number>;
  targetAudience?: string;
  extras?: string[];
  
  // Phase 4: 任务确认
  confirmedTaskCard?: TaskCardData;
  
  // Phase 5-11: 后续阶段数据
  generatedPlans?: VideoPlan[];
  preReviewResult?: ReviewDimension[];
  userFeedback?: string;
  mrlDocumentId?: string;
  extendedFormats?: string[];
  finalOutputs?: ChannelOutput[];
}

/**
 * 完整对话状态
 */
export interface ConversationState {
  id: string;
  createdAt: number;
  updatedAt: number;
  currentPhase: ConversationPhase;
  messages: ConversationMessage[];
  collectedData: CollectedData;
  isWaitingForInput: boolean;
  isProcessing: boolean;
}

// ==================== 辅助类型 ====================

/**
 * 阶段信息
 */
export interface PhaseInfo {
  id: string;
  phase: ConversationPhase;
  label: string;
  description: string;
  order: number;
}

/**
 * 所有阶段信息
 */
export const PHASE_INFO: PhaseInfo[] = [
  { id: 'explore', phase: ConversationPhase.EXPLORE_INIT, label: '需求探索', description: '多轮对话明确内容方向', order: 1 },
  { id: 'recommend', phase: ConversationPhase.SEARCH_RESULT, label: '素材推荐', description: '智能检索匹配视频素材', order: 2 },
  { id: 'specify', phase: ConversationPhase.SPECIFY_FORM, label: '需求细化', description: '收集渠道、时长等必选项', order: 3 },
  { id: 'confirm', phase: ConversationPhase.TASK_SUMMARY, label: '任务确认', description: '确认任务卡片', order: 4 },
  { id: 'generate', phase: ConversationPhase.GENERATE_ANALYZING, label: '智能剪辑', description: 'AI分析并生成成片', order: 5 },
  { id: 'preReview', phase: ConversationPhase.PRE_REVIEW_RUNNING, label: 'MRL预审', description: '自动合规预检', order: 6 },
  { id: 'feedback', phase: ConversationPhase.USER_FEEDBACK, label: '用户反馈', description: '收集反馈并迭代调整', order: 7 },
  { id: 'formalReview', phase: ConversationPhase.FORMAL_REVIEW_SUBMITTED, label: 'MRL正审', description: '提交部门正式审核', order: 8 },
  { id: 'extend', phase: ConversationPhase.EXTEND_SELECT, label: '多尺寸延展', description: '批量生成多渠道版本', order: 9 },
  { id: 'edit', phase: ConversationPhase.EDIT_LIST, label: '精细编辑', description: '调整转场、花字、BGM等', order: 10 },
  { id: 'deliver', phase: ConversationPhase.FINAL_PREVIEW, label: '最终交付', description: '确认输出并下载', order: 11 },
];

