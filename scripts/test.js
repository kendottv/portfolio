import fs from 'fs'
import path from 'path'
import { execSync } from 'child_process'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')

console.log('執行 build...')
execSync('npm run build', { cwd: root, stdio: 'inherit' })

const dist = path.join(root, 'dist')
const indexPath = path.join(dist, 'index.html')
if (!fs.existsSync(indexPath)) {
  console.error('dist/index.html 不存在')
  process.exit(1)
}

const indexHtml = fs.readFileSync(indexPath, 'utf8')
if (!indexHtml.includes('id="lang-toggle"')) {
  console.error('dist/index.html 缺少 id="lang-toggle"')
  process.exit(1)
}
if (!/<html[^>]*lang=["']zh-TW["']/.test(indexHtml)) {
  console.error('dist/index.html 缺少 lang="zh-TW"')
  process.exit(1)
}
if (!indexHtml.includes('SCROLL TO EXPLORE THE FRAMES')) {
  console.error('缺少 SCROLL TO EXPLORE THE FRAMES')
  process.exit(1)
}
if (!indexHtml.includes('KENDO')) {
  console.error('缺少 KENDO')
  process.exit(1)
}
if (/<canvas[\s>]/.test(indexHtml)) {
  console.error('index.html 不應包含 <canvas>')
  process.exit(1)
}

function walk(dir, cb, skipDirs = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skipDirs.includes(entry.name)) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, cb, skipDirs)
    else cb(full)
  }
}

const photoExt = /\.(jpg|jpeg|png|heic|webp|gif|avif|tif|tiff|bmp)$/i
const emojiRe = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u
const secretRe = /(sk-[A-Za-z0-9]{20,}|api_key\s*[:=]|apikey\s*[:=]|OPENAI_API_KEY)/i
const relPathRe = /(src|href)="\/(?!\/)|url\(\/(?!\/)/

function checkTextFiles(base, isDist = false) {
  walk(base, (file) => {
    const ext = path.extname(file).toLowerCase()
    if (photoExt.test(file)) {
      console.error('發現照片檔：' + file)
      process.exit(1)
    }
    if (['.html', '.js', '.css', '.json', '.md', '.yml', '.yaml'].includes(ext)) {
      if (file.endsWith('scripts/test.js') || file.endsWith('scripts\\test.js')) return
      const text = fs.readFileSync(file, 'utf8')
      if (emojiRe.test(text)) {
        console.error('發現 emoji：' + file)
        process.exit(1)
      }
      if (secretRe.test(text)) {
        console.error('發現疑似金鑰字樣：' + file)
        process.exit(1)
      }
      if (isDist && ['.html', '.css', '.js'].includes(ext) && relPathRe.test(text)) {
        console.error('發現以單一斜線開頭的本地資源路徑：' + file)
        process.exit(1)
      }
    }
  }, isDist ? [] : ['node_modules', '.git', 'dist'])
}

checkTextFiles(root, false)
checkTextFiles(dist, true)

function parseOnTriggers(yml) {
  const lines = yml.split(/\r?\n/)
  let inOn = false
  let onIndent = -1
  const triggers = []
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const indent = line.match(/^ */)[0].length
    if (!inOn && /^on\s*:/.test(trimmed)) {
      inOn = true
      onIndent = indent
      const after = trimmed.replace(/^on\s*:\s*/, '')
      if (after) {
        if (after.startsWith('[') && after.endsWith(']')) {
          after.slice(1, -1).split(',').forEach(s => triggers.push(s.trim()))
        } else {
          triggers.push(after)
        }
      }
      continue
    }
    if (inOn) {
      if (indent <= onIndent && trimmed) {
        break
      }
      if (indent > onIndent) {
        const key = trimmed.split(':')[0].trim()
        if (key && !key.startsWith('-')) triggers.push(key)
        else if (trimmed.startsWith('-')) triggers.push(trimmed.slice(1).trim())
      }
    }
  }
  return triggers.filter(Boolean)
}

const wfDir = path.join(root, '.github', 'workflows')
if (fs.existsSync(wfDir)) {
  walk(wfDir, (file) => {
    if (file.endsWith('.yml') || file.endsWith('.yaml')) {
      const content = fs.readFileSync(file, 'utf8')
      const triggers = parseOnTriggers(content)
      const only = triggers.length === 1 && triggers[0] === 'workflow_dispatch'
      if (!only) {
        console.error('workflow 觸發條件必須只有 workflow_dispatch：' + file + ' → ' + JSON.stringify(triggers))
        process.exit(1)
      }
    }
  })
}

function checkAllowedColors() {
  const files = [
    path.join(root, 'src', 'style.css'),
    path.join(root, 'src', 'main.js')
  ]
  const colorRe = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]+\)|0x[0-9a-fA-F]{3,8}\b/g
  const isAllowed = (raw) => {
    const s = raw.trim()
    if (/^#(?:000000|000|ffffff|fff|c6ff00)$/i.test(s)) return true
    if (/^rgba?\(\s*(?:0\s*,\s*0\s*,\s*0|255\s*,\s*255\s*,\s*255|198\s*,\s*255\s*,\s*0)\s*(?:,\s*[\d.]+\s*)?\)$/i.test(s)) return true
    if (/^0x(?:0+|f+|c6ff00)$/i.test(s)) return true
    return false
  }
  for (const file of files) {
    if (!fs.existsSync(file)) continue
    const text = fs.readFileSync(file, 'utf8')
    const matches = text.match(colorRe) || []
    for (const m of matches) {
      if (!isAllowed(m)) {
        console.error('不允許的顏色：' + m + ' 於 ' + file)
        process.exit(1)
      }
    }
  }
  console.log('顏色檢查通過（僅黑／白／萊姆綠）')
}

checkAllowedColors()

console.log('所有自動檢查通過')
