# MORE AI 合作伙伴页面与归属规则（Partner Pages）

首页（`https://moreai.my/`）是唯一的共享模板。更新 `index.html`、`styles.css`、`data.js`、`app.js`、`i18n.js` 等共享文件会自动同步到所有伙伴链接，无需复制多套网页。

---

## 一、现有伙伴代码对照表

| 伙伴 | slug | code | 专属链接 | 备注 |
| :--- | :--- | :---: | :--- | :--- |
| Hong | `hong` | **`H01`** | https://moreai.my/hong | 主站默认人物，测试链接 |
| Leadon | `leadon` | **`L01`** | https://moreai.my/leadon | 合作伙伴 |

> **永久规则**：`slug` 和 `code` 一经分配**永久不变**；即使停止合作也**不删除、不重用**，确保历史客户归属和统计数据不会错乱。

---

## 二、客户归属规则（首次触达永久有效）

1. **写入规则**：当访客首次打开带有效 `?partner=<slug>`（存在于 `partners.js` 的 `profiles`）的链接，且本机 `localStorage`（键名 `moreai_partner_ref`）还没有记录时，写入该 `slug`。
2. **永不覆盖、永不过期**：一旦写入，后续即使访客打开其他伙伴链接或直接访问 `https://moreai.my/`，归属记录**永远保持第一次的伙伴**。
3. **无效 / 无参数不写入**：直接打开首页或访问不存在的 `?partner=abc` 时，不写任何记录。
4. **显示与归属分离**：
   - 页面上显示的伙伴名字与照片，始终按**当前网址**的 `?partner=` 决定。
   - 归属记录仅用于 WhatsApp 预填代码与事件追踪（`window.getMoreAiRef()` 返回 `{ slug, code }`；若 `localStorage` 不可用，则退回本次网址的有效伙伴；都没有则返回 `null`）。
5. **WhatsApp 消息格式**：
   - 有归属时，在第一行问候语末尾自动附加 `(<code)>`，例如：`Hi，我想了解 MORE AI 的实战教学。(L01)`（EN / BM 同样格式，不出现“推荐人 / Referrer / Perujuk”或伙伴名字，任何情况不重复附加）。
   - 表单提交时，代码仍在第一行末尾，表单内容照常排在下面。
   - 无归属时不加任何代码。
6. **统计追踪（`trackEvent`）**：
   - Payload 新增 `partner` 字段（值为归属 `slug`）。
   - 有归属时，`label` 前自动加 `[slug] ` 前缀（保持原有 200 字截断限制），后端无需改动即可识别。

---

## 三、新增伙伴流程（自助申请 + 后台审批，自动生效）

现在无需手动改代码或上传照片，按以下 3 步即可自动生效：

1. **伙伴填写申请页**：将专属申请链接 `https://moreai.my/join` 发给合作伙伴，伙伴填写名字、专属链接名（`slug`）、WhatsApp、邮箱并上传个人照片（浏览器自动压缩）后提交。
2. **后台审批通过**：登录 `https://moreai.my/admin` → 打开「伙伴」分页 → 审核资料并点击 **「通过」**，系统自动分配永久伙伴代号（如 `J01`）并公开该伙伴的公开展示信息（`slug`、`code`、`name`、`photo`）。
3. **网站自动生效**：
   - **立即可用**：访客马上可以打开 `https://moreai.my/<slug>`（由根目录 `404.html` 即时跳转到 `/?partner=<slug>`，保留所有参数与 `#`），`partners.js` 自动读取已通过伙伴名单并缓存在 `localStorage`，套用名字、照片、首次永久归属与 WhatsApp 代号（动态伙伴统一发至 MORE AI 官方号码 `601140535139`）。
   - **WhatsApp 分享预览图自动同步**：GitHub Action（`.github/workflows/sync-partner-pages.yml`）每小时自动运行一次（也可在 GitHub Actions 页面手动触发），为已通过的动态伙伴生成带静态 Open Graph 标签的 `<slug>/index.html`（不会覆盖 `hong`、`leadon` 或手动建立的目录），并自动触发 GitHub Pages 重建。

> **安全原则**：公开仓库（`YH-XD/more-ai`）只存放公开的链接名、代号与名字，严禁放入电话、邮箱、密码或后端代码。

### 附：手动校验脚本
如需在本地检查静态伙伴配置（`hong` / `leadon`）与 Open Graph 标签完整性，可运行：
```bash
node scripts/check-partners.mjs
```

---

### 伙伴链接永久规则（所有现有和以后新增的伙伴都适用）
1. 不可以在代码里只写 hong、leadon。新伙伴审批通过后，以下规则要自动生效，不需要改代码。
2. 当前伙伴 = 网址里的伙伴（?partner=xxx 或 /xxx/）。网址没有，才用浏览器记录的归属。
3. 有当前伙伴时，所有站内跳转、返回官网、Logo、切换语言、分享和复制链接，都必须带着他。
4. 归属不变：第一次打开的伙伴链接永久有效，之后打开别人的链接也不覆盖。报名和 WhatsApp 代号按归属记录。
5. 活动页不显示伙伴照片；伙伴官网照常显示他的名字和照片。
6. 没有伙伴的访客，网址照旧。
7. 页面名字（events、articles、privacy、admin、join 等）不可以当伙伴名字。
8. 以后新增任何页面、链接或分享按钮，都要先照本规则检查。
