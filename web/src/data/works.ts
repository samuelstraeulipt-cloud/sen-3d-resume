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
  // Project sections (one per thing built with Claude): a big white-on-transparent diagram,
  // a short lead, buttons, and the slug of the detail page opened by "Details".
  diagram?: string
  lead?: string
  actions?: { label: string; href: string }[]
  slug?: string
  // The closing contact card ("Reach out"): replaces the diagram with big contact links
  contact?: { label: string; value: string; href: string }[]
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
        id: 'teamhub',
        no: '01',
        title: 'BLG TeamHub',
        tagline: 'Web app · built with Claude Code for BLG Sports Club',
        lead: 'The staff app my team of 32 uses every day: a coach ticks a session they can\'t make, it goes out for cover, an admin confirms – no message threads, no spreadsheets.',
        diagram: `${import.meta.env.BASE_URL}diagrams/teamhub.png`,
        actions: [{ label: 'Open the live demo ↗', href: 'https://claude.ai/artifact/11KqaY4GNppHWvVB9vyQ9Y' }],
        slug: 'blg-teamhub',
      },
      {
        id: 'admin-assistant',
        no: '02',
        title: 'Personal Trainer Admin Assistant',
        tagline: 'Claude Skills · Google Calendar · Gmail',
        lead: 'Runs the back office of my coaching business: it checks last week against my calendar, plans next week and bills at the right moment. Weekly admin went from 1–2 hours to 10 minutes.',
        diagram: `${import.meta.env.BASE_URL}diagrams/admin.png`,
        actions: [{ label: 'Download the setup (.zip)', href: 'https://samuelstraeuli.com/wp-content/uploads/2026/09/personal-trainer-admin-assistant.zip' }],
        slug: 'pt-admin-assistant',
      },
      {
        id: 'training-plan',
        no: '03',
        title: 'AI Programming Assistant',
        tagline: 'Claude Skill · 10+ years of coaching knowledge',
        lead: 'Asks four questions, then writes a complete 4-week strength cycle with progression, log fields and a print-ready PDF. Saves me about two hours a week.',
        diagram: `${import.meta.env.BASE_URL}diagrams/training.png`,
        actions: [{ label: 'Download the skill (.zip)', href: 'https://samuelstraeuli.com/wp-content/uploads/2026/09/training-plan-generator.zip' }],
        slug: 'training-plan',
      },
      {
        id: 'second-brain',
        no: '04',
        title: 'AI Second Brain',
        tagline: 'Obsidian + Claude Code · personal knowledge system',
        lead: 'My agent answers from sources I trust – papers, books, lectures, my own notes – linked into one knowledge graph, instead of the open internet.',
        diagram: `${import.meta.env.BASE_URL}diagrams/brain.png`,
        actions: [{ label: 'Watch the method ↗', href: 'https://www.youtube.com/watch?v=5EnC6RQDF3A' }],
        slug: 'second-brain',
      },
      {
        id: 'classpass-sync',
        no: '05',
        title: 'ClassPass → SportsNow sync',
        tagline: 'AI skill · runs every week for BLG Sports Club',
        lead: 'ClassPass guests book on ClassPass, but the studio runs on SportsNow. The skill books every missing guest into the right class under their real name – and never creates a duplicate.',
        diagram: `${import.meta.env.BASE_URL}diagrams/classpass.png`,
        slug: 'classpass-sync',
      },
      {
        id: 'reach-out',
        no: '06',
        title: 'Reach out to move the needle together!',
        tagline: 'Open to internships and graduate roles in Zürich & Zug',
        contact: [
          { label: 'Email', value: 'samuel.straeuli@gmail.com', href: 'mailto:samuel.straeuli@gmail.com' },
          { label: 'LinkedIn', value: 'Samuel Sträuli', href: 'https://www.linkedin.com/in/samuel-str%C3%A4uli-5351881aa/' },
        ],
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
export const SECTION_COVERS: Record<string, string> = {}

// 统计一个板块的作品数（items 或 groups 求和），用于索引行 hover 显示
export function sectionCount(section: WorkSection): number {
  if (section.items) return section.items.length
  if (section.groups) return section.groups.reduce((n, g) => n + g.items.length, 0)
  return 0
}
