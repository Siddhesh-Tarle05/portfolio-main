import React, { useEffect, useRef } from 'react'

const projects = [
  {
    name: 'GraphSentinel',
    subtitle: 'Financial fraud ring detection',
    description: 'A hackathon-built platform that uses graph neural networks to flag suspicious transaction networks and shows live analysis progress in a fraud dashboard.',
    technologies: [
      ['MongoDB', 'mongodb.svg'], ['Express.js', 'express.svg'], ['React', 'react.svg'], ['Node.js', 'nodejs.svg'],
      ['FastAPI', 'fastapi.svg'], ['Graph Neural Networks'], ['Socket.IO', 'socketio.svg'],
    ],
    repository: 'https://github.com/rahulkate173/Webapp-graphSentinel',
    asset: 'graphsentinel',
  },
  {
    name: 'CodeSpace',
    subtitle: 'AI-assisted cloud development',
    description: 'A browser-based coding platform that provisions isolated Kubernetes workspaces and supports real-time collaboration and AI-assisted code generation.',
    technologies: [['Kubernetes', 'kubernetes.svg'], ['RabbitMQ', 'rabbitmq.svg'], ['LangChain', 'langchain.svg'], ['Mistral AI', 'mistralai.svg']],
    repository: 'https://github.com/Siddhesh-Tarle05/codeSpace',
    asset: 'codespace',
  },
  {
    name: 'Memora',
    subtitle: 'Save, organize, and find content',
    description: 'Save pages, YouTube videos, and social posts through a Chrome extension, then find them again with semantic search powered by ChromaDB.',
    technologies: [['Chrome Extension', 'chrome.svg'], ['ChromaDB', 'chroma.svg'], ['Semantic Search']],
    repository: 'https://github.com/Siddhesh-Tarle05/Memora',
    asset: 'memora',
  },
]

const mediaPath = import.meta.env.BASE_URL + 'projects/'
const logoPath = import.meta.env.BASE_URL + 'skills/'
const stackQuery = '(min-width: 1000px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)'
const number = index => String(index + 1).padStart(2, '0')

function ProjectCard({ project, index, play, stop, playing }) {
  const { name, subtitle, description, technologies, asset, repository, demo } = project
  const poster = mediaPath + asset + '.webp'
  return (
    <article className="project-card" aria-labelledby={asset + '-title'} style={{ '--project-index': index }}>
      <div className="project-copy">
        <span className="project-number" aria-hidden="true">{number(index)}</span>
        <p className="label project-category">{subtitle}</p>
        <h3 id={asset + '-title'}>{name}</h3>
        <p className="project-description">{description}</p>
        <ul className="project-technologies" aria-label="Technologies">
          {technologies.map(([label, logo]) => (
            <li key={label}>
              {logo && <img src={logoPath + logo} alt="" width="18" height="18" loading="lazy" decoding="async" />}
              {label}
            </li>
          ))}
        </ul>
        {(repository || demo) && (
          <div className="project-links">
            {repository && <a href={repository}>GitHub repository</a>}
            {demo && <a href={demo}>Live demo</a>}
          </div>
        )}
      </div>
      <div className="project-media">
        <button className="project-preview" type="button" aria-label={name + ' video preview'} aria-pressed="false"
          onPointerEnter={event => {
            if (event.pointerType === 'mouse' &&
              window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
              play(event.currentTarget, asset, index)
            }
          }}
          onPointerLeave={event => {
            if (event.pointerType === 'mouse' && playing.current?.button === event.currentTarget) stop()
          }}
          onClick={event => {
            if (playing.current?.button === event.currentTarget) stop()
            else play(event.currentTarget, asset, index)
          }}>
          <img src={poster} loading="lazy" decoding="async" alt="" width="960" height="540"
            srcSet={mediaPath + asset + '-480.webp 480w, ' + mediaPath + asset + '-720.webp 720w, ' + poster + ' 960w'}
            sizes="auto, (max-width: 760px) 84vw, min(52vw, 48rem)" />
          <video preload="none" muted loop playsInline aria-hidden="true" onPlaying={event => {
            const video = event.currentTarget
            if (playing.current?.video !== video || video.paused) return
            const { button } = playing.current
            button.dataset.playing = 'true'
            button.setAttribute('aria-pressed', 'true')
          }} />
        </button>
      </div>
    </article>
  )
}

