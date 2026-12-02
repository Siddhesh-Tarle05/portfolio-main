import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'

const projects = [
  {
    name: 'GraphSentinel',
    subtitle: 'Financial fraud ring detection',
    description: 'A hackathon-built platform that uses graph neural networks to flag suspicious transaction networks and shows live analysis progress in a fraud dashboard.',
    technologies: ['FastAPI', 'Graph Neural Networks', 'Socket.IO'],
    asset: 'graphsentinel',
  },
  {
    name: 'CodeSpace',
    subtitle: 'AI-assisted cloud development',
    description: 'A browser-based coding platform that provisions isolated Kubernetes workspaces and supports real-time collaboration and AI-assisted code generation.',
    technologies: ['Kubernetes', 'RabbitMQ', 'LangChain', 'Mistral AI'],
    asset: 'codespace',
  },
  {
    name: 'Memora',
    subtitle: 'Save, organize, and find content',
    description: 'Save pages, YouTube videos, and social posts through a Chrome extension, then find them again with semantic search powered by ChromaDB.',
    technologies: ['Chrome Extension', 'ChromaDB', 'Semantic Search'],
    asset: 'memora',
  },
]

const mediaPath = import.meta.env.BASE_URL + 'projects/'

export default function Projects() {
  const [centerIndex, setCenterIndex] = useState(0)
  const trackRef = useRef(null)
  const pendingSlide = useRef(null)
  const activeRef = useRef(null)
  const touchStart = useRef(null)
  const wheelTime = useRef(0)
  const visibleCards = useRef(new Set())

  function stop() {
    const video = activeRef.current
    if (!video) return
    activeRef.current = null
    video.pause()
    if (video.readyState > 0) video.currentTime = 0
    const button = video.closest('button')
    button.dataset.playing = 'false'
    button.setAttribute('aria-pressed', 'false')
  }

  function play(button, asset) {
    if (!visibleCards.current.has(button.closest('li'))) return

    const video = button.querySelector('video')
    if (activeRef.current === video) return

    stop()
    activeRef.current = video
    if (!video.firstElementChild) {
      for (const [extension, type] of [['webm', 'video/webm'], ['mp4', 'video/mp4']]) {
        const source = document.createElement('source')
        source.src = mediaPath + asset + '.' + extension
        source.type = type
        video.append(source)
      }
      video.load()
    }
    video.muted = true
    video.play().catch(() => {
      if (activeRef.current === video && video.paused) stop()
    })
  }

  function move(direction) {
    if (window.matchMedia('(min-width: 621px)').matches) {
      stop()
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const previews = Array.from(trackRef.current.querySelectorAll('.project-preview'))
        pendingSlide.current = {
          direction,
          positions: previews.map(preview => [preview, preview.getBoundingClientRect()]),
        }
      }
      setCenterIndex(index => (index + direction + projects.length) % projects.length)
      return
    }

    const track = trackRef.current
    const cards = Array.from(track.children)
    const center = track.scrollLeft + track.clientWidth / 2
    const centers = cards.map(card => card.offsetLeft + card.offsetWidth / 2)
    const current = centers.reduce((nearest, position, index) =>
      Math.abs(position - center) < Math.abs(centers[nearest] - center) ? index : nearest, 0)
    const next = (current + direction + cards.length) % cards.length

    stop()
    track.scrollTo({
      left: centers[next] - track.clientWidth / 2,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

  useLayoutEffect(() => {
    const slide = pendingSlide.current
    pendingSlide.current = null
    if (!slide) return

    for (const [preview] of slide.positions) {
      for (const animation of preview.getAnimations()) {
        if (animation.id === 'project-slide') animation.cancel()
      }
    }
    const trackWidth = trackRef.current.clientWidth
    const positions = slide.positions.map(([preview, before]) => [preview, before, preview.getBoundingClientRect()])
    for (const [preview, before, after] of positions) {
      const distance = before.left - after.left
      const wraps = Math.abs(distance) > trackWidth * 0.5
      const x = wraps ? slide.direction * after.width * 0.8 : distance
      const y = wraps ? 0 : before.top - after.top
      const scale = wraps ? 'scale(1)' : 'scale(' + before.width / after.width + ', ' + before.height / after.height + ')'
      const animation = preview.animate([
        { transform: 'translate(' + x + 'px, ' + y + 'px) ' + scale, opacity: wraps ? 0 : 1 },
        { transform: 'none', opacity: 1 },
      ], { duration: 520, easing: 'cubic-bezier(.2,.7,.2,1)' })
      animation.id = 'project-slide'
    }
  }, [centerIndex])

  useEffect(() => {
    const track = trackRef.current
    const cards = Array.from(track.children)
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const compact = window.matchMedia('(max-width: 620px)')
    const previews = [...track.querySelectorAll('.project-preview')]
    let frame = 0
    let width = 0
    let geometry = []

    function measureCurve() {
      if (!compact.matches) return
      width = track.clientWidth
      geometry = cards.map(card => {
        const cardWidth = card.offsetWidth
        return { card, cardWidth, center: card.offsetLeft + cardWidth / 2 }
      })
      scheduleCurve()
    }

    function updateCurve() {
      frame = 0
      if (!compact.matches || !width) return
      const center = track.scrollLeft + width / 2
      for (const { card, cardWidth, center: cardCenter } of geometry) {
        const offset = (cardCenter - center) / cardWidth
        card.toggleAttribute('data-near-center', Math.abs(offset) < 0.5)
        const tilt = motion.matches ? 0 : Math.max(-1, Math.min(1, offset))
        card.style.setProperty('--tape-blur', `${Math.min(1, Math.abs(offset)) * 2}px`)
        card.style.setProperty('--tape-angle', `${-tilt * 27}deg`)
        card.style.setProperty('--tape-lift', `${-Math.abs(tilt) * 0.9}rem`)
        card.style.setProperty('--tape-slant', `${tilt * 4}deg`)
      }
    }

    function scheduleCurve() {
      if (compact.matches && !frame) frame = requestAnimationFrame(updateCurve)
    }

    function motionChanged() {
      if (motion.matches) stop()
      scheduleCurve()
    }

    function visibilityChanged() {
      if (document.hidden) stop()
    }

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= 0.35) {
          visibleCards.current.add(entry.target)
        } else {
          visibleCards.current.delete(entry.target)
          if (entry.target.contains(activeRef.current)) stop()
        }
      }
    }, { threshold: 0.35 })
    for (const card of cards) observer.observe(card)

    const resize = new ResizeObserver(measureCurve)
    resize.observe(track)
    track.addEventListener('scroll', scheduleCurve, { passive: true })
    motion.addEventListener('change', motionChanged)
    document.addEventListener('visibilitychange', visibilityChanged)
    measureCurve()

    return () => {
      stop()
      cancelAnimationFrame(frame)
      for (const preview of previews) {
        for (const animation of preview.getAnimations()) {
          if (animation.id === 'project-slide') animation.cancel()
        }
      }
      observer.disconnect()
      resize.disconnect()
      track.removeEventListener('scroll', scheduleCurve)
      motion.removeEventListener('change', motionChanged)
      document.removeEventListener('visibilitychange', visibilityChanged)
    }
  }, [])

  return (
    <section className="section projects" id="projects" aria-labelledby="projects-title">
      <svg width="0" height="0" aria-hidden="true" className="tape-filters">
        <defs>
          {['left', 'right'].map(side => (
            <filter key={side} id={`tape-${side}`} x="0" y="0" width="1" height="1"
              primitiveUnits="objectBoundingBox" colorInterpolationFilters="sRGB">
              <feImage href={mediaPath + 'tape-' + side + '.png'} width="1" height="1"
                preserveAspectRatio="none" result="curve" />
              <feDisplacementMap in="SourceGraphic" in2="curve" scale=".52"
                xChannelSelector="R" yChannelSelector="G" />
            </filter>
          ))}
        </defs>
      </svg>
      <div className="projects-heading">
        <h2 id="projects-title">Projects</h2>
        <div className="tape-controls" aria-label="Browse projects">
          <button type="button" aria-controls="project-tape" onClick={() => move(-1)}>Previous</button>
          <button type="button" aria-controls="project-tape" onClick={() => move(1)}>Next</button>
        </div>
      </div>
      <ul className="project-tape" id="project-tape" ref={trackRef} tabIndex={0}
        aria-label="Project previews"
        onWheel={event => {
          if (!window.matchMedia('(min-width: 621px)').matches) return
          const horizontal = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX
          if (Math.abs(horizontal) < 4 || (!event.shiftKey && Math.abs(horizontal) < Math.abs(event.deltaY))) return
          const now = performance.now()
          const idle = now - wheelTime.current > 170
          wheelTime.current = now
          if (idle) move(Math.sign(horizontal))
        }}
        onTouchStart={event => {
          const track = event.currentTarget
          const touch = event.touches[0]
          touchStart.current = event.touches.length === 1 ? {
            x: touch.clientX, y: touch.clientY,
            atStart: track.scrollLeft < 2,
            atEnd: track.scrollWidth - track.clientWidth - track.scrollLeft < 2,
          } : null
        }}
        onTouchCancel={() => { touchStart.current = null }}
        onTouchEnd={event => {
          const start = touchStart.current
          touchStart.current = null
          if (!start || event.touches.length) return
          const touch = event.changedTouches[0]
          const delta = start.x - touch.clientX
          if (Math.abs(delta) < 40 || Math.abs(delta) < Math.abs(start.y - touch.clientY)) return
          if (window.matchMedia('(min-width: 621px)').matches ||
            (delta > 0 && start.atEnd) || (delta < 0 && start.atStart)) move(Math.sign(delta))
        }}
        onKeyDown={event => {
          if (event.target !== event.currentTarget) return
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
          event.preventDefault()
          move(event.key === 'ArrowLeft' ? -1 : 1)
        }}>
        {projects.map(({ name, subtitle, description, technologies, asset }, index) => {
          const position = (index - centerIndex + projects.length) % projects.length
          const slot = ['center', 'right', 'left'][position]
          const poster = mediaPath + asset + '.webp'
          return (
            <li className="project-item" data-project={asset} data-slot={slot} key={asset}>
              <article className="project-card"
                onPointerEnter={event => {
                  if (event.pointerType !== 'mouse' ||
                    !window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
                  play(event.currentTarget.querySelector('button'), asset)
                }}
                onPointerLeave={event => {
                  if (event.pointerType === 'mouse' && event.currentTarget.contains(activeRef.current)) stop()
                }}>
                <button className="project-preview" type="button"
                  aria-label={name + ' video preview'} aria-pressed="false"
                  onClick={event => {
                    const button = event.currentTarget
                    if (button.contains(activeRef.current)) stop()
                    else play(button, asset)
                  }}>
                  <img src={poster} loading="lazy" decoding="async" alt="" width="960" height="540"
                    srcSet={mediaPath + asset + '-480.webp 480w, ' + mediaPath + asset + '-720.webp 720w, ' + poster + ' 960w'}
                    sizes={slot === 'center' ? 'auto, (max-width: 620px) 87vw, 38vw' : 'auto, (max-width: 620px) 87vw, 31vw'} />
                  <video preload="none" muted loop playsInline aria-hidden="true"
                    onPlaying={event => {
                      const video = event.currentTarget
                      if (activeRef.current !== video || video.paused) return
                      const button = video.closest('button')
                      button.dataset.playing = 'true'
                      button.setAttribute('aria-pressed', 'true')
                    }} />
                </button>
                <div className="project-caption">
                  <h3>{name}</h3>
                  <p className="project-subtitle">{subtitle}</p>
                  <p className="project-description">{description}</p>
                  <ul className="project-technologies" aria-label="Technologies">
                    {technologies.map(technology => <li key={technology}>{technology}</li>)}
                  </ul>
                </div>
              </article>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
