// 作品集数据（双语）。5 大板块 → 点击展开作品详情。
// 纯数据驱动：增删板块 / 作品只改本文件，Works.jsx 仅负责渲染。
//
// 板块字段：
//   id        唯一标识（用于 framer layoutId 共享元素动画）
//   no        编号 '01'…'05'
//   title     板块标题
//   tagline   索引行右侧一句话
//   items[]   扁平作品列表：{ name, meta?, tags?, link? }
//             点击 item 弹出全屏详情，可补充可选媒体/文案字段：
//             { image?, video?, year?, desc? }（缺省时媒体用占位、简介回退 meta/标签）
//   groups[]  分组作品（与 items 二选一）：{ heading, items: string[] }
//   awards[]  奖项 chip（可选）
//   footer    底部技术/备注一行（可选）

export interface WorkListItem {
  name: string
  meta?: string
  tags?: string[]
  link?: string
  slug?: string
}

export interface WorkGroup {
  heading: string
  items: string[]
}

export interface WorkSection {
  id: string
  no: string
  title: string
  tagline: string
  items?: WorkListItem[]
  groups?: WorkGroup[]
  awards?: string[]
  footer?: string
}

export interface WorksLang {
  title: string
  closeLabel: string
  openLabel: string
  hint: string
  awardsLabel: string
  visitLabel: string
  detailPlaceholder: string
  phImageLabel: string
  phButtonLabel: string
  countLabel: (n: number) => string
  sections: WorkSection[]
}

const SECTIONS: WorkSection[] = [
      {
        id: 'automation',
        no: '01',
        title: 'AI Automation',
        tagline: 'Built with Claude Code',
        items: [
          { name: 'BLG TeamHub', meta: 'Staff web app · 32 daily users', tags: ['Live demo'], slug: 'blg-teamhub', link: 'https://claude.ai/artifact/11KqaY4GNppHWvVB9vyQ9Y' },
          { name: 'Personal Trainer Admin Assistant', meta: 'Weekly admin from 1–2 h to 10 min', tags: ['Free download'], slug: 'pt-admin-assistant', link: 'https://samuelstraeuli.com/wp-content/uploads/2026/09/personal-trainer-admin-assistant.zip' },
          { name: 'AI Programming Assistant', meta: 'Claude Skill · 4-week strength cycles', tags: ['Free download'], slug: 'training-plan', link: 'https://samuelstraeuli.com/wp-content/uploads/2026/09/training-plan-generator.zip' },
          { name: 'AI Second Brain', meta: 'Obsidian + Claude Code knowledge graph', slug: 'second-brain' },
          { name: 'ClassPass → SportsNow sync', meta: 'AI skill · runs weekly', slug: 'classpass-sync' },
        ],
        footer: 'Claude Skills · Process automation · AI workflow design · Python · APIs',
      },
      {
        id: 'research',
        no: '02',
        title: 'Finance & Research',
        tagline: 'ZHAW · SKEMA',
        items: [
          { name: 'AI Investment Committee', meta: 'Master thesis · multi-agent LLMs debate & vote on investments', slug: 'ai-investment-committee' },
          { name: 'Fintech & Sustainable Finance', meta: 'SKEMA Paris exchange · FT #2 Masters in Finance', slug: 'skema-fintech' },
        ],
        footer: 'Python (pandas, NumPy, scikit-learn) · Power BI · Bloomberg · Refinitiv',
      },
      {
        id: 'marketing',
        no: '03',
        title: 'Marketing & Web',
        tagline: 'MC Zürich AG',
        items: [
          { name: 'Google Ads strategy', meta: 'CTR from 5% to over 10%', slug: 'google-ads' },
          { name: 'SEO & corporate website', meta: 'Organic growth · Joomla', slug: 'seo-website' },
        ],
      },
      {
        id: 'performance',
        no: '04',
        title: 'Coaching & Competing',
        tagline: 'Linear Progression · CrossFit',
        items: [
          { name: 'Linear Progression Personal Training', meta: 'Founded 2019 · up to 15 active clients', slug: 'linear-progression' },
          { name: 'CrossFit — elite team division', meta: 'Swiss Throwdown 2023 · 1st place', slug: 'crossfit' },
        ],
        awards: ['Swiss Throwdown 1st', 'French Throwdown 3rd', 'French Throwdown 4th'],
      },
    ]

export const WORKS: Record<'zh' | 'en', WorksLang> = {
  en: {
    title: 'Works',
    closeLabel: 'Back',
    openLabel: 'Explore',
    hint: 'Keep scrolling',
    awardsLabel: 'Results',
    visitLabel: 'Open ↗',
    detailPlaceholder: 'More details coming soon.',
    phImageLabel: 'Image / Video',
    phButtonLabel: 'Link',
    countLabel: (n) => `${n} works`,
    sections: SECTIONS,
  },
  zh: {
    title: 'Works',
    closeLabel: 'Back',
    openLabel: 'Explore',
    hint: 'Keep scrolling',
    awardsLabel: 'Results',
    visitLabel: 'Open ↗',
    detailPlaceholder: 'More details coming soon.',
    phImageLabel: 'Image / Video',
    phButtonLabel: 'Link',
    countLabel: (n) => `${n} works`,
    sections: SECTIONS,
  },
}

// 板块配图（横向画廊每张卡片左侧的整高封面）。放到 public/works/covers/ 下。
// 缺图时左栏用大编号渐变占位，放入图片后自动点亮。
export const SECTION_COVERS: Record<string, string> = {
  automation: `${import.meta.env.BASE_URL}works/covers/automation.jpg`,
  research: `${import.meta.env.BASE_URL}works/covers/research.jpg`,
  marketing: `${import.meta.env.BASE_URL}works/covers/marketing.jpg`,
  performance: `${import.meta.env.BASE_URL}works/covers/performance.jpg`,
}

// 统计一个板块的作品数（items 或 groups 求和），用于索引行 hover 显示
export function sectionCount(section: WorkSection): number {
  if (section.items) return section.items.length
  if (section.groups) return section.groups.reduce((n, g) => n + g.items.length, 0)
  return 0
}
