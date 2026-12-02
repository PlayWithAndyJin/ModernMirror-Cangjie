import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { ConfigProvider, theme as antdTheme } from 'antd'
import zhCN from 'antd/locale/zh_CN'

const STORAGE_KEY = 'modernmirror_theme'

const ThemeContext = createContext({
  mode: 'system',
  resolved: 'light',
  setMode: () => {}
})

const readMode = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved
  } catch (err) {
    // localStorage 不可用时退回跟随系统
  }
  return 'system'
}

const systemPrefersDark = () => (
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-color-scheme: dark)').matches
)

export function ThemeProvider({ children }) {
  const [mode, setModeState] = useState(readMode)
  const [prefersDark, setPrefersDark] = useState(systemPrefersDark)

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (event) => setPrefersDark(event.matches)
    if (mq.addEventListener) mq.addEventListener('change', onChange)
    else mq.addListener(onChange)
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange)
      else mq.removeListener(onChange)
    }
  }, [])

  const resolved = mode === 'system' ? (prefersDark ? 'dark' : 'light') : mode

  const setMode = (next) => {
    if (next !== 'light' && next !== 'dark' && next !== 'system') return
    setModeState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch (err) {
      // 忽略隐私模式下无法写入的情况
    }
  }

  useEffect(() => {
    document.documentElement.dataset.theme = resolved
    document.documentElement.style.colorScheme = resolved
  }, [resolved])

  const themeConfig = useMemo(() => ({
    algorithm: resolved === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: '#1e6fff',
      // 深色下用略带蓝调的底色, 避免大面积纯黑
      ...(resolved === 'dark' ? { colorBgLayout: '#0b0f17' } : {})
    },
    components: resolved === 'dark' ? {
      Layout: {
        // 侧边栏与顶栏保持同一层级的深灰, 不使用默认的深蓝
        siderBg: '#141414'
      },
      Menu: {
        darkItemBg: '#141414',
        darkSubMenuItemBg: '#141414'
      }
    } : undefined
  }), [resolved])

  // 让 message、notification 等静态方法也跟随当前主题
  useEffect(() => {
    ConfigProvider.config({
      holderRender: (children) => (
        <ConfigProvider locale={zhCN} theme={themeConfig}>
          {children}
        </ConfigProvider>
      )
    })
  }, [themeConfig])

  const value = useMemo(() => ({ mode, resolved, setMode }), [mode, resolved])

  return (
    <ThemeContext.Provider value={value}>
      <ConfigProvider locale={zhCN} theme={themeConfig}>
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  )
}

export function useThemeMode() {
  return useContext(ThemeContext)
}
