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

## 三、新增伙伴的固定流程

当我说 **「新增伙伴 `<名字>`」** 并附上照片时，按以下步骤执行：

1. **生成 `slug`**：小写英文（仅限 `a-z`、`0-9`、`-`），不可与现有任何 `slug` 重复。
2. **分配 `code`**：名字首字母大写 + 两位序号（例如第一个 `J` 开头为 `J01`，下一个 `J` 开头为 `J02`），不可与现有 `code` 重复。
3. **处理照片**：压缩并转换为 `.webp`（或轻量 `.jpg`），放入 `assets/partners/<slug>.webp`（仅放经确认可公开展示的照片）。
4. **写入 `partners.js`**：在 `profiles` 中新增该伙伴条目（含 `code`、`name`、`photo`，可选 `whatsappNumber`、`role`、`bio`、`caption`）。
5. **建立短链接目录（含静态 Open Graph 标签）**：新增 `<slug>/index.html`（以 `hong/index.html` 为模板，把 `<slug>` 和标题替换为新伙伴），实现 `https://moreai.my/<slug>` 自动跳转到 `/?partner=<slug>`，并在 `<head>` 直接写入静态分享预览卡片标签（WhatsApp / Facebook 抓取器不执行 JS，必须写静态标签）：
   - `og:type` = `website`
   - `og:site_name` = `MORE AI`
   - `og:title` = `MORE AI｜让 AI 帮你做事，也帮你做生意`
   - `og:description` = 沿用首页 `index.html` 的 `description`
   - `og:url` = `https://moreai.my/<slug>/`
   - `og:image` = `https://moreai.my/assets/og-cover.jpg`（共用封面图 `assets/og-cover.jpg`，`1200×630`）
   - `og:image:width` = `1200`，`og:image:height` = `630`
   - `twitter:card` = `summary_large_image`
6. **更新本文件对照表**：将新伙伴的 `slug` 与 `code` 登记到上方表格中。
7. **运行校验脚本（必做）**：
   ```bash
   node scripts/check-partners.mjs
   ```
   确认检查通过（无缺失或重复的 `slug` / `code`，且 `index.html` 与每个 `<slug>/index.html` 均具备完整 Open Graph 标签及 `assets/og-cover.jpg`），再提交与推送。
8. **回复确认**：将专属链接 `https://moreai.my/<slug>` 和对应的 `code` 回复给我。

> 注意：公开仓库严禁放入任何密码或私密资料。
