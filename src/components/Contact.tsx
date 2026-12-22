import { profile } from '../content/profile'
import s from './Contact.module.css'

declare const __RESUMES__: readonly { label: string; url: string }[]

function Email() {
  return <div className={s.email}>
    <a href={'mailto:' + profile.email}>{profile.email}</a>
    <button type="button" data-copy-email=""
      aria-disabled="false" aria-describedby="copy-feedback">
      <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" fill="none" aria-hidden="true">
        <path display="none" d="m4 12 5 5L20 6" />
        <g>
          <rect x="8" y="8" width="13" height="13" rx="2" />
          <path d="M16 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h1" />
        </g>
      </svg>
      Copy email
    </button>
    <small id="copy-feedback" role="status" aria-live="polite" aria-atomic="true"></small>
  </div>
}

export function Contact() {
  return <section id="contact" tabIndex={-1} className={s.contact}>
    <h2>Let’s work<br /><span>together<em>.</em></span></h2>
    <p>{profile.availability}</p>
    <Email />
    <div className={s.links}>
      <a href={profile.github}>GitHub ↗</a>
      {__RESUMES__.map(({label, url}) =>
        <a key={url} href={url} download>{label} Resume (PDF) ↓</a>)}
    </div>
  </section>
}

export function Footer() {
  return <footer className={s.footer}>
    <div className="wrap">
      <div className={s.signature}>
        <img src="/favicon.svg" width="48" height="36" alt="" />
        {profile.name}
      </div>
      <a href="#top">Back to top ↑</a>
    </div>
  </footer>
}
