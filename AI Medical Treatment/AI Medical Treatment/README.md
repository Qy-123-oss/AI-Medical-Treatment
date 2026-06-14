# Medical AI Data Analysis System

这是一个面向 Professional Communication 课程展示的 Medical AI Demo 系统。项目包含医疗数据可视化、病例表格管理、AI 症状问答、AI 分诊推荐、数据库医生推荐、在线预约、风险提示、历史记录和删除管理。

本 README 已按“交给别人做 PPT”的方式整理：PPT 制作人可以直接按照需求池表格逐项截图和演示。

## 1. 项目启动

### 1.1 环境要求

电脑需要安装 Node.js。终端检查：

```bash
node -v
npm -v
```

本项目不需要安装额外依赖，`npm run dev` 会直接运行 `node server.mjs`。

### 1.2 进入项目目录

Windows PowerShell 示例：

```powershell
cd "C:\Users\Zhengqing Gu\Desktop\Professional Communication\AI Medical Treatment(Professional Communnication HW)\AI Medical Treatment"
```

macOS / Linux 示例：

```bash
cd "/path/to/AI Medical Treatment"
```

### 1.3 SQL 数据

系统默认读取：

```text
data/medicalinfo.sql
```

当前数据集包含约 345 条病例。后端启动时会把中文 SQL 字段转换为英文显示：

- 医生中文名转换为拼音，例如 `张明` 显示为 `Dr. Zhang Ming`
- 医院名翻译为英文，例如 `沧州市人民医院` 显示为 `Cangzhou People's Hospital`
- 科室、病种、性别、病程、过敏信息全部英文化
- 表格中不再显示中文

如果需要重新导入 SQL：

```bash
npm run import-sql -- "/path/to/medicalinfo.sql"
```

### 1.4 启动服务

Windows 推荐：

```powershell
npm.cmd run dev
```

macOS / Linux：

```bash
npm run dev
```

正常输出示例：

```text
AI Medical System running at http://localhost:5173
Loaded 345 cases from ...\data\medicalinfo.sql (English-normalized display).
```

浏览器打开：

```text
http://localhost:5173
```

如果 5173 端口被占用，Windows 可以使用：

```powershell
$env:PORT=5174
npm.cmd run dev
```

然后打开：

```text
http://localhost:5174
```

### 1.5 OpenAI Chat 可选配置

`Recommend Department` 和医生推荐使用项目内置规则引擎，不依赖 OpenAI。

`AI Medical Chat` 如果配置了 OpenAI API key，会调用 OpenAI；如果没有 key，会自动使用内置模板回答。

如需配置，在项目根目录新建 `.env`：

```env
OPENAI_API_KEY=sk-proj-your-key-here
OPENAI_MODEL=gpt-4o-mini
```

重启服务后，聊天标题会显示 `GPT · gpt-4o-mini`。

## 2. PPT 总体演示顺序

建议 PPT 按下面顺序安排，每一页对应一个需求点：

1. 项目启动与系统首页
2. Dashboard 数据可视化
3. Case Table 病例数据管理
4. 表格英文规范化与横向滚动
5. AI Medical Chat 医疗问答
6. AI Department Triage 智能分诊
7. Recommended Doctors 数据库医生推荐
8. Appointment Booking 在线预约
9. Appointment Queue 预约管理与删除
10. Chat History 咨询历史与删除
11. 后端 API 与数据持久化说明

## 3. 需求池对应演示表

