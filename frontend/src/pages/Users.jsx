// 用户管理页面。

import React, { useEffect, useState } from 'react'
import {
  Button, Card, Form, Input, List, Modal, Popconfirm, Select, Space, Switch,
  Table, Tag, Typography, Upload, message
} from 'antd'
import { InboxOutlined, PlusOutlined } from '@ant-design/icons'
import { api } from '../api'
import PageHeader from '../PageHeader'

export default function Users() {
  const [users, setUsers] = useState([])
  const [modal, setModal] = useState(null)
  const [importOpen, setImportOpen] = useState(false)
  const [importResult, setImportResult] = useState(null)

  const load = async () => setUsers(await api('/admin/users'))
  useEffect(() => { load() }, [])

  const save = async (values) => {
    const body = { ...values }
    delete body.confirm
    try {
      if (modal?.user) {
        await api(`/admin/users/${modal.user.username}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: body.password })
        })
        message.success('密码已重置')
      } else {
        await api('/admin/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        })
        message.success('已创建')
      }
      setModal(null)
      load()
    } catch (err) {
      message.error(err.message)
    }
  }

  const patch = async (username, body) => {
    try {
      await api(`/admin/users/${username}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
      message.success('已更新')
      load()
    } catch (err) {
      message.error(err.message)
    }
  }

  const remove = async (username) => {
    try {
      await api(`/admin/users/${username}`, { method: 'DELETE' })
      message.success('已删除')
      load()
    } catch (err) {
      message.error(err.message)
    }
  }

  const resetMfa = async (username) => {
    try {
      const r = await api(`/admin/users/${username}/reset-mfa`, { method: 'POST' })
      if (r && r.ok === false) {
        message.warning(`${username} 不存在或已被删除`)
      } else {
        message.success(`${username} 的 MFA 已关闭, 该用户现在可以直接用账号密码登录`)
      }
      load()
    } catch (err) {
      message.error(err.message)
    }
  }

  const runImport = async ({ file, onSuccess, onError }) => {
    const fd = new FormData()
    fd.append('file', file)
    try {
      const res = await fetch('/admin/users/import', {
        method: 'POST',
        headers: { 'Session-Token': sessionStorage.getItem('modernmirror_session') || '' },
        body: fd
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(body.detail || '导入失败')
      setImportResult(body)
      const created = body.created?.length || 0
      const fail = body.errors?.length || 0
      if (fail > 0) message.warning(`新建 ${created} 名用户，${fail} 条记录导入失败`)
      else message.success(`新建 ${created} 名用户`)
      onSuccess(res, file)
      load()
    } catch (err) {
      message.error('导入失败: ' + err.message)
      onError(err, file)
    }
  }

  const tokenQuery = `?token=${encodeURIComponent(sessionStorage.getItem('modernmirror_session') || '')}`

  const columns = [
    { title: '用户名', dataIndex: 'username', render: (v) => <b>{v}</b> },
    {
      title: '角色', dataIndex: 'role',
      render: (v) => <Tag color={v === 'admin' ? 'red' : 'blue'}>{v}</Tag>
    },
    {
      title: 'MFA', dataIndex: 'mfa',
      render: (v, r) => v ? <Tag color="green">已开启</Tag> : <Tag>未开启</Tag>
    },
    {
      title: '所属组', dataIndex: 'groups',
      render: (v) => (v || []).map((g) => <Tag key={g} style={{ marginBottom: 2 }}>{g}</Tag>)
    },
    {
      title: '启用', dataIndex: 'enabled',
      render: (v, r) => (
        <Switch
          disabled={r.username === 'admin'}
          checked={!!v}
          onChange={(c) => patch(r.username, { enabled: c })}
        />
      )
    },
    { title: '创建时间', dataIndex: 'created_at' },
    {
      title: '操作', render: (_, r) => (
        <>
          <Button
            size="small"
            onClick={() => {
              setModal({ user: r })
            }}
          >
            重置密码
          </Button>
          <Popconfirm
            title={`重置 ${r.username} 的 MFA?`}
            description="重置后该用户的 MFA 立即失效, 可以只用账号密码登录; 需要时可自行重新绑定。"
            okText="确认重置"
            okButtonProps={{ danger: true }}
            disabled={!r.mfa}
            onConfirm={() => resetMfa(r.username)}
          >
            <Button
              size="small"
              style={{ marginLeft: 8 }}
              disabled={!r.mfa}
              title={r.mfa ? '' : '该用户未开启 MFA'}
            >
              重置MFA
            </Button>
          </Popconfirm>
          <Popconfirm
            title={`删除用户 ${r.username}?`}
            disabled={r.username === 'admin'}
            onConfirm={() => remove(r.username)}
          >
            <Button size="small" danger style={{ marginLeft: 8 }} disabled={r.username === 'admin'}>
              删除
            </Button>
          </Popconfirm>
        </>
      )
    }
  ]

  let form = null

  return (
    <>
      <PageHeader
        title="用户管理"
        extra={(
          <Space>
            <Button onClick={() => { setImportResult(null); setImportOpen(true) }}>
              批量导入
            </Button>
            <Button
              type="primary" icon={<PlusOutlined />}
              onClick={() => setModal({})}
            >
              添加用户
            </Button>
          </Space>
        )}
      />
      <Table rowKey="id" dataSource={users} columns={columns} />
      <Modal
        open={!!modal}
        title={
          modal?.user
            ? `重置 ${modal.user.username} 的密码`
            : '添加用户'
        }
        onCancel={() => setModal(null)}
        footer={null}
      >
        <Form
          key={modal?.user ? 'reset' : 'add'}
          ref={(f) => (form = f)}
          initialValues={modal?.user ? { role: modal.user.role } : { role: 'user' }}
          layout="vertical"
          onFinish={save}
        >
          {!modal?.user && (
            <Form.Item
              name="username"
              label="用户名"
              rules={[{ required: true, pattern: /^[a-zA-Z0-9_-]+$/, message: '仅限字母数字_-且非空' }]}
            >
              <Input placeholder="如 bob" />
            </Form.Item>
          )}
          <Form.Item
            name="password"
            label={modal?.user ? '新密码' : '初始密码'}
            rules={[{ required: true, min: 12, message: '至少 12 位' }]}
          >
            <Input.Password placeholder="至少 12 位, 建议混合大小写、数字和符号" />
          </Form.Item>
          {modal?.user && (
            <Form.Item
              name="confirm"
              label="确认新密码"
              dependencies={['password']}
              rules={[
                { required: true, message: '请再次输入新密码' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve()
                    }
                    return Promise.reject(new Error('两次输入的密码不一致'))
                  }
                })
              ]}
            >
              <Input.Password placeholder="再次输入新密码" />
            </Form.Item>
          )}
          {!modal?.user && (
            <Form.Item name="role" label="角色" rules={[{ required: true }]}>
              <Select
                options={[
                  { value: 'user', label: '普通用户 (仅使用被授权的源)' },
                  { value: 'admin', label: '管理员 (全部管理权限)' }
                ]}
              />
            </Form.Item>
          )}
          <Button type="primary" htmlType="submit" block>
            {modal?.user ? '重置密码' : '创建用户'}
          </Button>
        </Form>
      </Modal>

      <Modal
        open={importOpen}
        title="批量导入用户"
        onCancel={() => { setImportOpen(false); setImportResult(null) }}
        footer={<Button onClick={() => { setImportOpen(false); setImportResult(null) }}>关闭</Button>}
        width={720}
      >
        <Typography.Paragraph style={{ marginBottom: 8 }}>
          批量导入说明请参考使用文档。
        </Typography.Paragraph>
        <Space wrap style={{ marginBottom: 12 }}>
          {['csv', 'json', 'toml', 'txt'].map((ext) => (
            <a key={ext} href={`/templates/members.${ext}${tokenQuery}`} target="_blank" rel="noreferrer">
              <Button size="small">下载 {ext.toUpperCase()} 模板</Button>
            </a>
          ))}
        </Space>
        <Upload.Dragger customRequest={runImport} multiple={false} showUploadList={false}>
          <p style={{ fontSize: 34, margin: 0 }}><InboxOutlined /></p>
          <p>点击或拖拽用户文件到此处导入</p>
        </Upload.Dragger>

        {importResult && (
          <div style={{ marginTop: 16 }}>
            <Typography.Paragraph>
              总计 {importResult.total} 条 · 新建 {importResult.created?.length || 0} 名 ·
              失败 {importResult.errors?.length || 0} 条
            </Typography.Paragraph>
            {importResult.created?.length > 0 && (
              <Table
                size="small" rowKey="username" pagination={false}
                style={{ marginBottom: 12 }}
                dataSource={importResult.created}
                columns={[
                  { title: '用户名', dataIndex: 'username' },
                  { title: '角色', dataIndex: 'role' },
                  {
                    title: '初始密码',
                    dataIndex: 'password',
                    render: (v, r) => (
                      <Typography.Text code copyable>{v}{r.generated ? ' (随机生成)' : ''}</Typography.Text>
                    )
                  },
                  {
                    title: '属组', dataIndex: 'groups',
                    render: (v) => (v || []).map((g) => <Tag key={g}>{g}</Tag>)
                  }
                ]}
              />
            )}
            {(importResult.groups_created || []).length > 0 && (
              <Typography.Paragraph>
                自动创建组: {importResult.groups_created.map((g) => <Tag key={g}>{g}</Tag>)}
              </Typography.Paragraph>
            )}
            {importResult.errors?.length > 0 && (
              <Table
                size="small" pagination={false}
                rowKey={(r, i) => String(i)}
                dataSource={importResult.errors}
                columns={[
                  { title: '用户名', dataIndex: 'username' },
                  { title: '失败原因', dataIndex: 'reason' }
                ]}
              />
            )}
          </div>
        )}
      </Modal>
    </>
  )
}
