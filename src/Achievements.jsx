import React, { useEffect, useRef, useState } from 'react'

const achievements = [
  {
    name: 'Tech Fusion', category: 'Competition', institution: 'APCOE',
    award: 'Third Place', image: 'tech-fusion.webp', variants: [480, 800], width: 1440, height: 1080,
    alt: 'Three teammates holding the third-prize trophy at Tech Fusion',
    description: 'Our team took third prize at Tech Fusion.',
  },
  {
    name: 'NEXUS 2.0', category: 'Certificate of Achievement', institution: 'IIIT Pune',
    award: 'Third Place', image: 'nexus.webp', variants: [400, 640], width: 1240, height: 866, certificate: true,
    alt: 'NEXUS 2.0 certificate of achievement issued by IIIT Pune',
    description: 'Recognized for participation and commendable performance at NEXUS 2.0, part of iConclave × E-Summit.',
  },
  {
    name: 'Team Prototype Showcase', category: 'Project Showcase', institution: 'MIT-WPU',
    award: 'Third Place', image: 'mit-wpu.webp', variants: [480, 800], width: 1440, height: 1080,
    alt: 'The team standing behind its prototype and laptops at MIT-WPU',
    description: 'A team prototype on display at MIT-WPU.',
  },
]

const number = index => String(index + 1).padStart(2, '0')
const assetPath = import.meta.env.BASE_URL + 'achievements/'

function Achievement({ item, index }) {
  const image = assetPath + item.image
  const srcSet = [...item.variants.map(width => image.replace('.webp', '-' + width + '.webp') + ' ' + width + 'w'),
    image + ' ' + item.width + 'w'].join(', ')
  return (
    <article className="achievement">
      <div className="achievement-media" data-certificate={item.certificate || undefined}>
        <img src={image} srcSet={srcSet} sizes={item.certificate
          ? '(max-width: 820px) calc(81vw - 1.7rem), min(40vw, 36rem)'
          : 'auto, (max-width: 820px) 90vw, min(51vw, 47rem)'} width={item.width} height={item.height} alt={item.alt} loading="lazy" decoding="async" />
      </div>
      <div className="achievement-copy">
        <span className="achievement-number" aria-hidden="true">{number(index)}</span>
        <p className="label">{item.category}</p>
        <h3>{item.name}</h3>
        <p className="achievement-meta">
          {item.award && <strong className="achievement-award">{item.award}</strong>}
          {item.institution && <span>{item.institution}</span>}
        </p>
        <p>{item.description}</p>
        {item.date && <time dateTime={item.date}>{item.date}</time>}
        {(item.link || item.certificate) && <a href={item.link || image}>{item.linkLabel || 'View certificate'}</a>}
      </div>
    </article>
  )
}

export default function Achievements() {
  const rootRef = useRef(null)
  const introRef = useRef(null)
  const listRef = useRef(null)
  const progressRef = useRef(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const root = rootRef.current
    const cards = [...listRef.current.children]
    let disposed = false
    let media

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(cards.indexOf(entry.target))
      }
    }, { rootMargin: '-' + Math.round(window.innerHeight * .35) + 'px 0px -' + Math.round(window.innerHeight * .45) + 'px 0px' })
    cards.forEach(card => observer.observe(card))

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

        media.add('(min-width: 821px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)', () => {
          const intro = introRef.current
          ScrollTrigger.create({
            trigger: intro,
            endTrigger: listRef.current,
            start: 'top 40px',
            end: () => 'bottom ' + (40 + intro.offsetHeight) + 'px',
            pin: intro, pinSpacing: false, invalidateOnRefresh: true,
          })
        })

        media.add('(prefers-reduced-motion: no-preference)', () => {
          gsap.fromTo(progressRef.current, { scaleY: 0 }, {
            scaleY: 1, ease: 'none',
            scrollTrigger: { trigger: listRef.current, start: 'top center', end: 'bottom center', scrub: .35 },
          })
          for (const card of cards) {
            const photo = card.querySelector('.achievement-media')
            gsap.timeline({
              scrollTrigger: { trigger: card, start: 'clamp(top 88%)', once: true },
            })
              .from(photo, { clipPath: 'inset(0 0 14% 0 round 16px)', opacity: .5, duration: .65, ease: 'power2.out', clearProps: 'clipPath,opacity' })
              .from(card.querySelectorAll('.achievement-copy > :not(.achievement-number)'), {
                opacity: .15, y: 12, duration: .35, stagger: .055, clearProps: 'opacity,transform',
              }, '-=.42')

            if (!photo.dataset.certificate) {
              gsap.fromTo(photo.querySelector('img'), { yPercent: -2 }, {
                yPercent: 2, ease: 'none',
                scrollTrigger: { trigger: photo, start: 'top bottom', end: 'bottom top', scrub: true },
              })
            }
          }
        })
      } catch {
        // All achievements remain readable if the animation chunks fail to load.
      }
    }, { rootMargin: '250px' })
    loader.observe(root)
    return () => {
      disposed = true
      loader.disconnect()
      observer.disconnect()
      media?.revert()
    }
  }, [])

  return (
    <section className="section achievements" id="achievements" ref={rootRef} aria-labelledby="achievements-title">
      <div className="achievement-intro" ref={introRef}>
        <p className="label">Recognition &amp; Achievements</p>
        <h2 id="achievements-title">Beyond<br /><em>the Code.</em></h2>
        <p>Milestones that reflect my passion for building, competing, and continuous learning.</p>
        <div className="achievement-status">
          <span className="achievement-track" aria-hidden="true"><span ref={progressRef} /></span>
          <span className="achievement-counter"><span key={active}>{number(active)}</span> / {number(achievements.length - 1)}</span>
        </div>
      </div>
      <div ref={listRef}>
        {achievements.map((item, index) => <Achievement key={item.image} item={item} index={index} />)}
      </div>
    </section>
  )
}