| 需求点 | 演示页面 | 操作步骤 | PPT 展示重点 | 预期效果 |
| --- | --- | --- | --- | --- |
| 医疗数据可视化 | Dashboard | 打开首页 Dashboard | 统计卡片、年龄饼图、疾病柱状图、科室环图、词云、轮播趋势图 | 证明系统能把 SQL 病例数据转化为可视化分析 |
| SQL 病例数据加载 | Dashboard / Case Table | 顶部查看 `SQL dataset (345 cases)` | 页面顶部数据源标签 | 证明数据来自 `medicalinfo.sql`，不是静态假数据 |
| 病例表格管理 | Case Table | 切换筛选条件、搜索关键词、翻页 | 表格、筛选器、分页按钮 | 表格能搜索、筛选、分页 |
| 表格英文化 | Case Table | 横向滚动查看 Doctor、Hospital、Department | 医生拼音、医院英文、科室英文 | 表格内不出现中文，长文字通过横向滚动显示 |
| AI 医疗问答 | AI Triage / Booking | 在 AI Medical Chat 输入症状并发送 | 对话窗口、逐字生成、Chat History | 系统能回答医疗分诊问题并保存咨询历史 |
| AI 分诊推荐 | AI Triage / Booking | 在预约表单输入症状，点击 `Recommend Department` | AI Triage Result 区域 | 输出病种、置信度、风险等级、建议科室和提示 |
| 风险预警 | AI Triage / Booking | 输入高风险症状，如 chest pain 或 BP 190 | 风险徽章、warning 文案 | 系统能识别高风险信号并提示急诊优先 |
| 数据库医生推荐 | AI Triage / Booking | 分诊后查看 Recommended Doctors | 医生卡片显示 `Dr. ...`、医院、similar cases | 医生来自 SQL 数据库，不是 Doctor 1/2 占位符 |
| 在线预约 | AI Triage / Booking | 填写姓名、ID、年龄、时间，选择推荐科室/医生，提交 | Appointment form 和成功提示 | 预约保存成功，队列出现新记录 |
| 预约管理 | Appointment Queue | 点击预约记录右侧 `Delete` | 队列记录和删除按钮 | 预约可删除，队列实时更新 |
| 咨询历史管理 | Chat History | 聊天后点击历史记录的 `Delete` | Chat History 列表 | 咨询历史可保存、显示和删除 |
| 数据持久化 | runtime.json / 后端说明 | 展示 `data/runtime.json` | appointments、consultations 数组 | 预约和聊天记录保存在本地运行时 JSON |
| 后端 API | 代码或 PPT 架构页 | 展示 API 表 | `/api/cases`、`/api/ai/triage`、`/api/appointments` | 前端通过后端 API 获取数据和提交操作 |

## 4. 演示 1：Dashboard 数据可视化

### 页面位置

打开系统后默认进入 `Dashboard`。

### 操作步骤

1. 打开 `http://localhost:5173`
2. 确认顶部显示 `SQL dataset (345 cases)`
3. 展示中间的 `Case Data Overview`
4. 展示左右两侧图表
5. 等待底部趋势图自动切换

### 推荐截图

- 全屏 Dashboard
- 顶部数据源标签
- `Age Group Distribution`
- `Disease Type Distribution`
- `Department Donut Chart`
- `Disease Keyword Cloud`
- 底部轮播趋势图

### 讲解词

本页展示系统对 SQL 医疗病例数据的统计分析。系统从后端读取病例数据后，在前端使用 ECharts 生成年龄分布、疾病类型分布、科室分布、性别比例和趋势图。顶部 `SQL dataset` 标签说明当前数据来自数据库文件。

## 5. 演示 2：Case Table 病例数据管理

### 页面位置

点击顶部导航 `Case Table`。

### 操作步骤

1. 打开 `Case Table`
2. 在 Disease Type 下拉框选择 `Hypertension`
3. 在 Department 下拉框选择 `Cardiology`
4. 在 Gender 下拉框选择 `Male` 或 `Female`
5. 搜索框输入 `headache`、`fever`、`pain` 等关键词
6. 点击 `Previous` / `Next` 查看分页
7. 使用底部横向滚动条查看所有列
8. 点击 `Refresh Sample` 重新加载 SQL 数据

### 推荐截图

- 筛选器区域
- 四个 summary cards
- 宽表格和底部横向滚动条
- Doctor / Hospital / Department 三列
- 分页按钮

