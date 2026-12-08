// 使用文档和客户端配置示例页面。

import React from 'react'
import { Button, Card, Typography, theme } from 'antd'
import { DownloadOutlined } from '@ant-design/icons'
import { useThemeMode } from '../theme'
import PageHeader from '../PageHeader'

const { Text, Paragraph, Title } = Typography

const Block = ({ id, title, children }) => (
  <Card id={id} style={{ marginBottom: 16 }}>
    <Title level={5} style={{ marginTop: 0, marginBottom: 12 }}>{title}</Title>
    {children}
  </Card>
)

const Code = ({ children }) => {
  const { token } = theme.useToken()
  const { resolved } = useThemeMode()
  const dark = resolved === 'dark'
  return (
    <pre
      style={{
        background: dark ? '#080c14' : '#0f172a',
        color: '#d4e2ff',
        padding: 12,
        borderRadius: 8,
        border: `1px solid ${dark ? token.colorBorderSecondary : 'transparent'}`,
        fontSize: 12,
        lineHeight: 1.7,
        margin: '8px 0',
        whiteSpace: 'pre-wrap'
      }}
    >
      {children}
    </pre>
  )
}

const Li = ({ children }) => <li style={{ lineHeight: 2 }}>{children}</li>

export default function Docs() {
  const { token } = theme.useToken()

  const toc = [
    ['sec-overview', '简介与工作原理'],
    ['sec-quickstart', '接入流程'],
    ['sec-url', '通用代理地址'],
    ['sec-packages', '私有包托管'],
    ['sec-groups', '用户组与权限'],
    ['sec-token', 'API 密钥'],
    ['sec-mfa', 'MFA 二次认证'],
    ['sec-stats', '缓存统计与清理'],
    ['sec-api', '开放接口文档'],
    ['sec-cli', '命令行速查'],
    ['sec-faq', '常见问题']
  ]

  return (
    <>
      <PageHeader title="ModernMirror 使用文档" />
      <Card style={{ marginBottom: 16 }}>
        <ol style={{ margin: 0, paddingLeft: 20 }}>
          {toc.map(([id, label]) => (
            <Li key={id}>
              <a
                href={`#${id}`}
                onClick={(e) => {
                  e.preventDefault()
                  const el = document.getElementById(id)
                  el && el.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
              >
                {label}
              </a>
            </Li>
          ))}
        </ol>
        <div style={{ marginTop: 16, paddingTop: 12, borderTop: `1px solid ${token.colorBorderSecondary}` }}>
          <Paragraph style={{ marginBottom: 8 }}>
            为了提高工作效率，您可以直接下载技能包并配置给大模型助手帮助您完成需要的配置。
          </Paragraph>
          <a
            href={`/skill/modernmirror-config/SKILL.md?token=${encodeURIComponent(sessionStorage.getItem('modernmirror_session') || '')}`}
            target="_blank"
            rel="noreferrer"
          >
            <Button type="primary" icon={<DownloadOutlined />}>
              下载 AI 配置 Skill
            </Button>
          </a>
        </div>
      </Card>

      <Block id="sec-overview" title="一、简介与工作原理">
        <Paragraph>
          ModernMirror 是部署于本机的软件源代理与缓存管理系统。客户端将其默认索引地址指向本应用后,
          依赖下载将经由本机代理完成: 系统首先检索本地缓存, 若命中则直接从磁盘读取并返回;
          若未命中, 则向上游仓库发起下载, 产物写入本地缓存后再次返回。可显著降低重复安装的带宽开销并缩短下载时间。
        </Paragraph>
        <Paragraph>处理单个请求的基本流程如下:</Paragraph>
        <ol style={{ paddingLeft: 20 }}>
          <Li>客户端按配置的索引地址向本应用发起下载请求。</Li>
          <Li>系统校验登录态及其对相应仓库的下载权限。</Li>
          <Li>查询本地缓存, 命中时直接从磁盘读取文件返回。</Li>
          <Li>未命中时向上游仓库拉取产物, 完成完整性校验后写入缓存并返回。</Li>
          <Li>响应头 X-Cache-Status 可用于观测 hit、fresh、revalidated、stale 四种状态。</Li>
        </ol>
      </Block>

      <Block id="sec-quickstart" title="二、接入流程">
        <ol style={{ paddingLeft: 20 }}>
          <Li>普通用户使用自己的账号登录即可; 首次部署或需要调整仓库与授权时, 由管理员完成下列配置。</Li>
          <Li>在「系统设置 - API 密钥管理」中生成一个用于客户端访问的密钥(普通用户只能管理自己的密钥)。</Li>
          <Li>管理员在「用户组权限」页面创建用户组, 为其分配各仓库的下载与上传权限, 并将需要使用代理的用户加入该组。请注意: 管理员账号同样需要手动加入用户组并配置该组的仓库使用权限, 否则其代理请求同样会因未被授权而被拒绝。</Li>
          <Li>打开「镜像仓库」页面, 找到自己可用的仓库, 点击「配置」按钮复制对应客户端的接入命令; 允许匿名下载的仓库无需填写密钥。</Li>
          <Li>向仓库发起请求以验证链路, 并在缓存统计页面确认命中情况。</Li>
        </ol>
      </Block>

      <Block id="sec-url" title="三、通用代理地址">
        <Paragraph>
          所有仓库均遵循同一路径透传规则: 代理地址为 <Text code>{`${window.location.origin}/proxy/<仓库名>/`}</Text>,
          其后的子路径与查询串会原样转发到上游。例如 pypi 仓库的简单索引是
          <Text code>/proxy/pypi/simple/</Text>, npm 仓库的包元数据是 <Text code>/proxy/npm/lodash</Text>。
        </Paragraph>
        <Paragraph>
          鉴权支持四种方式, 任选其一: <b>Authorization: Basic</b>(用户名任意, 密码位置填密钥)、
          <b>Session-Token</b>、<b>X-Auth-Token</b>、<b>Authorization: Bearer</b>。
          早期文档里的 <Text code>?token=</Text> 仍可用于 curl 这类单次请求, 但多数包管理器会把 token 拼进子路径或丢掉查询串,
          因此客户端配置应优先使用 Basic 或各自的令牌配置项。
        </Paragraph>
        <Paragraph>
          仓库可开启<b>允许匿名下载</b>: 开启后该仓库的代理读取不再需要登录, 但上传与私有包接口仍然需要鉴权。
          Go、CocoaPods 这类在纯 HTTP 下无法携带凭据的客户端建议开启。
        </Paragraph>
        <Paragraph><b>各类型客户端接入位置</b></Paragraph>
        <ol style={{ paddingLeft: 20 }}>
          <Li>pypi: <Text code>pip config set global.index-url</Text> 指向 <Text code>/proxy/仓库/simple/</Text>, 凭据写在 URL 的 Basic 位置; 上游可填 <Text code>https://pypi.org</Text> 或镜像根地址, 带 <Text code>/simple</Text> 也会自动去重。</Li>
          <Li>npm: registry 指向 <Text code>/proxy/仓库/</Text>, 密钥写入 <Text code>.npmrc</Text> 的 <Text code>//主机/路径/:_authToken</Text>; registry 地址里不能带 query。</Li>
          <Li>maven: <Text code>settings.xml</Text> 的 mirror 指向代理, 账密配在同 id 的 server 中。</Li>
          <Li>nuget: <Text code>dotnet nuget add source</Text> 指向 <Text code>/proxy/仓库/v3/index.json</Text>, 上游应为 <Text code>https://api.nuget.org</Text>。</Li>
          <Li>rubygems: <Text code>bundle config mirror.https://rubygems.org</Text> 指向代理, 或 <Text code>gem sources</Text> 直接替换。</Li>
          <Li>crates: <Text code>~/.cargo/config.toml</Text> 用 sparse 源替换 crates-io, 上游应为 <Text code>https://index.crates.io</Text>。</Li>
          <Li>go: <Text code>GOPROXY</Text> 指向代理并设 <Text code>GOSUMDB=off</Text>; 纯 HTTP 下必须开启匿名下载。</Li>
          <Li>conan: <Text code>conan remote add</Text> 指向代理, 再用 <Text code>conan remote login</Text> 写入账号。</Li>
          <Li>pub: <Text code>PUB_HOSTED_URL</Text> 指向代理, 令牌用 <Text code>dart pub token add</Text> 写入(按主机保存)。</Li>
          <Li>hex: <Text code>mix hex.repo add</Text> 需要同时提供 hex.pm 公钥与 auth-key。</Li>
          <Li>composer: <Text code>composer config --global repositories.modernmirror composer</Text> 指向 <Text code>/proxy/仓库/</Text>, 上游设为 <Text code>https://repo.packagist.org</Text>; 需要鉴权时把用户名与密钥写入仓库地址, 或使用 Composer 的 <Text code>http-basic</Text> 配置。</Li>
          <Li>helm: <Text code>helm repo add</Text> 指向 <Text code>/proxy/仓库</Text>, 上游应为提供 <Text code>index.yaml</Text> 的 HTTPS 仓库; 图表地址在 GitHub Releases 等跨主机场景同样会改写回代理。仅提供 OCI 地址的仓库不在代理范围内。</Li>
          <Li>hackage、cran、luarocks、cocoapods 与通用文件(apt、apk、dnf、pacman)分别按各自配置项指向代理地址即可。</Li>
        </ol>
        <Paragraph type="secondary">
          服务端会把 pypi 索引里的 <Text code>files.pythonhosted.org</Text>、npm 的 <Text code>dist.tarball</Text>、
          pub 的 <Text code>archive_url</Text>、crates 的 <Text code>config.json</Text>、NuGet v3 服务索引里的绝对地址、
          Composer 的 <Text code>dist.url</Text> 与 Helm <Text code>index.yaml</Text> 的图表地址改写回本代理,
          因此这些生态的包文件也会真正经过缓存; 其余生态本身返回的就是相对路径。
          镜像仓库页面每一行的「客户端配置」按钮会按类型生成可直接复制的命令。
        </Paragraph>
      </Block>

      <Block id="sec-packages" title="四、私有包托管">
        <Paragraph>在私有包页面上传企业或个人自建的软件包后, 系统将提供:</Paragraph>
        <ol style={{ paddingLeft: 20 }}>
          <Li>下载地址 /pkg/仓库名/文件名, 供 curl 或任意客户端直接下载。</Li>
          <Li>PEP 503 风格的简单索引 /simple/仓库名, 供 pip 等 Python 工具链直接引用。</Li>
          <Li>文件唯一性校验, 上传即计算 SHA256 并落库, 后续下载可对齐校验。</Li>
        </ol>
        <Paragraph>上传要求:</Paragraph>
        <ol style={{ paddingLeft: 20 }}>
          <Li>在指定仓库名后执行上传, 上传目标仓库不支持为空值, 也不使用任何默认仓库名兜底。</Li>
          <Li>包括管理员在内的所有用户, 所在组都需对目标仓库具备上传权限; 管理员可在用户组页面为自己所在的组授权。</Li>
        </ol>
        <Paragraph>
          私有包页面每次进入都会自动加载全部已上传的私有包; 可按仓库名过滤, 点击 <b>显示全部</b> 即可恢复完整列表。
        </Paragraph>
      </Block>

      <Block id="sec-groups" title="五、用户组与权限">
        <ol style={{ paddingLeft: 20 }}>
          <Li>权限模型: 权限的最小单位是"用户组 × 仓库"的组合, 每个组合可独立设置下载与上传权限。</Li>
          <Li>管理员在管理端拥有全部管理能力; 但对仓库代理访问而言, 管理员与其他角色一致, 必须加入用户组并为该组配置相应仓库的下载或上传权限后方可使用。</Li>
          <Li>普通用户必须通过其所在组的授权才能访问相应仓库, 否则返回 403。</Li>
          <Li>添加成员: 用户组页面内, 在成员标签右侧的输入框中填写用户名并回车即可加入; 删除成员可直接关闭标签。</Li>
          <Li>授权矩阵: 打开组的"设置"弹窗, 在每行仓库后勾选下载与上传能力, 统一点击保存全部生效。</Li>
          <Li>会话过期时登录页可再次登录; API 密钥被作废时需重新生成并更新客户端配置。</Li>
        </ol>
        <Paragraph><b>成员批量导入</b></Paragraph>
        <Paragraph>
          入口位于用户管理页面顶部的「批量导入」按钮。支持 CSV、JSON、TOML、TXT 四种格式,
          可在导入弹窗内直接下载对应模板。
        </Paragraph>
        <ol style={{ paddingLeft: 20 }}>
          <Li>username 必填; 用户名仅支持字母、数字、下划线与短横线, 长度为 2 至 32 位。</Li>
          <Li>password 可选; 未填写时系统生成随机密码, 并在导入结果中显示一次, 请及时保存。自定义密码需至少 12 位, 且不能是常见弱口令、纯数字或包含用户名。</Li>
          <Li>role 可选, 取值为 user 或 admin, 缺省为 user。</Li>
          <Li>groups 可选; 多个组用逗号分隔或使用数组表示, 留空时用户不会加入任何组; 不存在的组会自动创建。</Li>
          <Li>已存在的用户不会修改密码; 若文件中要求的角色与该用户当前角色不同, 会列入失败原因且不做变更。</Li>
          <Li>导入结果以提示形式汇总为成功导入 X 名成员、Y 名成员导入失败, 弹窗内可查看新建成员的初始密码、自动创建的组与失败明细。</Li>
        </ol>
      </Block>

      <Block id="sec-token" title="六、API 密钥">
        <Paragraph>API 密钥用于客户端侧的长期代理访问, 每位用户都可以在系统设置的 API 密钥管理中自行生成, 各用户只能看到并管理自己的密钥。</Paragraph>
        <ol style={{ paddingLeft: 20 }}>
          <Li>生成: 指定一个便于识别的备注名生成密钥, 密钥明文仅在生成时展示一次, 请立即保存。</Li>
          <Li>存储: 数据库仅存放 SM3 哈希, 拖库亦无法还原密钥明文。</Li>
          <Li>作废: 疑似泄露时点击对应条目的作废按钮, 密钥即刻失效, 客户端换用新密钥即可。</Li>
          <Li>使用: 密钥可通过 Basic 认证(用户名任意, 密码位置填密钥)、Session-Token 或 X-Auth-Token 请求头传递; curl 等单次请求也可以直接用 ?token= 查询参数。包管理器会对索引内的包地址发起子请求, 查询参数通常无法保留, 请使用各自客户端章节给出的配置方式。</Li>
        </ol>
      </Block>

      <Block id="sec-mfa" title="七、MFA 二次认证">
        <ol style={{ paddingLeft: 20 }}>
          <Li>绑定: 任意角色登录后都可在系统设置进入我的 MFA 卡片, 点击生成密钥并使用任何标准认证器扫描二维码添加, 输入当前动态码确认生效。</Li>
          <Li>登录: 该账号此后的登录流程需要在密码验证之后输入动态码完成二段认证。</Li>
          <Li>关闭: 已绑定用户可在我的 MFA 卡片点击关闭 MFA, 需同时校验当前密码与动态码, 关闭后登录只使用账号密码。</Li>
          <Li>重置: 用户无法通过动态码登录时, 管理员可在用户管理页面对其重置 MFA; 重置会立即强制关闭该用户的 MFA, 用户即可用账号密码登录, 之后可自行重新绑定。</Li>
          <Li>强制策略: 管理员可在系统设置的团队设置中开启强制 MFA, 未绑定用户将被拦截在管理端之外; 下载类请求与 API 密钥不受此策略影响。</Li>
        </ol>
        <Paragraph>
          团队设置中还支持上传登录页团队 Logo, 支持 PNG、JPEG、GIF、WebP 格式, 最大 512KB, 仅管理员可设置与移除。
        </Paragraph>
      </Block>

      <Block id="sec-stats" title="八、缓存统计与清理">
        <ol style={{ paddingLeft: 20 }}>
          <Li>按仓库统计: 各仓库的缓存文件数、占用体积与累计命中次数。</Li>
          <Li>最近访问: 展示最近请求过的缓存条目, 便于确认代理行为。</Li>
          <Li>清理: 支持按天数清理长期未访问条目, 也可一键全清; 清理仅作用于代理缓存, 私有包数据不受影响。</Li>
          <Li>清理可释放的容量会以字节数返回, 与按仓库明细配合可用于容量规划。</Li>
        </ol>
      </Block>

      <Block id="sec-api" title="九、开放接口文档">
        <Paragraph>
          全部管理接口由后端自动生成 OpenAPI 规范文档, 包含请求参数、字段定义与在线调试, 请在浏览器中打开:
        </Paragraph>
        <Code>{`${window.location.origin}/docs`}</Code>
        <Paragraph>
          <a href={`/docs?token=${encodeURIComponent(sessionStorage.getItem('modernmirror_session') || '')}`} target="_blank" rel="noreferrer">
            点此打开接口文档页面
          </a>
          , 文档列出所有可用接口的路径与完整字段, 便于用户直接在浏览器中进行接口调试与体验。
        </Paragraph>
      </Block>

      <Block id="sec-cli" title="十、命令行速查">
        <Paragraph>以下为用户可直接使用的命令示例, 请求头携带 API 密钥, 代理下载私有仓库文件:</Paragraph>
        <Code>{`export KEY="<你的API密钥>"
BASE="${window.location.origin}"

# 通过代理下载数据
curl -o demo.whl "$BASE/pkg/<仓库名>/demo.whl?token=$KEY"

# 查看私有包索引数据
curl -s "$BASE/simple/<仓库名>?token=$KEY"

# 查看当前登录账号自身的 API 密钥列表
curl -s -H "Session-Token: $KEY" "$BASE/auth/tokens"

# 下载后校验文件完整性
sha256sum demo.whl`}</Code>
        <Paragraph type="secondary" style={{ fontSize: 12 }}>
          以上示例中的会话 Token 与 API 密钥的权限范围仅限当前用户; 与管理相关的仓库配置、审计日志等接口不对使用者公开。
        </Paragraph>
      </Block>

      <Block id="sec-faq" title="十一、常见问题">
        <Paragraph>1. 请求返回 502 且提示上游校验不匹配是什么原因?</Paragraph>
        <Paragraph style={{ marginTop: 0, marginBottom: 12 }}>
          表示上游返回的文件与其官方元数据中的哈希值不一致, 系统已拒绝将其写入缓存。请检查所配置的上游地址是否可信任, 必要时更换官方源; 详情可在审计日志中查看 expected 与 got 两组哈希值。
        </Paragraph>
        <Paragraph>2. 返回 401 或 403 分别意味着什么?</Paragraph>
        <Paragraph style={{ marginTop: 0, marginBottom: 12 }}>
          401 表示未登录或凭据已过期; 403 表示使用者不具备访问该仓库的权限, 需在用户组权限页面完成授权。
        </Paragraph>
        <Paragraph>3. 应用打开失败或提示端口被占用如何处理?</Paragraph>
        <Paragraph style={{ marginTop: 0, marginBottom: 12 }}>
          在设备终端执行 fuser -k 端口号/tcp 或者更换端口后重新启动; 数据目录不会因停止应用而丢失。
        </Paragraph>
        <Paragraph>4. 上游仓库均连通但客户端仍使用旧版本?</Paragraph>
        <Paragraph style={{ marginTop: 0, marginBottom: 12 }}>
          部分客户端存在本地索引缓存, 清空对应客户端的缓存目录后重新请求即可。
        </Paragraph>
        <Paragraph>5. 如何在公网上安全使用?</Paragraph>
        <Paragraph style={{ marginTop: 0 }}>
          不建议将端口直接映射到公网。如需远程访问, 请使用低可信度较大的网络接入方案, 例如 Tailscale 或其他具备认证能力的反向代理。
        </Paragraph>
      </Block>

      <div style={{ padding: '8px 4px 24px', textAlign: 'center' }}>
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          ModernMirror 使用文档 v26.50.1
        </Typography.Text>
      </div>
    </>
  )
}
