// MFA 动态码验证组件。

import React from 'react'
import { Button, Card, Col, Input, Row, Typography, message, theme } from 'antd'
import ThemeToggle from './ThemeToggle'
import { verifyTotp } from './api'

export default function TotpCard({ nonce, onDone, busy, setBusy }) {
  const { token } = theme.useToken()

  const go = async () => {
    const code = document.getElementById('fnm-totp').value.trim()
    if (code.length !== 6) { message.error('请输入 6 位动态码'); return }
    setBusy(true)
    try {
      const out = await verifyTotp(nonce, code)
      onDone(out.token)
      message.success('验证通过')
    } catch (err) {
      message.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Row
      justify="center"
      align="middle"
      style={{ minHeight: '100vh', background: token.colorBgLayout, position: 'relative' }}
    >
      <div style={{ position: 'absolute', top: 16, right: 16 }}>
        <ThemeToggle showLabel={false} />
      </div>
      <Col xs={22} sm={14} md={10} lg={8}>
        <Card style={{ borderRadius: 12, boxShadow: token.boxShadowTertiary }}>
          <Typography.Title level={4} style={{ textAlign: 'center' }}>MFA 二次认证</Typography.Title>
          <Typography.Text type="secondary" style={{ display: 'block', textAlign: 'center', marginBottom: 16 }}>
            请输入认证器 App (Google、MS、iCloud 等)中的 6 位动态码
          </Typography.Text>
          <Input
            id="fnm-totp" size="large" maxLength={6} autoFocus
            inputMode="numeric" placeholder="123456"
            onKeyDown={(e) => e.key === 'Enter' && go()}
            style={{ textAlign: 'center', letterSpacing: 8, marginBottom: 16 }}
          />
          <Button
            type="primary"
            size="large"
            block
            loading={busy}
            onClick={go}
            style={{ height: 42, fontSize: 15 }}
          >
            {busy ? '验证中...' : '验 证'}
          </Button>
        </Card>
      </Col>
    </Row>
  )
}