### 预期效果

- 表格会根据筛选条件实时更新
- `Filtered` 统计数量同步变化
- 所有表格文字均为英文
- 医生名是拼音格式，如 `Dr. Yu Ying`
- 医院名是英文翻译，如 `Dingxi People's Hospital`
- 表格宽度会根据长文本撑开，使用横向滚动查看，不会挤出或溢出

### 讲解词

本页对应病例数据管理需求。系统支持疾病、科室、性别、关键词筛选，也支持分页和刷新数据。原始 SQL 包含中文字段，后端会统一转成英文显示，满足英文演示和国际化展示要求。

## 6. 演示 3：AI Medical Chat 医疗问答

### 页面位置

点击顶部导航 `AI Triage / Booking`，左下方是 `AI Medical Chat`。

### 操作步骤

1. 在聊天输入框输入英文症状
2. 点击 `Send`
3. 观察 AI 回复逐字生成
4. 查看右侧 `Chat History`
5. 点击历史记录上的 `Delete`
6. 确认删除弹窗

### 推荐输入

```text
My brain hurts. Which department should I visit?
```

```text
I have fever, chills, and cough. Which department should I choose?
```

```text
I have abdominal pain and nausea. What department should I book?
```

### 预期效果

- 用户消息显示在右侧
- AI 回复显示在左侧
- 回复内容包含推荐科室、风险提示和免责声明
- 咨询记录自动进入 `Chat History`
- 删除后历史记录消失

### 讲解词

AI Medical Chat 用于模拟患者在线咨询。系统会根据症状进行规则引擎分诊，如果配置了 OpenAI key，会在规则引擎结果基础上生成更自然的英文回复；如果没有 key，也能使用内置模板完成演示。

## 7. 演示 4：AI Department Triage 智能分诊

### 页面位置

`AI Triage / Booking` 页面右侧预约表单中的 `Symptom Description`。

### 操作步骤

1. 在 `Symptom Description` 输入症状
2. 点击 `Recommend Department`
3. 查看下方 `AI Triage Result`
4. 点击推荐科室按钮，把科室填入预约表单

### 推荐输入与效果

| 输入示例 | 预期推荐 |
| --- | --- |
| `My brain hurts and I feel dizzy.` | Neurology / General Internal Medicine |
| `I have fever, chills, and cough.` | Fever Clinic / Respiratory Medicine |
| `I have abdominal pain, bloating, and nausea.` | Gastroenterology / General Surgery |
| `My blood pressure is high and I feel dizzy.` | Cardiology / General Internal Medicine |
| `I have chest pain and shortness of breath.` | Emergency Department / Cardiology |

### 推荐截图

- `Recommend Department` 按钮
- `AI Triage Result`
- risk badge
- confidence 百分比
- recommended department buttons
- advice 和 warning 文案

### 预期效果

- 输出病种判断，例如 `Hypertension`
- 输出置信度，例如 `96%`
- 输出风险等级，例如 `Routine` 或 `High Risk`
- 输出推荐科室列表
- 输出就诊建议和风险提示

### 讲解词

本功能对应 AI 分诊需求。系统会把自然语言症状映射到项目内置医学知识库，计算匹配分数，并给出推荐科室、置信度和风险等级。高风险症状会优先推荐 Emergency Department。

## 8. 演示 5：数据库医生推荐

### 页面位置

完成 `Recommend Department` 后，下方会出现医生推荐卡片。

### 操作步骤

1. 在症状框输入：

```text
My blood pressure is high and I feel dizzy.
```

2. 点击 `Recommend Department`
3. 查看 `Recommended Doctors` 区域
4. 点击任意医生卡片
5. 查看预约表单中的 Doctor Name 是否自动填入真实医生名

### 推荐截图

- 医生推荐卡片
- 医生名，如 `Dr. Guo Yan Ru`
- 医院名，如 `Jinzhou Medical University Third Affiliated Hospital`
- `similar cases` 数量
- 预约表单里的 `Doctor Name`

