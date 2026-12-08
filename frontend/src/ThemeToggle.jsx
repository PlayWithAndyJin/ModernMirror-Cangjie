// 明暗主题切换按钮。

import React from 'react'
import { Button, Dropdown } from 'antd'
import { DesktopOutlined, MoonOutlined, SunOutlined } from '@ant-design/icons'
import { useThemeMode } from './theme'

const OPTIONS = [
  { key: 'light', label: '浅色', icon: <SunOutlined /> },
  { key: 'dark', label: '深色', icon: <MoonOutlined /> },
  { key: 'system', label: '跟随系统', icon: <DesktopOutlined /> }
]

export default function ThemeToggle({ showLabel = true }) {
  const { mode, resolved, setMode } = useThemeMode()
  const current = OPTIONS.find((item) => item.key === mode) || OPTIONS[2]
  const icon = resolved === 'dark' ? <MoonOutlined /> : <SunOutlined />
  const hint = mode === 'system'
    ? `跟随系统 (当前${resolved === 'dark' ? '深色' : '浅色'})`
    : '切换主题'

  return (
    <Dropdown
      trigger={['click']}
      placement="bottomRight"
      menu={{
        items: OPTIONS,
        selectable: true,
        selectedKeys: [mode],
        onClick: ({ key }) => setMode(key)
      }}
    >
      <Button type="text" icon={icon} title={hint} aria-label={hint}>
        {showLabel ? current.label : null}
      </Button>
    </Dropdown>
  )
}
