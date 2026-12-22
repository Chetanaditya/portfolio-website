import { profile } from '../content/profile'
import styles from './Hero.module.css'

export function Hero() {
  return <section className={styles.hero} aria-labelledby="identity">
    <p className={styles.status}>{profile.availability}</p>
    <h1 id="identity">
      <span>AI Engineer</span>{' '}
      <span><em>&amp;</em> Frontend</span>{' '}
      <span>Developer.</span>
    </h1>
    <div className={styles.art} aria-hidden="true">
      <canvas hidden aria-hidden="true" />
      <img src="/ribbon.svg" fetchPriority="high" width="600" height="600" alt="" />
    </div>
    <p className={styles.bio}>I’m {profile.name}, based in {profile.location}. I build AI applications and design the interfaces people use to interact with them.</p>
    <div className="actions">
      <a className="primary" href="#work">Explore Work <span aria-hidden="true">↓</span></a>
      <a href="#contact">Get in Touch <span aria-hidden="true">↗</span></a>
    </div>
  </section>
}
