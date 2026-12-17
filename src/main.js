import * as THREE from 'three'
import projectsData from '../content/projects.json'

const ui = {
  zh: {
    navHome: '首頁',
    navProjects: '作品',
    navEnd: '結尾',
    lang: 'EN',
    endText: '感謝觀看這些作品。',
    labelStarklab: 'StarkLab',
    labelTrade: '交易工具',
    labelGccce: 'GCCCE 2027 論文',
    authors: '作者',
    conference: '會議',
    track: 'Track',
    status: '狀態',
    abstract: '摘要',
    publicLink: '公開連結'
  },
  en: {
    navHome: 'Home',
    navProjects: 'Projects',
    navEnd: 'End',
    lang: '中',
    endText: 'Thank you for exploring these works.',
    labelStarklab: 'StarkLab',
    labelTrade: 'Trading Tools',
    labelGccce: 'GCCCE 2027 Paper',
    authors: 'Authors',
    conference: 'Conference',
    track: 'Track',
    status: 'Status',
    abstract: 'Abstract',
    publicLink: 'Public link'
  }
}

let currentLang = 'zh'
try {
  currentLang = localStorage.getItem('lang') || 'zh'
} catch (e) {
  currentLang = 'zh'
}

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const svgFallback = `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#222" stroke-width="1.2">
  <line x1="100" y1="18" x2="162" y2="58" />
  <line x1="162" y1="58" x2="148" y2="138" />
  <line x1="148" y1="138" x2="100" y2="182" />
  <line x1="100" y1="182" x2="52" y2="138" />
  <line x1="52" y1="138" x2="38" y2="58" />
  <line x1="38" y1="58" x2="100" y2="18" />
  <line x1="100" y1="18" x2="100" y2="72" />
  <line x1="162" y1="58" x2="128" y2="92" />
  <line x1="148" y1="138" x2="128" y2="128" />
  <line x1="52" y1="138" x2="72" y2="128" />
  <line x1="38" y1="58" x2="72" y2="92" />
  <line x1="100" y1="72" x2="128" y2="92" />
  <line x1="128" y1="92" x2="128" y2="128" />
  <line x1="128" y1="128" x2="100" y2="148" />
  <line x1="100" y1="148" x2="72" y2="128" />
  <line x1="72" y1="128" x2="72" y2="92" />
  <line x1="72" y1="92" x2="100" y2="72" />
  <line x1="100" y1="72" x2="128" y2="128" />
  <line x1="128" y1="92" x2="72" y2="128" />
  <line x1="72" y1="92" x2="128" y2="128" />
  <line x1="100" y1="148" x2="100" y2="182" />
  <line x1="128" y1="92" x2="162" y2="58" />
  <line x1="72" y1="92" x2="38" y2="58" />
  <line x1="128" y1="128" x2="148" y2="138" />
  <line x1="72" y1="128" x2="52" y2="138" />
</svg>`

function isPlaceholder(s) {
  return typeof s === 'string' && (s.startsWith('【待補') || s.startsWith('[TODO'))
}

function getLayoutTop(el) {
  let top = 0
  let node = el
  while (node) {
    top += node.offsetTop
    node = node.offsetParent
  }
  return top
}

function setLang(lang) {
  currentLang = lang
  try {
    localStorage.setItem('lang', lang)
  } catch (e) {}
  document.documentElement.lang = lang === 'zh' ? 'zh-TW' : 'en'
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n
    if (ui[lang][key]) el.textContent = ui[lang][key]
  })
  const toggle = document.getElementById('lang-toggle')
  if (toggle) toggle.textContent = ui[lang].lang
  renderProjects()
  if (!reduced) requestAnimationFrame(updateScrollAnimations)
}

function renderProjects() {
  const container = document.getElementById('projects')
  container.innerHTML = ''
  const lang = currentLang === 'zh' ? 'zh' : 'en'
  const u = ui[lang]
  projectsData.projects.forEach(p => {
    const section = document.createElement('section')
    section.className = 'section project'
    section.id = p.id
    const t = p[lang]
    let label = ''
    if (p.id === 'starklab') label = u.labelStarklab
    else if (p.id === 'trade') label = u.labelTrade
    else if (p.id === 'gccce') label = u.labelGccce
    let html = `<p class="section-label">${label}</p><h2>${t.title}</h2>`
    if (p.id === 'gccce') {
      html += `<p><strong>${u.authors}</strong> ${t.authors}</p>`
      html += `<p><strong>${u.conference}</strong> ${t.conference}</p>`
      html += `<p><strong>${u.track}</strong> ${t.track}</p>`
      html += `<p><strong>${u.status}</strong> ${t.status}</p>`
      html += `<p><strong>${u.abstract}</strong></p>`
      html += isPlaceholder(t.abstract)
        ? `<p class="placeholder">${t.abstract}</p>`
        : `<p>${t.abstract}</p>`
      html += `<p><strong>${u.publicLink}</strong></p>`
      if (isPlaceholder(t.publicLink)) {
        html += `<p class="placeholder">${t.publicLink}</p>`
      } else if (/^https?:\/\//.test(t.publicLink)) {
        html += `<p><a class="external" href="${t.publicLink}" target="_blank" rel="noopener">${t.publicLink}</a></p>`
      } else {
        html += `<p>${t.publicLink}</p>`
      }
    } else {
      html += `<p>${t.description}</p>`
      if (p.links && p.links.length) {
        html += `<p><a class="external" href="${p.links[0]}" target="_blank" rel="noopener">${p.links[0]}</a></p>`
      }
    }
    section.innerHTML = html
    container.appendChild(section)
  })
}

