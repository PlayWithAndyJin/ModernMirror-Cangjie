// 页面标题和操作区组件。

import React from 'react'

export default function PageHeader({ title, extra }) {
  return (
    <div
      style={{
        marginBottom: 16,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        flexWrap: 'wrap'
      }}
    >
      <h2 style={{ margin: 0 }}>{title}</h2>
      {extra ? <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>{extra}</div> : null}
    </div>
  )
}
