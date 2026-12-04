# luci-theme-nebula

> Cyberpunk HUD theme for OpenWrt 22.03 LuCI — zero external dependencies, 4 dual-tone neon palettes, 3 FX intensity modes, and dark adaptation for OpenClash & common LuCI plugins.

一款面向 **OpenWrt 22.03 (Lua + LuCI JS)** 的高对比度科幻赛博朋克主题，全本地零外链依赖，兼顾高能视觉特效与日常路由配置可读性。

## 特性亮点 / Features

- **4 套赛博双色调色盘（本地记忆）**：顶栏与登录页支持一键切换并保存至 `localStorage`：
  - `cyber`：电光青 `#00f0ff` × 赛博洋红 `#ff006e`
  - `voltage`：赛博黄 `#fcee0a` × 电光青 `#00f0ff`
  - `matrix`：矩阵荧光绿 `#00ff9f` × 冰青 `#00d4ff`
  - `plasma`：等离子紫 `#c084fc` × 霓虹粉 `#ff2a85`
- **3 档特效强度切换（`OVERDRIVE` / `STANDARD` / `STEALTH`）**：
  - `OVERDRIVE`：3D 透视滚动网格、数据流背景 Canvas、CRT 扫描线、周期激光扫频、RGB 故障文字（Glitch）、卡片鼠标光斑追踪与分段式发光进度条。
  - `STANDARD`：保留磨砂玻璃与霓虹主题色，大幅降低持续动效与扫描线强度。
  - `STEALTH`：极简暗黑战术面板，关闭动态背景与扫描线，专注高对比度配置操作。
- **独立赛博登录页（`sysauth.htm`）**：全屏交互式粒子连线拓扑 + 雷达波纹 Canvas + 旋转六边形核心图标，适配标准 LuCI 鉴权流程。
- **纯原生 JS 可折叠手风琴导航（`menu-nebula.js`）**：无需 jQuery，支持桌面端折叠窄栏、移动端抽屉菜单以及动态面包屑导航。
- **常用插件暗黑适配**：内置对 **OpenClash**（完整 CSS 变量暗黑覆写）、**AdGuardHome**、**Lucky**、**MosDNS**、**DiskMan**、**ttyd** 的深色适配。
- **纯本地零外链**：所有图标、字体回退、Canvas 动效与样式均内建于静态目录，断网/内网环境下秒开。

## 目录结构 / Directory Layout

```text
luci-theme-nebula/
├── deploy.ps1                                       # Windows PowerShell 一键部署脚本（保留原主题）
├── rollback-argon.ps1                               # 一键回退至 Argon 主题脚本
├── lua/luci/view/themes/nebula/
│   ├── header.htm                                   # 主界面页头与顶栏、侧栏骨架
│   ├── footer.htm                                   # 页脚与菜单脚本加载
│   └── sysauth.htm                                  # 独立粒子拓扑登录页
└── www/luci-static/
    ├── nebula/
    │   ├── css/nebula.css                           # 赛博朋克核心样式与插件暗黑覆写
    │   ├── js/nebula.js                             # 调色盘、特效档位、光斑、Canvas 引擎
    │   └── favicon.svg                              # 内联矢量六边形图标
    └── resources/
        └── menu-nebula.js                           # LuCI 22.03 纯原生菜单与面包屑模块
```

## 快速部署 / Quick Install

### 1. Windows PowerShell 一键部署

确保本机已配置到路由器的 SSH 免密登录（或按提示输入密码），在仓库目录运行：

```powershell
.\deploy.ps1 -TargetHost root@192.168.0.2
```

> 脚本使用 `scp -O`（兼容 OpenWrt Dropbear 无 `sftp-server` 的场景），自动将文件转换为 LF 换行后上传并激活 `Nebula` 主题，同时完整保留原有 `Argon` / `Bootstrap` 主题。

### 2. Linux / macOS 手动部署

```bash
# 1. 在路由器创建目录
ssh root@192.168.0.2 "mkdir -p /usr/lib/lua/luci/view/themes/nebula /www/luci-static/nebula/css /www/luci-static/nebula/js /www/luci-static/resources"

# 2. 上传模板与静态资源（如使用新版 OpenSSH 需加 -O 兼容 dropbear）
scp -O lua/luci/view/themes/nebula/*.htm root@192.168.0.2:/usr/lib/lua/luci/view/themes/nebula/
scp -O www/luci-static/resources/menu-nebula.js root@192.168.0.2:/www/luci-static/resources/menu-nebula.js
scp -O www/luci-static/nebula/css/nebula.css root@192.168.0.2:/www/luci-static/nebula/css/nebula.css
scp -O www/luci-static/nebula/js/nebula.js root@192.168.0.2:/www/luci-static/nebula/js/nebula.js
scp -O www/luci-static/nebula/favicon.svg root@192.168.0.2:/www/luci-static/nebula/favicon.svg

# 3. 注册并切换主题，清理 LuCI 缓存
ssh root@192.168.0.2 "chmod 644 /usr/lib/lua/luci/view/themes/nebula/*.htm /www/luci-static/resources/menu-nebula.js /www/luci-static/nebula/favicon.svg /www/luci-static/nebula/css/nebula.css /www/luci-static/nebula/js/nebula.js && uci set luci.themes.Nebula='/luci-static/nebula' && uci set luci.main.mediaurlbase='/luci-static/nebula' && uci commit luci && rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache/*"
```

## 回退主题 / Rollback

随时可在 LuCI 的 **系统 → 系统 → 语言和界面** 中切回 `Argon` / `Bootstrap`，或在 Windows 下直接运行：

```powershell
.\rollback-argon.ps1 -TargetHost root@192.168.0.2
```

## License

Licensed under the [Apache License 2.0](LICENSE).
