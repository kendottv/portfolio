import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const jsonPath = path.join(__dirname, '..', 'content', 'projects.json')

const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'))
const projects = data.projects
const raw = JSON.stringify(data)

if (!Array.isArray(projects) || projects.length !== 3) {
  console.error('必須剛好有三個作品')
  process.exit(1)
}

const expectedIds = ['starklab', 'trade', 'gccce']
const ids = projects.map(p => p.id)
if (JSON.stringify(ids) !== JSON.stringify(expectedIds)) {
  console.error('作品 id 必須為 starklab, trade, gccce')
  process.exit(1)
}

for (const p of projects) {
  if (!p.zh || !p.en) {
    console.error(`${p.id} 缺少 zh 或 en`)
    process.exit(1)
  }
}

function checkKeys(obj, pathStr = '') {
  if (obj && typeof obj === 'object') {
    for (const k of Object.keys(obj)) {
      const lower = k.toLowerCase()
      if (lower.includes('submission') || lower.includes('paperid') || lower.includes('paper_id') || lower === 'number' || k.includes('編號')) {
        console.error(`禁止的 key 名稱：${pathStr}${k}`)
        process.exit(1)
      }
      checkKeys(obj[k], pathStr + k + '.')
    }
  }
}
checkKeys(data)

if (/投稿編號|Submission|submission|Paper ID|#\d+/.test(raw)) {
  console.error('不得出現投稿編號相關字樣')
  process.exit(1)
}

if (/接受|錄取|Accepted/i.test(raw)) {
  console.error('不得出現接受／錄取／Accepted')
  process.exit(1)
}

if (/IAIT|\b557\b|\bACC\b/.test(raw)) {
  console.error('不得出現 IAIT、557 或獨立 ACC')
  process.exit(1)
}

const gccce = projects.find(p => p.id === 'gccce')
const expectedZhTitle = '自陳依賴上升但未能預測無 AI 輔助之表現：允許使用生成式 AI 之大學課程中學生的依賴與信任'
const expectedEnTitle = "Rising Self-Reported Reliance but No Prediction of Independent Performance: University Students' Reliance on and Trust in Generative AI in a Course Permitting Its Use"
const expectedConferenceZh = 'GCCCE 2027（Global Chinese Conference on Computers in Education）'
const expectedConferenceEn = 'GCCCE 2027 (Global Chinese Conference on Computers in Education)'
const expectedTrack = 'C6 Artificial Intelligence in Education Applications and Practices, Intelligent Learning Environments'

if (gccce.zh.title !== expectedZhTitle || gccce.en.title !== expectedEnTitle) {
  console.error('GCCCE 標題不符')
  process.exit(1)
}
if (gccce.zh.conference !== expectedConferenceZh || gccce.en.conference !== expectedConferenceEn) {
  console.error('會議字串不符')
  process.exit(1)
}
if (gccce.zh.track !== expectedTrack || gccce.en.track !== expectedTrack) {
  console.error('track 字串不符')
  process.exit(1)
}

function hasAuthorsInOrder(text) {
  const a = text.indexOf('Shao-Hsuan Lin')
  const b = text.indexOf('Pei-Yun Yu')
  const c = text.indexOf('Chia-Hao Chiu')
  return a >= 0 && b > a && c > b
}
if (!hasAuthorsInOrder(gccce.zh.authors) || !hasAuthorsInOrder(gccce.en.authors)) {
  console.error('作者必須依序包含 Shao-Hsuan Lin、Pei-Yun Yu、Chia-Hao Chiu')
  process.exit(1)
}
if (!gccce.zh.authors.includes('第一作者') || !gccce.en.authors.includes('First author')) {
  console.error('作者標示不符')
  process.exit(1)
}
if (gccce.zh.status !== '投稿中' || gccce.en.status !== 'Submitted') {
  console.error('狀態必須為投稿中 / Submitted')
  process.exit(1)
}

function isPlaceholder(s) {
  return typeof s === 'string' && (s.startsWith('【待補') || s.startsWith('[TODO'))
}
function isHttps(s) {
  return typeof s === 'string' && /^https:\/\//.test(s)
}
if (!isPlaceholder(gccce.zh.abstract) && !gccce.zh.abstract) {
  console.error('摘要必須是佔位或已填入文字')
  process.exit(1)
}
if (!isPlaceholder(gccce.en.abstract) && !gccce.en.abstract) {
  console.error('摘要必須是佔位或已填入文字')
  process.exit(1)
}
if (!isPlaceholder(gccce.zh.publicLink) && !isHttps(gccce.zh.publicLink)) {
  console.error('publicLink 必須是佔位或 https 網址')
  process.exit(1)
}
if (!isPlaceholder(gccce.en.publicLink) && !isHttps(gccce.en.publicLink)) {
  console.error('publicLink 必須是佔位或 https 網址')
  process.exit(1)
}

const starklab = projects.find(p => p.id === 'starklab')
if (!starklab.links.includes('https://edu.starklab.tw')) {
  console.error('starklab links 必須包含 https://edu.starklab.tw')
  process.exit(1)
}

const trade = projects.find(p => p.id === 'trade')
if (JSON.stringify(trade.links) !== JSON.stringify(['https://github.com/kendottv/trade'])) {
  console.error('trade links 只能是 ["https://github.com/kendottv/trade"]')
  process.exit(1)
}
if (trade.zh.title !== '交易工具（trade-coach／snr_backtest）' || trade.en.title !== 'Trading Tools (trade-coach / snr_backtest)') {
  console.error('交易工具標題不符')
  process.exit(1)
}
if (!trade.en.description.includes('market dashboard')) {
  console.error('英文描述必須包含 market dashboard')
  process.exit(1)
}

console.log('content/projects.json 檢查通過')
