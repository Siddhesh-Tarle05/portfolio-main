import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import Projects from './Projects.jsx'
import Skills from './Skills.jsx'
import Achievements from './Achievements.jsx'
import usePointerPosition from './usePointerPosition.js'
import './style.css'

const formUrl = import.meta.env.VITE_FORMSPREE_URL?.trim() || 'https://formspree.io/f/mwvdlvvz'
const base = import.meta.env.BASE_URL

function Portrait() {
  const [revealed, setRevealed] = useState(false)

  const [showDetail, setShowDetail] = useState(false)
  const moveReveal = usePointerPosition('--reveal-x', '--reveal-y')

  return (
    <button type="button" className="portrait" aria-label="Reveal portrait detail"
      aria-pressed={revealed}
      onFocus={() => setShowDetail(true)}
      onClick={() => {
        setShowDetail(true)
        setRevealed(value => !value)
      }}>
      <span className="frame" onPointerEnter={event => {
        if (event.pointerType !== 'touch') setShowDetail(true)
        moveReveal(event)
      }} onPointerMove={moveReveal}>
        {showDetail && (
          <img className="clear" src={base + 'portrait-960.webp'}
            srcSet={base + 'portrait-400.webp 400w, ' + base + 'portrait-720.webp 720w, ' + base + 'portrait-960.webp 960w'}
            sizes="(max-width: 760px) min(calc(100vw - 3.6rem), 33rem), min(calc(39.6vw - 1.25rem), 38rem)"
            width="960" height="960" alt="" decoding="async" />
        )}
        <img className="pixels" src={base + 'portrait-pixels.webp'}
          width="400" height="400" alt="" fetchPriority="high" />
      </span>
      <span className="caption" aria-hidden="true">
        <span>Self portrait</span>
        <span className="hover-hint">Move cursor to reveal</span>
        <span className="tap-hint">{revealed ? 'Tap to reset' : 'Tap to reveal'}</span>
      </span>
    </button>
  )
}

function Contact() {
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (!formUrl || status === 'loading') return

    const data = new FormData(event.currentTarget)
    setError('')
    setStatus('loading')
    try {
      const response = await fetch(formUrl, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
      })
      if (response.ok) {
        setStatus('success')
        return
      }
      setError(response.status === 429
        ? 'Too many messages were sent. Please wait a moment and try again.'
        : 'Your message could not be sent. Please try again.')
    } catch {
      setError('Your message could not be sent. Please check your connection and try again.')
    }
    setStatus('error')
  }

  return (
    <section className="section" id="contact" aria-labelledby="contact-title">
      <div>
        <p className="label">Contact</p>
        <h2 id="contact-title">Let&rsquo;s talk.</h2>
        <p className="contact-intro">Have a project or opportunity in mind? Tell me about it.</p>
      </div>
      <div className="contact-form-wrap">
        {status === 'success' ? (
          <div className="form-success">
            <div role="status">
              <h3>Message sent!</h3>
              <p>Thanks for reaching out. I&rsquo;ll get back to you within 24 hours.</p>
            </div>
            <button type="button" className="action" onClick={() => setStatus('idle')}>Send another</button>
          </div>
        ) : (
          <form id="contact-form" action={formUrl} method="post" onSubmit={handleSubmit}
            aria-busy={status === 'loading'}>
            <div className="contact-form-row">
              <label>
                Your name
                <input name="name" autoComplete="name" placeholder="John Doe" required />
              </label>
              <label>
                Email address
                <input name="email" type="email" autoComplete="email"
                  placeholder="john@example.com" required />
              </label>
            </div>
            <label>
              Subject
              <input name="subject" placeholder="Project collaboration or internship" required />
            </label>
            <label>
              Message
              <textarea name="message" rows="5" placeholder="Tell me about your project or opportunity." required />
            </label>
            {error && <p className="contact-error" role="alert">{error}</p>}
            {!formUrl && <p className="contact-note">Message delivery is currently unavailable.</p>}
            <button type="submit" className="action contact-submit" disabled={!formUrl || status === 'loading'}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13" />
              </svg>
              {status === 'loading' ? 'Sending…' : 'Send message'}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}


function App() {
  return (
    <div className="shell" id="top">
      <a className="skip" href="#main">Skip to content</a>
      <header>
        <a className="brand" href="#top">Portfolio<span aria-hidden="true">.</span></a>
        <nav aria-label="Main navigation"><a href="#top">About</a><a href="#projects">Projects</a><a href="#skills">Skills</a><a className="nav-contact" href="#contact">Contact</a></nav>
      </header>
      <main id="main" tabIndex="-1">
        <section className="hero" aria-labelledby="hero-title">
          <div>
            <p className="label hero-label">Full-Stack Developer</p>
            <h1 id="hero-title">I build for<br />the <em>web.</em></h1>
            <p className="intro">I build responsive, scalable web applications with the MERN stack.</p>
            <div className="hero-bio" id="about">
              <p>I&rsquo;m pursuing a B.E. in Information Technology at Pune Vidhyarthi Griha&rsquo;s College of Engineering and Technology, with a CGPA of 8.4.</p>
            
            </div>
            <div className="hero-actions">
              <a className="action" href="#contact">Get in touch</a>
              <a className="action resume-link" href={base + 'Siddhesh-Tarle-Resume.pdf'} target="_blank" rel="noopener noreferrer">View résumé</a>
            </div>
            <div className="profile-links" role="group" aria-label="Developer profiles">
              {[
                ['GitHub', 'https://github.com/Siddhesh-Tarle05'],
                ['LinkedIn', 'https://www.linkedin.com/in/siddhesh-tarle-05301a349/'],
                ['Codolio · DSA Practice', 'https://codolio.com/profile/Siddhesh_Tarle'],
              ].map(([label, url]) => (
                <a className="profile-button" href={url} key={url}>
                  {label}
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M4 12 12 4M5 4h7v7" stroke="currentColor" strokeWidth="1.5"
                      strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              ))}
            </div>
          </div>
          <Portrait />
        </section>
        <Projects />
        <Skills />
        <Achievements />
        <Contact />
      </main>
      <footer><span>Portfolio</span><a href="#top">Back to top</a></footer>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
