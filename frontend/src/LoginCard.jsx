// 登录表单和团队 Logo 展示。

import React, { useEffect, useState } from 'react'
import { Button, Card, Col, Input, Row, Typography, message, theme } from 'antd'
import ThemeToggle from './ThemeToggle'
import { login } from './api'

export default function LoginCard({ onLogin, onMfa, busy, setBusy }) {
  const { token } = theme.useToken()
  const [logo, setLogo] = useState('')

  useEffect(() => {
    fetch('/branding')
      .then((r) => r.json())
      .then((d) => setLogo(d.logo || ''))
      .catch(() => {})
  }, [])

  const tryLogin = async (username, password) => {
    if (!username || !password) return
    setBusy(true)
    try {
      const out = await login(username, password)
      if (out.mfa_required) {
        onMfa(out.nonce)
      } else {
        onLogin(out.token, out.user)
        message.success('登录成功')
      }
    } catch (err) {
      message.error(err.message)
    } finally {
      setBusy(false)
    }
  }

  const onEnter = (e) => {
    if (e.key === 'Enter') {
      const u = document.getElementById('fnm-user').value.trim()
      const p = document.getElementById('fnm-pass').value
      tryLogin(u, p)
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
          {logo ? (
            <div style={{ textAlign: 'center', marginBottom: 4 }}>
              <img
                src={logo}
                alt="团队 Logo"
                style={{ display: 'block', width: 240, height: 120, objectFit: 'contain', margin: '0 auto' }}
              />
            </div>
          ) : null}
          <Typography.Title level={3} style={{ textAlign: 'center', marginBottom: 4 }}>
            Modern&nbsp;&nbsp;Mirror
          </Typography.Title>
          <Typography.Text type="secondary" style={{ display: 'block', textAlign: 'center', marginBottom: 16 }}>
            本地镜像源缓存系统
          </Typography.Text>
          <Input id="fnm-user" placeholder="用户名" size="large" onKeyDown={onEnter} autoFocus style={{ marginBottom: 12 }} />
          <Input.Password id="fnm-pass" placeholder="密码" size="large" onKeyDown={onEnter} style={{ marginBottom: 16 }} />
          <Button
            type="primary"
            size="large"
            block
            loading={busy}
            onClick={() => {
              const u = document.getElementById('fnm-user').value.trim()
              const p = document.getElementById('fnm-pass').value
              tryLogin(u, p)
            }}
            style={{ height: 42, fontSize: 15 }}
          >
            {busy ? '登录中...' : '登 录'}
          </Button>
        </Card>
      </Col>
    </Row>
  )
}