### 预期效果

- 医生来自 SQL 数据库病例记录
- 不再显示 `Recommended Doctor 1`、`Recommended Doctor 2` 这种占位文本
- 医生姓名为中文拼音
- 医院和科室为英文
- `similar cases` 表示数据库中相似病例数量

### 讲解词

医生推荐不是静态写死的。后端会根据推荐科室和疾病类型，从 SQL 病例中按医生、医院、科室分组统计相似病例数量，然后返回前 6 位相关医生。

## 9. 演示 6：Appointment Booking 在线预约

### 页面位置

`AI Triage / Booking` 页面右侧预约表单。

### 操作步骤

1. 填写 `Patient Name`
2. 填写 `ID Number`
3. 选择 `Gender`
4. 输入 `Age`
5. 输入 `Symptom Description`
6. 选择 `Appointment Date`
7. 选择 `Appointment Time`
8. 点击 `Recommend Department`
9. 点击推荐科室或推荐医生
10. 点击 `Submit Appointment`

### 示例数据

```text
Patient Name: Alex Chen
ID Number: 123456789012345678
Gender: Male
Age: 45
Symptom Description: My blood pressure is high and I feel dizzy.
Appointment Date: 任意未来日期
Appointment Time: 09:00
```

### 预期效果

- 页面显示 `Appointment saved.`
- 预约进入 `Appointment Queue / Management`
- 队列显示时间、科室、医生名和状态
- 表单提交后清空
- 记录写入 `data/runtime.json`

### 讲解词

该功能把 AI 分诊结果和预约流程连接起来。用户可以先让系统推荐科室和医生，再提交预约。提交后，后端会保存记录，并在预约队列中实时展示。

## 10. 演示 7：风险预警

### 页面位置

`AI Triage / Booking` 页面。

### 操作步骤

1. 在症状框输入高风险症状
2. 点击 `Recommend Department`
3. 查看 risk badge 和 warning 文案

### 推荐输入

```text
I have chest pain and shortness of breath.
```

```text
My blood pressure is 190 and I feel dizzy.
```

```text
I have severe headache and limb weakness.
```

### 预期效果

- risk badge 显示 `High Risk`
- 推荐科室优先包含 `Emergency Department`
- warning 提示用户尽快线下就医或联系急救服务

### 讲解词

风险预警不是诊断，而是课程项目中的安全提示逻辑。系统识别胸痛、呼吸困难、血压危险范围、严重头痛、肢体无力等关键词后，会提高风险等级并推荐急诊优先。

## 11. 演示 8：Appointment Queue 管理与删除

### 页面位置

`AI Triage / Booking` 页面底部右侧 `Appointment Queue / Management`。

### 操作步骤

1. 先提交一条预约
2. 在队列中找到该记录
3. 点击 `Delete`
4. 在浏览器弹窗中确认

### 预期效果

- 队列记录消失
- appointment count 变少
- `data/runtime.json` 中的 appointments 同步更新

### 讲解词

本功能对应预约管理需求。用户不仅能提交预约，也能删除错误或不需要的预约记录。所有修改都通过后端 API 完成。

## 12. 演示 9：Chat History 管理与删除

### 页面位置

`AI Triage / Booking` 页面右侧 `Chat History`。

### 操作步骤

1. 先完成一次 AI Medical Chat
2. 在 `Chat History` 中找到记录
3. 点击 `Delete`
4. 确认删除

### 预期效果

- 该咨询记录消失
- `data/runtime.json` 中的 consultations 同步更新
- 下次刷新页面后，已删除记录不会恢复

### 讲解词

本功能对应咨询历史管理需求。系统会保留最近的 AI 咨询记录，方便回看，也支持删除，体现了基本的数据管理能力。

## 13. 演示 10：后端 API 与数据持久化

### 关键 API