let animId = null
let heroVisible = true

function initVisual() {
  const container = document.getElementById('visual')
  if (reduced) {
    container.innerHTML = svgFallback
    return
  }
  const testCanvas = document.createElement('canvas')
  const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl')
  if (!gl) {
    container.innerHTML = svgFallback
    return
  }
  try {
    const canvas = document.createElement('canvas')
    container.appendChild(canvas)
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
    camera.position.z = 3.6
    const geo = new THREE.IcosahedronGeometry(1.15, 0)
    const mat = new THREE.MeshBasicMaterial({ color: 0x222222, wireframe: true })
    const mesh = new THREE.Mesh(geo, mat)
    scene.add(mesh)
    const isMobile = window.innerWidth < 768
    renderer.setPixelRatio(isMobile ? 1 : Math.min(window.devicePixelRatio, 2))
    function resize() {
      const w = container.clientWidth || 300
      const h = container.clientHeight || 300
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    window.addEventListener('resize', resize)
    function animate() {
      animId = requestAnimationFrame(animate)
      if (document.hidden || !heroVisible) return
      mesh.rotation.y += 0.004
      mesh.rotation.x += 0.0015
      renderer.render(scene, camera)
    }
    animate()
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && animId) cancelAnimationFrame(animId)
      else if (!document.hidden) animate()
    })
    const io = new IntersectionObserver(entries => {
      heroVisible = entries[0].isIntersecting
    }, { threshold: 0.1 })
    io.observe(document.getElementById('hero'))
  } catch (e) {
    if (container.querySelector('canvas')) container.querySelector('canvas').remove()
    container.innerHTML = svgFallback
  }
}

function updateScrollAnimations() {
  if (reduced) return
  const sections = document.querySelectorAll('.section')
  const vh = window.innerHeight
  const scrollY = window.scrollY
  sections.forEach(sec => {
    const layoutTop = getLayoutTop(sec)
    const layoutBottom = layoutTop + sec.offsetHeight
    if (layoutBottom <= scrollY + 2) {
      sec.style.opacity = '0'
      sec.style.visibility = 'hidden'
      sec.style.transform = 'none'
      return
    }
    if (layoutTop >= scrollY + vh - 2) {
      sec.style.opacity = '0'
      sec.style.visibility = 'hidden'
      sec.style.transform = 'none'
      return
    }
    sec.style.visibility = 'visible'
    const center = layoutTop + sec.offsetHeight / 2 - scrollY
    const dist = Math.abs(center - vh / 2)
    const maxDist = vh * 0.8
    const p = Math.max(0, Math.min(1, 1 - dist / maxDist))
    sec.style.opacity = String(0.25 + 0.75 * p)
    // 離開時往上移，避免底部因正向 translateY 露出到下一段
    sec.style.transform = `translateY(${(p - 1) * 32}px) scale(${0.94 + 0.06 * p})`
  })
}

let ticking = false
function onScroll() {
  if (reduced) return
  if (!ticking) {
    requestAnimationFrame(() => {
      updateScrollAnimations()
      ticking = false
    })
    ticking = true
  }
}

function setupNav() {
  document.querySelectorAll('nav a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault()
      const id = a.getAttribute('href').slice(1)
      const target = document.getElementById(id)
      if (!target) return
      const top = getLayoutTop(target)
      const html = document.documentElement
      html.style.scrollSnapType = 'none'
      window.scrollTo({
        top: Math.max(0, top),
        behavior: reduced ? 'auto' : 'smooth'
      })
      const restore = () => {
        html.style.scrollSnapType = ''
      }
      if (reduced) {
        restore()
        return
      }
      let stable = 0
      let lastY = window.scrollY
      const check = () => {
        const y = window.scrollY
        if (Math.abs(y - lastY) < 1) {
          stable++
          if (stable >= 3) {
            restore()
            return
          }
        } else {
          stable = 0
        }
        lastY = y
        setTimeout(check, 40)
      }
      setTimeout(check, 60)
    })
  })
}

document.addEventListener('DOMContentLoaded', () => {
  setLang(currentLang)
  initVisual()
  const toggle = document.getElementById('lang-toggle')
  if (toggle) {
    toggle.addEventListener('click', () => {
      setLang(currentLang === 'zh' ? 'en' : 'zh')
    })
  }
  setupNav()
  if (!reduced) {
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    updateScrollAnimations()
  } else {
    document.querySelectorAll('.section').forEach(s => {
      s.style.opacity = '1'
      s.style.transform = 'none'
      s.style.visibility = 'visible'
    })
  }
})
