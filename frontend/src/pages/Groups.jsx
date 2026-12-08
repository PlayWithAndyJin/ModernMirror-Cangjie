// 用户组和仓库权限管理页面。

import React, { useEffect, useState } from 'react'
import {
  Button, Checkbox, Input, Modal, Popconfirm, Select, Space,
  Table, Tag, Typography, message, theme
} from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { api } from '../api'
import PageHeader from '../PageHeader'

export default function Groups() {
  const { token } = theme.useToken()
  const [groups, setGroups] = useState([])
  const [repos, setRepos] = useState([])
  const [permModal, setPermModal] = useState(null)

  const load = async () => {
    const [g, r] = await Promise.all([api('/admin/groups'), api('/admin/repos')])
    setGroups(g)
    setRepos(r)
  }
  useEffect(() => { load() }, [])

  const addGroup = async () => {
    const name = document.getElementById('fnm-group-name').value.trim()
    if (!name) return message.error('请输入组名')
    try {
      await api('/admin/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      })
      message.success('已创建')
      load()
    } catch (err) { message.error(err.message) }
  }

  const removeGroup = async (gid) => {
    await api(`/admin/groups/${gid}`, { method: 'DELETE' })
    message.success('已删除')
    load()
  }

  const MemberRow = ({ g }) => {
    const [members, setMembers] = useState(g.members || [])
    const [val, setVal] = useState('')
    const add = async () => {
      if (!val.trim()) return
      try {
        const out = await api(`/admin/groups/${g.id}/members`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: val.trim() })
        })
        setVal('')
        const fresh = await api('/admin/groups')
        const fg = fresh.find((x) => x.id === g.id)
        setMembers(fg?.members || [])
        if (!out.ok) message.info('该用户已在组中')
      } catch (err) { message.error(err.message) }
    }
    return (
      <div>
        {(members || []).length === 0 && <Typography.Text type="secondary">暂无成员</Typography.Text>}
        {(members || []).map((m) => (
          <Tag key={m} closable onClose={async () => {
            await api(`/admin/groups/${g.id}/members/${m}`, { method: 'DELETE' })
            setMembers(members.filter((x) => x !== m))
          }}>{m}</Tag>
        ))}
        <Space.Compact style={{ marginTop: 8, width: '100%' }}>
          <Input
            value={val} onChange={(e) => setVal(e.target.value)}
            placeholder="输入用户名, 回车添加"
            onPressEnter={add} size="small"
          />
          <Button size="small" onClick={add}>添加</Button>
        </Space.Compact>
      </div>
    )
  }

  const [permDraft, setPermDraft] = useState(null)

  const saveAll = async () => {
    const g = group
    try {
      await Promise.all(
        Object.entries(permDraft || {}).map(([repoName, fd]) =>
          api(`/admin/groups/${g.id}/repos/${repoName}`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(fd)
          })
        )
      )
      message.success('权限已保存')
      setPermModal(null)
      load()
    } catch (err) { message.error(err.message) }
  }

  const columns = [
    { title: '组名', dataIndex: 'name', width: 120, render: (v) => <b>{v}</b> },
    {
      title: '成员', dataIndex: 'members',
      render: (_, g) => <MemberRow g={g} />
    },
    {
      title: '可用软件源', dataIndex: 'repos',
      render: (_, g) => (
        <Button size="small" onClick={() => openPerm(g)}>设置</Button>
      )
    },
    {
      title: '操作', render: (_, g) => (
        <Popconfirm title={`删除组 ${g.name}? (成员关系与授权都会移除)`} onConfirm={() => removeGroup(g.id)}>
          <Button size="small" danger>删除</Button>
        </Popconfirm>
      )
    }
  ]

  let form = null
  const group = permModal ? groups.find((g) => g.id === permModal.id) : null
  const openPerm = (g) => {
    const draft = {}
    repos.forEach((r) => {
      const cur = (g.repos || []).find((x) => x.repo === r.name) || {}
      draft[r.name] = {
        can_download: !!cur.can_download,
        can_upload: !!cur.can_upload
      }
    })
    setPermDraft(draft)
    setPermModal(g)
  }
  const tog = (repoName, key, checked) =>
    setPermDraft({ ...permDraft, [repoName]: { ...permDraft[repoName], [key]: checked } })

  return (
    <>
      <PageHeader
        title="用户组权限"
        extra={(
          <Space.Compact>
            <Input id="fnm-group-name" placeholder="新组名称, 如 devteam" style={{ width: 220 }} />
            <Button type="primary" onClick={addGroup} icon={<PlusOutlined />}>创建组</Button>
          </Space.Compact>
        )}
      />
      <Table rowKey="id" dataSource={groups} columns={columns} />
      <Modal
        open={!!group}
        title={`组 ${group?.name || ''} 的软件源权限`}
        onCancel={() => setPermModal(null)}
        footer={null}
      >
        {group && (
          <div style={{ display: 'grid', gap: 12 }}>
            {repos.map((r) => {
              const draft = permDraft?.[r.name] || {}
              return (
                <div
                  key={r.name}
                  style={{
                    border: `1px solid ${token.colorBorderSecondary}`, borderRadius: 8, padding: 12,
                    display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap'
                  }}
                >
                  <div style={{ minWidth: 240 }}>
                    <b>{r.name}</b>
                    <Tag style={{ marginLeft: 8 }}>{r.type}</Tag>
                    <Typography.Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
                      {r.upstream}
                    </Typography.Text>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Checkbox
                      checked={!!draft.can_download}
                      onChange={(e) => tog(r.name, 'can_download', e.target.checked)}
                    />
                    可下载
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Checkbox
                      checked={!!draft.can_upload}
                      onChange={(e) => tog(r.name, 'can_upload', e.target.checked)}
                    />
                    可上传
                  </label>
                </div>
              )
            })}
          </div>
        )}
        <Button
          type="primary"
          block
          style={{ marginTop: 16 }}
          onClick={saveAll}
          disabled={!group}
        >
          保存全部
        </Button>
      </Modal>
    </>
  )
}