| API | Method | 功能 |
| --- | --- | --- |
| `/api/health` | GET | 查看服务状态、SQL 加载状态、OpenAI 配置状态 |
| `/api/cases` | GET | 病例列表、搜索、筛选、分页 |
| `/api/stats` | GET | Dashboard 统计数据 |
| `/api/reload` | POST | 重新读取 SQL 病例数据 |
| `/api/ai/triage` | POST | AI 分诊、风险等级、推荐医生 |
| `/api/ai/consult` | POST | AI 医疗问答并保存咨询记录 |
| `/api/consultations` | GET | 获取咨询历史 |
| `/api/consultations/:id` | DELETE | 删除咨询历史 |
| `/api/appointments` | GET | 获取预约队列 |
| `/api/appointments` | POST | 提交预约 |
| `/api/appointments/:id` | DELETE | 删除预约 |

### 数据文件

| 文件 | 作用 |
| --- | --- |
| `data/medicalinfo.sql` | 原始医疗病例 SQL 数据 |
| `data/sql-english.mjs` | SQL 中文字段转英文、医生名转拼音 |
| `data/medical-knowledge.mjs` | 分诊知识库、关键词、科室规则、风险规则 |
| `data/openai-consult.mjs` | OpenAI 问答封装和规则兜底 |
| `data/runtime.json` | 保存预约记录和咨询历史 |
| `server.mjs` | Node.js 后端 API 服务 |
| `src/main.js` | Vue 前端主逻辑 |
| `src/styles.css` | 页面视觉和表格宽度样式 |

### 讲解词

项目是轻量全栈结构。后端负责读取 SQL、清洗英文显示、计算统计、执行分诊和保存历史；前端负责展示图表、表格、聊天、预约和管理界面。运行时数据保存在 `runtime.json`，便于课堂演示。

## 14. PPT 截图清单

建议 PPT 至少包含以下截图：

1. 终端启动成功截图，显示 `Loaded 345 cases`
2. Dashboard 全屏截图
3. Dashboard 中某个图表特写
4. Case Table 筛选前截图
5. Case Table 筛选后截图
6. Case Table 横向滚动到 Doctor / Hospital / Department 的截图
7. AI Chat 输入问题和 AI 回复截图
8. AI Triage Result 截图
9. Recommended Doctors 数据库医生推荐截图
10. Appointment form 填写截图
11. Appointment Queue 成功提交截图
12. Delete appointment 前后对比截图
13. Chat History 删除前后对比截图
14. `runtime.json` 或后端 API 架构说明截图

## 15. 演示前检查清单

演示前建议确认：

- `data/medicalinfo.sql` 存在
- 启动后终端显示 `Loaded 345 cases`
- 浏览器打开的是当前端口，例如 `http://localhost:5173`
- Case Table 中 Doctor、Hospital、Department 都是英文
- AI 推荐医生显示真实医生名，不显示 `Recommended Doctor 1`
- 至少准备 2 条可演示症状输入
- 如需干净演示，可把 `data/runtime.json` 重置为：

```json
{
  "appointments": [],
  "consultations": []
}
```

## 16. 常见问题

### 页面没有数据

检查终端是否显示：

```text
Loaded 345 cases
```

如果没有，说明 SQL 文件没有被正确读取。确认 `data/medicalinfo.sql` 是真实 SQL 文件，并且包含 `INSERT INTO cases`。

### Windows 运行 npm 失败

PowerShell 可以使用：

```powershell
npm.cmd run dev
```

### 端口被占用

Windows：

```powershell
$env:PORT=5174
npm.cmd run dev
```

macOS / Linux：

```bash
PORT=5174 npm run dev
```

### AI Chat 没有 GPT 标识

说明没有配置 OpenAI API key，系统会使用内置规则模板回答，仍然可以完成课堂演示。

### 表格太宽

这是设计效果。表格通过横向滚动条展示长医院名和科室名，避免文字溢出或挤在一起。
