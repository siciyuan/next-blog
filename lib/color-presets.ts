import type { ColorSchemePreset } from './config'

/** CSS 变量映射（键即自定义属性名，含 -- 前缀） */
export interface PaletteVars {
  [cssVar: string]: string
}

export interface PresetMeta {
  id: ColorSchemePreset
  /** 选择器中展示的中文名 */
  name: string
  /** 选择器中展示的英文名 */
  nameEn: string
  /** 取色器圆点用的代表色（一般为 accent） */
  swatch: string
}

// ============================================================
// 基础盘 = next（经典 NexT 橙），与 globals.css 的 :root / .dark 默认值保持一致
// 其它模板只需声明「与基础盘不同」的变量，未声明的回退到基础盘。
// ============================================================
const base: { light: PaletteVars; dark: PaletteVars } = {
  light: {
    '--bg-color': '#f5f7f9',
    '--text-color': '#555',
    '--heading-color': '#333',
    '--secondary-bg': '#ffffff',
    '--border-color': '#e4e7ed',
    '--border-light': '#ebeef5',
    '--primary-color': '#222',
    '--accent-color': '#fc6423',
    '--primary-hover': '#000',
    '--muted-color': '#999',
    '--link-color': '#222',
    '--link-hover': '#fc6423',
    '--code-bg': '#f7f7f7',
    '--code-color': '#c7254e',
    '--blockquote-border': '#fc6423',
    '--blockquote-bg': '#fdf7f4',
    '--toc-bg': '#fafbfc',
  },
  dark: {
    '--bg-color': '#0f1419',
    '--text-color': '#abb2bf',
    '--heading-color': '#e6e6e6',
    '--secondary-bg': '#1c2128',
    '--border-color': '#2d333b',
    '--border-light': '#252a31',
    '--primary-color': '#e6e6e6',
    '--accent-color': '#fc6423',
    '--primary-hover': '#ffffff',
    '--muted-color': '#6a737d',
    '--link-color': '#e6e6e6',
    '--link-hover': '#fc6423',
    '--code-bg': '#14181c',
    '--code-color': '#e06c75',
    '--blockquote-border': '#fc6423',
    '--blockquote-bg': '#221a14',
    '--toc-bg': '#14181c',
  },
}

