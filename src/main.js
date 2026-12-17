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

const svgFallback = `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#FFFFFF" stroke-width="1.2">
  <line x1="100" y1="18" x2="162" y2="58" />
  <line x1="162" y1="58" x2="148" y2="138" />
  <line x1="148" y1="138" x2="100" y2="182" />
  <line x1="100" y1="182" x2="52" y2="138" />
  <line x1="52" y1="138" x2="38" y2="58" />
  <line x1="38" y1="58" x2="100" y2="18" />
  <line x1="100" y1="18" x2="100" y2="72" stroke="#C6FF00" />
  <line x1="162" y1="58" x2="128" y2="92" />
  <line x1="148" y1="138" x2="128" y2="128" />
  <line x1="52" y1="138" x2="72" y2="128" />
  <line x1="38" y1="58" x2="72" y2="92" />
  <line x1="100" y1="72" x2="128" y2="92" stroke="rgba(255,255,255,0.55)" />
  <line x1="128" y1="92" x2="128" y2="128" />
  <line x1="128" y1="128" x2="100" y2="148" />
  <line x1="100" y1="148" x2="72" y2="128" />
  <line x1="72" y1="128" x2="72" y2="92" />
  <line x1="72" y1="92" x2="100" y2="72" />
  <line x1="100" y1="72" x2="128" y2="128" stroke="#C6FF00" />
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
  requestAnimationFrame(() => {
    updateNavActive()
    if (!reduced) updateScrollAnimations()
  })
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
      html += `<p><strong>${u.status}</strong> <span class="status">${t.status}</span></p>`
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
    const edges = new THREE.EdgesGeometry(geo)
    const pos = edges.attributes.position
    const whitePositions = []
    const limePositions = []
    const limeEdgeSet = new Set([2, 9, 17])

    for (let i = 0; i < pos.count; i += 2) {
      const edgeIdx = i / 2
      const target = limeEdgeSet.has(edgeIdx) ? limePositions : whitePositions
      target.push(
        pos.getX(i), pos.getY(i), pos.getZ(i),
        pos.getX(i + 1), pos.getY(i + 1), pos.getZ(i + 1)
      )
    }

    const whiteGeo = new THREE.BufferGeometry()
    whiteGeo.setAttribute('position', new THREE.Float32BufferAttribute(whitePositions, 3))
    const whiteMat = new THREE.LineBasicMaterial({ color: 0xffffff })
    const whiteLines = new THREE.LineSegments(whiteGeo, whiteMat)

    const limeGeo = new THREE.BufferGeometry()
    limeGeo.setAttribute('position', new THREE.Float32BufferAttribute(limePositions, 3))
    const limeMat = new THREE.LineBasicMaterial({ color: 0xC6FF00 })
    const limeLines = new THREE.LineSegments(limeGeo, limeMat)

    const group = new THREE.Group()
    group.add(whiteLines)
    group.add(limeLines)
    scene.add(group)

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
      group.rotation.y += 0.004
      group.rotation.x += 0.0015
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

function updateNavActive() {
  const scrollMid = window.scrollY + window.innerHeight * 0.35
  let currentId = 'hero'
  document.querySelectorAll('.section').forEach(sec => {
    const top = getLayoutTop(sec)
    if (top <= scrollMid) currentId = sec.id
  })
  document.querySelectorAll('nav a').forEach(a => {
    a.classList.remove('active')
    const href = a.getAttribute('href').slice(1)
    if (href === currentId || (href === 'projects' && ['starklab', 'trade', 'gccce'].includes(currentId))) {
      a.classList.add('active')
    }
  })
}

function updateScrollAnimations() {
  if (reduced) return
  const sections = document.querySelectorAll('.section')
  const vh = window.innerHeight
  const scrollY = window.scrollY
  const persp = Math.round(vh * 1.15)

  sections.forEach(sec => {
    const layoutTop = getLayoutTop(sec)
    const h = sec.offsetHeight || vh
    const layoutBottom = layoutTop + h

    if (layoutBottom <= scrollY + 2) {
      sec.style.visibility = 'hidden'
      sec.style.opacity = '0'
      sec.style.transform = 'none'
      sec.style.zIndex = '0'
      return
    }
    if (layoutTop >= scrollY + vh - 2) {
      sec.style.visibility = 'hidden'
      sec.style.opacity = '0'
      sec.style.transform = 'none'
      sec.style.zIndex = '0'
      return
    }

    sec.style.visibility = 'visible'
    sec.style.opacity = '1'

    const rel = layoutTop - scrollY
    const progress = -rel / vh

    let angle = 0
    let originY = '50%'
    let z = 2

    if (progress >= 0 && progress <= 1.05) {
      const pivot = Math.max(0, Math.min(h, -rel))
      originY = pivot + 'px'
      angle = -Math.min(52, progress * 60)
      z = 1
    } else if (progress < 0 && progress > -1.05) {
      originY = '0px'
      angle = -Math.min(52, -progress * 60)
      z = 3
    }

    sec.style.transformOrigin = 'center ' + originY
    sec.style.zIndex = String(z)
    sec.style.transform = `perspective(${persp}px) rotateX(${angle.toFixed(2)}deg)`
  })
}

let ticking = false
function onScroll() {
  if (!ticking) {
    requestAnimationFrame(() => {
      updateNavActive()
      if (!reduced) updateScrollAnimations()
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
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
  updateNavActive()
  if (!reduced) {
    updateScrollAnimations()
  } else {
    document.querySelectorAll('.section').forEach(s => {
      s.style.opacity = '1'
      s.style.transform = 'none'
      s.style.visibility = 'visible'
      s.style.zIndex = '1'
    })
  }
})
