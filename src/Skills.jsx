import React, { useEffect, useRef } from 'react'
import usePointerPosition from './usePointerPosition.js'

const groups = [
  ['Programming Languages', [['Java', 'java'], ['JavaScript', 'javascript']]],
  ['Frontend Development', [['React', 'react'], ['HTML5', 'html5'], ['CSS3', 'css3'], ['Tailwind CSS', 'tailwindcss'], ['Redux Toolkit', 'redux']]],
  ['Backend Development', [['Node.js', 'nodejs'], ['Express.js', 'express'], ['FastAPI', 'fastapi'], ['Socket.IO', 'socketio']]],
  ['Databases', [['MongoDB', 'mongodb'], ['MySQL', 'mysql'], ['ChromaDB', 'chroma']]],
  ['DevOps & Cloud', [['Docker', 'docker'], ['Kubernetes', 'kubernetes'], ['AWS', 'amazonwebservices'], ['Jenkins', 'jenkins']]],
  ['Development Tools', [['Git', 'git'], ['GitHub', 'github'], ['Postman', 'postman'], ['VS Code', 'vscode']]],
]

export default function Skills() {
  const section = useRef(null)
  const moveSpotlight = usePointerPosition('--spot-x', '--spot-y')

  useEffect(() => {
    const root = section.current
    let media
    let disposed = false
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      try {
        const [{ gsap }, { ScrollTrigger }] = await Promise.all([
          import('gsap'), import('gsap/ScrollTrigger'),
        ])
        if (disposed) return
        gsap.registerPlugin(ScrollTrigger)
        media = gsap.matchMedia(root)
        media.add('(prefers-reduced-motion: no-preference)', () => {
          const cards = root.querySelectorAll('.skill-group')
          cards.forEach((card, index) => {
            const icons = card.querySelectorAll('.skill-logo')
            gsap.timeline({
              delay: (index % 3) * .08,
              scrollTrigger: {
                trigger: card, start: 'top 94%', end: 'bottom top',
                toggleActions: 'play complete resume pause',
              },
            })
              .from(card, { opacity: .18, y: 18, duration: .46, ease: 'power2.out', clearProps: 'opacity,transform' })
              .from(icons, { opacity: .25, y: 7, duration: .26, stagger: .045, clearProps: 'opacity,transform' }, '-=.24')
          })
        })
      } catch {
        // Skills remain visible when the animation chunk cannot load.
      }
    }, { rootMargin: '180px' })
    observer.observe(root)

    return () => {
      disposed = true
      observer.disconnect()
      media?.revert()
    }
  }, [])

  return (
    <section className="section skills" id="skills" ref={section} aria-labelledby="skills-title">
      <div className="skills-heading">
        <h2 id="skills-title">Tools I Build With.</h2>
        <p>From building interfaces to deploying scalable infrastructure.</p>
      </div>
      <div className="skills-grid">
        {groups.map(([title, technologies]) => (
          <div className="skill-group" key={title} onPointerMove={moveSpotlight}>
            <div className="skill-card">
              <h3>{title}</h3>
              <ul>
                {technologies.map(([name, logo]) => (
                  <li key={name}>
                    <span className="skill-logo">
                      <img src={import.meta.env.BASE_URL + 'skills/' + logo + '.svg'}
                        alt="" width="26" height="26" loading="lazy" decoding="async" />
                    </span>
                    {name}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
