/**
 * 规则解析脚本
 * 
 * 读取 public 目录下的 3 个审核规则 md 文件，
 * 按"维度"分割内容，生成结构化的规则数据文件。
 * 
 * 运行：npx tsx scripts/parse-rules.ts
 */

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 规则配置
const RULES_CONFIG = [
  {
    id: 'legal',
    label: 'Legal 审核',
    icon: '⚖️',
    file: 'legal审核.md',
  },
  {
    id: 'medical',
    label: 'Medical 审核',
    icon: '🏥',
    file: 'medical审核.md',
  },
  {
    id: 'regulatory',
    label: 'Regulatory 审核',
    icon: '📋',
    file: 'regulatory审核.md',
  },
];

// 子规则图标映射
const SUB_RULE_ICONS: Record<string, string> = {
  '版权': '©️',
  '著作权': '©️',
  '讲者': '🎤',
  '第三方': '👥',
  '入镜': '📹',
  '个人信息': '🔐',
  '隐私': '🔐',
  '合同': '📄',
  'AI': '🤖',
  '编辑': '✏️',
  '虚假': '⚠️',
  '不正当': '⚠️',
  '免责': '📜',
  '责任': '📜',
  '审计': '🔍',
  '留痕': '🔍',
  '科学': '🔬',
  '准确': '🔬',
  '证据': '📊',
  '适应症': '💊',
  '人群': '👨‍👩‍👧‍👦',
  '疗效': '📈',
  '安全': '🛡️',
  '风险': '⚖️',
  '获益': '⚖️',
  '上下文': '📝',
  '完整': '📝',
  '伦理': '❤️',
  '临床': '🏥',
  '内容属性': '🏷️',
  '场景': '🏷️',
  '受众': '🎯',
  '渠道': '🎯',
  '产品信息': '📦',
  '版本': '📦',
  '宣称': '📢',
  '公平': '⚖️',
  '数据': '📊',
  '图表': '📊',
  '标识': '🏷️',
  '声明': '📜',
  '不良事件': '⚠️',
  '医学咨询': '💬',
  '可审计': '🔍',
};

// 根据维度标题获取图标
function getIconForDimension(title: string): string {
  for (const [keyword, icon] of Object.entries(SUB_RULE_ICONS)) {
    if (title.includes(keyword)) {
      return icon;
    }
  }
  return '📌';
}

// 解析单个 md 文件，按维度分割
function parseMdFile(content: string): { label: string; content: string }[] {
  const dimensions: { label: string; content: string }[] = [];
  
  // 按行分割，查找维度标题行
  const lines = content.split('\n');
  const splitPoints: { lineIndex: number; title: string }[] = [];
  
  // 维度编号的中文数字
  const chineseNums = '一二三四五六七八九十';
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // 匹配 "维度X：" 或 "维度X:" 开头的行（包括可能的空格）
    const match = line.match(/^\s*维度([一二三四五六七八九十]+)[：:]\s*(.+)/);
    if (match) {
      splitPoints.push({
        lineIndex: i,
        title: match[2].trim(),
      });
    }
  }
  
  
  // 如果没有找到维度，返回整个文件作为一个内容
  if (splitPoints.length === 0) {
    return [{ label: '全部内容', content: content.trim() }];
  }
  
  // 按维度分割内容
  for (let i = 0; i < splitPoints.length; i++) {
    const startLine = splitPoints[i].lineIndex;
    const endLine = i < splitPoints.length - 1 ? splitPoints[i + 1].lineIndex : lines.length;
    
    const dimensionContent = lines.slice(startLine, endLine).join('\n').trim();
    const title = splitPoints[i].title;
    
    dimensions.push({
      label: title,
      content: dimensionContent,
    });
  }
  
  return dimensions;
}

// 主函数
async function main() {
  const publicDir = path.join(__dirname, '..', 'public');
  const outputPath = path.join(__dirname, '..', 'src', 'core', 'data', 'rulesData.ts');
  
  const rules: any[] = [];
  
  for (const config of RULES_CONFIG) {
    const filePath = path.join(publicDir, config.file);
    
    if (!fs.existsSync(filePath)) {
      console.error(`❌ 文件不存在: ${filePath}`);
      continue;
    }
    
    const content = fs.readFileSync(filePath, 'utf-8');
    const dimensions = parseMdFile(content);
    
    console.log(`✅ 解析 ${config.file}: 找到 ${dimensions.length} 个维度`);
    
    // 构建子规则
    const subRules = dimensions.map((dim, index) => ({
      id: `${config.id}-dim-${index + 1}`,
      label: dim.label,
      icon: getIconForDimension(dim.label),
      content: dim.content,
    }));
    
    rules.push({
      id: config.id,
      label: config.label,
      icon: config.icon,
      subRules,
    });
  }
  
  // 生成 TypeScript 文件
  const tsContent = `/**
 * 规则数据（自动生成）
 * 
 * 由 scripts/parse-rules.ts 脚本从 public/*.md 文件解析生成
 * 请勿手动编辑此文件，修改规则请编辑 public 目录下的 md 文件后重新运行脚本
 * 
 * 生成时间: ${new Date().toISOString()}
 */

// 子规则类型
export interface SubRule {
  id: string;
  label: string;
  icon: string;
  content: string;
}

// 主规则类型
export interface MainRule {
  id: string;
  label: string;
  icon: string;
  subRules: SubRule[];
  content?: string;
}

// 规则数据
export const RULES_DATA: MainRule[] = ${JSON.stringify(rules, null, 2)};

// 获取初始规则
export const getInitialRules = (): MainRule[] => {
  // 返回深拷贝以避免状态污染
  return JSON.parse(JSON.stringify(RULES_DATA));
};
`;

  // 确保目录存在
  const outputDir = path.dirname(outputPath);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  // 写入文件
  fs.writeFileSync(outputPath, tsContent, 'utf-8');
  
  console.log('');
  console.log('📁 输出文件:', outputPath);
  console.log('');
  console.log('=== 规则摘要 ===');
  for (const rule of rules) {
    console.log(`${rule.icon} ${rule.label}: ${rule.subRules.length} 个维度`);
    for (const sub of rule.subRules) {
      console.log(`   ${sub.icon} ${sub.label}`);
    }
  }
  console.log('');
  console.log('✅ 规则数据生成完成！');
}

main().catch(console.error);