const variants: Record<ColorSchemePreset, { light?: PaletteVars; dark?: PaletteVars }> = {
  // 基础盘本身
  next: {},

  // 薄荷绿：清新冷调
  mint: {
    light: {
      '--bg-color': '#f3f7f4',
      '--accent-color': '#10b981',
      '--primary-color': '#1f3b2d',
      '--primary-hover': '#0f2a1e',
      '--link-color': '#1f3b2d',
      '--link-hover': '#10b981',
      '--blockquote-border': '#10b981',
      '--blockquote-bg': '#ecfdf5',
      '--code-bg': '#f0fdf4',
      '--toc-bg': '#f3faf6',
    },
    dark: {
      '--accent-color': '#34d399',
      '--secondary-bg': '#152019',
      '--border-color': '#24352c',
      '--border-light': '#1f2e25',
      '--link-hover': '#34d399',
      '--blockquote-border': '#34d399',
      '--blockquote-bg': '#102318',
      '--code-bg': '#0f1f17',
      '--toc-bg': '#0f1f17',
    },
  },

  // 海洋蓝：沉稳科技感
  ocean: {
    light: {
      '--bg-color': '#f4f7fb',
      '--accent-color': '#2563eb',
      '--primary-color': '#1e293b',
      '--primary-hover': '#0f172a',
      '--link-color': '#1e293b',
      '--link-hover': '#2563eb',
      '--blockquote-border': '#2563eb',
      '--blockquote-bg': '#eff6ff',
      '--code-bg': '#f0f6ff',
      '--toc-bg': '#f4f8fc',
    },
    dark: {
      '--accent-color': '#3b82f6',
      '--secondary-bg': '#152033',
      '--border-color': '#243449',
      '--border-light': '#1c2a3d',
      '--link-hover': '#3b82f6',
      '--blockquote-border': '#3b82f6',
      '--blockquote-bg': '#122036',
      '--code-bg': '#0e1a2c',
      '--toc-bg': '#0e1a2c',
    },
  },

  // 紫罗兰：优雅神秘
  purple: {
    light: {
      '--bg-color': '#f7f5fb',
      '--accent-color': '#7c3aed',
      '--primary-color': '#2e1065',
      '--primary-hover': '#1e0a47',
      '--link-color': '#2e1065',
      '--link-hover': '#7c3aed',
      '--blockquote-border': '#7c3aed',
      '--blockquote-bg': '#f5f3ff',
      '--code-bg': '#faf5ff',
      '--toc-bg': '#f7f4fc',
    },
    dark: {
      '--accent-color': '#a78bfa',
      '--secondary-bg': '#1b1630',
      '--border-color': '#302a4a',
      '--border-light': '#262140',
      '--link-hover': '#a78bfa',
      '--blockquote-border': '#a78bfa',
      '--blockquote-bg': '#211a38',
      '--code-bg': '#161029',
      '--toc-bg': '#161029',
    },
  },

  // 玫瑰粉：温柔活泼
  rose: {
    light: {
      '--bg-color': '#fbf5f6',
      '--accent-color': '#e11d48',
      '--primary-color': '#881337',
      '--primary-hover': '#6b0f2c',
      '--link-color': '#881337',
      '--link-hover': '#e11d48',
      '--blockquote-border': '#e11d48',
      '--blockquote-bg': '#fff1f2',
      '--code-bg': '#fef1f3',
      '--toc-bg': '#fbf4f6',
    },
    dark: {
      '--accent-color': '#fb7185',
      '--secondary-bg': '#2a1620',
      '--border-color': '#3f2230',
      '--border-light': '#331b27',
      '--link-hover': '#fb7185',
      '--blockquote-border': '#fb7185',
      '--blockquote-bg': '#2f1822',
      '--code-bg': '#200f17',
      '--toc-bg': '#200f17',
    },
  },

  // 森林绿：深沉自然
  forest: {
    light: {
      '--bg-color': '#f2f5f1',
      '--accent-color': '#15803d',
      '--primary-color': '#14532d',
      '--primary-hover': '#0b3a20',
      '--link-color': '#14532d',
      '--link-hover': '#15803d',
      '--blockquote-border': '#15803d',
      '--blockquote-bg': '#f0fdf4',
      '--code-bg': '#f0fdf4',
      '--toc-bg': '#f2f7f2',
    },
    dark: {
      '--accent-color': '#4ade80',
      '--secondary-bg': '#13201a',
      '--border-color': '#22382c',
      '--border-light': '#1a2b21',
      '--link-hover': '#4ade80',
      '--blockquote-border': '#4ade80',
      '--blockquote-bg': '#102318',
      '--code-bg': '#0e1f16',
      '--toc-bg': '#0e1f16',
    },
  },

  // 沙琥珀：温暖复古
  sand: {
    light: {
      '--bg-color': '#faf6f0',
      '--accent-color': '#d97706',
      '--primary-color': '#78350f',
      '--primary-hover': '#5c280a',
      '--link-color': '#78350f',
      '--link-hover': '#d97706',
      '--blockquote-border': '#d97706',
      '--blockquote-bg': '#fffbeb',
      '--code-bg': '#fffbeb',
      '--toc-bg': '#faf7f0',
    },
    dark: {
      '--accent-color': '#fbbf24',
      '--secondary-bg': '#241d12',
      '--border-color': '#3a2f1c',
      '--border-light': '#2e2516',
      '--link-hover': '#fbbf24',
      '--blockquote-border': '#fbbf24',
      '--blockquote-bg': '#2a2113',
      '--code-bg': '#1c160c',
      '--toc-bg': '#1c160c',
    },
  },

  // 午夜靛蓝：深色科技，亮色亦偏冷
  midnight: {
    light: {
      '--bg-color': '#eef1f6',
      '--accent-color': '#4f46e5',
      '--primary-color': '#1e1b4b',
      '--primary-hover': '#141235',
      '--link-color': '#1e1b4b',
      '--link-hover': '#4f46e5',
      '--blockquote-border': '#4f46e5',
      '--blockquote-bg': '#eef2ff',
      '--code-bg': '#eef2ff',
      '--toc-bg': '#eef1f8',
    },
    dark: {
      '--bg-color': '#0b1020',
      '--text-color': '#aab4d4',
      '--heading-color': '#e2e8f5',
      '--secondary-bg': '#131a2e',
      '--border-color': '#243049',
      '--border-light': '#1a2438',
      '--accent-color': '#22d3ee',
      '--primary-color': '#e2e8f5',
      '--link-color': '#e2e8f5',
      '--link-hover': '#22d3ee',
      '--blockquote-border': '#22d3ee',
      '--blockquote-bg': '#101a2e',
      '--code-bg': '#0c1424',
      '--toc-bg': '#0c1424',
    },
  },
}

/** 取某个模板的完整亮 / 暗变量集（基础盘 + 该模板差异） */
export function getPalette(id: ColorSchemePreset): { light: PaletteVars; dark: PaletteVars } {
  const v = variants[id] ?? variants.next
  return {
    light: { ...base.light, ...(v.light || {}) },
    dark: { ...base.dark, ...(v.dark || {}) },
  }
}

/** 顶栏「配色方案」选择器展示用的有序列表 */
export const PRESET_LIST: PresetMeta[] = [
  { id: 'next', name: '经典橙', nameEn: 'Classic Orange', swatch: '#fc6423' },
  { id: 'mint', name: '薄荷绿', nameEn: 'Mint', swatch: '#10b981' },
  { id: 'ocean', name: '海洋蓝', nameEn: 'Ocean', swatch: '#2563eb' },
  { id: 'purple', name: '紫罗兰', nameEn: 'Violet', swatch: '#7c3aed' },
  { id: 'rose', name: '玫瑰粉', nameEn: 'Rose', swatch: '#e11d48' },
  { id: 'forest', name: '森林绿', nameEn: 'Forest', swatch: '#15803d' },
  { id: 'sand', name: '沙琥珀', nameEn: 'Sand', swatch: '#d97706' },
  { id: 'midnight', name: '午夜靛', nameEn: 'Midnight', swatch: '#22d3ee' },
]