export default function Projects() {
  const rootRef = useRef(null)
  const progressRef = useRef(null)
  const activeIndex = useRef(0)
  const playing = useRef(null)
  const visible = useRef(new Set())

  function stop() {
    const current = playing.current
    if (!current) return
    playing.current = null
    const { button, video } = current
    video.pause()
    if (video.readyState > 0) video.currentTime = 0
    button.dataset.playing = 'false'
    button.setAttribute('aria-pressed', 'false')
  }

  function play(button, asset, index) {
    if (!visible.current.has(button) ||
      (window.matchMedia(stackQuery).matches && index < activeIndex.current) ||
      playing.current?.button === button) return

    stop()
    const video = button.querySelector('video')
    playing.current = { button, video, index }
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
      if (playing.current?.video === video && video.paused) stop()
    })
  }

  useEffect(() => {
    const root = rootRef.current
    const cards = [...root.querySelectorAll('.project-card')]
    const markers = [...root.querySelectorAll('.project-marker')]
    const progress = progressRef.current
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let media
    let disposed = false

    function select(index) {
      activeIndex.current = index
      if (playing.current && playing.current.index < index && window.matchMedia(stackQuery).matches) stop()
      progress.querySelector('span').textContent = number(index)
      progress.style.setProperty('--project-progress', (index + 1) / projects.length)
    }

    function handleVisibility() {
      if (document.hidden) stop()
    }

    const previews = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= .2) visible.current.add(entry.target)
        else {
          visible.current.delete(entry.target)
          if (playing.current?.button === entry.target) stop()
        }
      }
    }, { threshold: .2 })
    cards.forEach(card => previews.observe(card.querySelector('.project-preview')))

    const loader = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return
      loader.disconnect()
      try {
        const [{ gsap }, { ScrollTrigger }] = await Promise.all([
          import('gsap'), import('gsap/ScrollTrigger'),
        ])
        if (disposed) return
        gsap.registerPlugin(ScrollTrigger)
        media = gsap.matchMedia(root)
        media.add({ stack: stackQuery, motion: '(prefers-reduced-motion: no-preference)', reduced: '(prefers-reduced-motion: reduce)' }, ({ conditions }) => {
          markers.slice(1).forEach((marker, index) => {
            ScrollTrigger.create({
              trigger: marker, start: conditions.stack ? 'top 145px' : 'top 52%',
              onEnter: () => select(index + 1),
              onLeaveBack: () => select(index),
            })
          })

          if (!conditions.motion) return
          cards.forEach((card, index) => {
            gsap.timeline({
              scrollTrigger: { trigger: markers[index], start: 'clamp(top 88%)', once: true },
              defaults: { ease: 'power2.out' },
            })
              .from(card.querySelector('.project-media'), {
                clipPath: 'inset(0 0 9% 0 round 12px)', duration: .58, clearProps: 'clipPath',
              })
              .from(card.querySelectorAll('.project-copy > *, .project-technologies img'), {
                opacity: .3, y: 12, duration: .35, stagger: .045, clearProps: 'opacity,transform',
              }, '<')

            if (conditions.stack && markers[index + 1]) {
              gsap.to(card, {
                scale: .95, '--project-shade': .085, ease: 'none',
                scrollTrigger: { trigger: markers[index + 1], start: 'top 82%', end: 'top 20%', scrub: true },
              })
            }
          })
        })
      } catch {
        // Static cards and native video previews remain usable if animation loading fails.
      }
    }, { rootMargin: '250px' })
    loader.observe(root)
    document.addEventListener('visibilitychange', handleVisibility)
    motion.addEventListener('change', stop)
    return () => {
      disposed = true
      stop()
      loader.disconnect()
      previews.disconnect()
      media?.revert()
      document.removeEventListener('visibilitychange', handleVisibility)
      motion.removeEventListener('change', stop)
    }
  }, [])

  return (
    <section className="section projects" id="projects" ref={rootRef} aria-labelledby="projects-title">
      <div className="projects-heading">
        <p className="label">Selected Work</p>
        <h2 id="projects-title">Ideas into <em>Reality.</em></h2>
      </div>
      <div className="projects-progress" aria-label="Project progress" ref={progressRef}>
        <span>{number(0)}</span> / {number(projects.length - 1)}
        <i aria-hidden="true" />
      </div>
      <div className="project-stack">
        {projects.map((project, index) => (
          <React.Fragment key={project.asset}>
            <div className="project-marker" aria-hidden="true" />
            <ProjectCard project={project} index={index} play={play} stop={stop} playing={playing} />
          </React.Fragment>
        ))}
      </div>
    </section>
  )
}
