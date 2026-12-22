import { profile, sections } from '../content/profile'
import styles from './Header.module.css'

export function Header({ home }: { home: string }) {
  return <header className={styles.header}>
    <nav aria-label="Primary" className={`wrap ${styles.bar}`}>
      <a href={home + "#top"} className={styles.brand} aria-label={profile.name + ' home'}>
        <img src="/favicon.svg" width="44" height="33" alt="" />
        <span>{profile.name}</span>
      </a>
      <a href={home + "#work"}>Work</a>
      <a className={styles.github} href={profile.github}>GitHub ↗</a>
      <button aria-haspopup="dialog">Menu <b aria-hidden="true">+</b></button>
    </nav>
    <dialog aria-label="Site menu" className={styles.menu}>
      <div className="wrap">
        <form method="dialog" className={styles.bar}>
          <span>{profile.name}</span>
          <button>Close <b aria-hidden="true">×</b></button>
        </form>
        <nav aria-label="Main">
          {Object.entries(sections).map(([id, label]) =>
            <a key={id} href={home + '#' + id}>{label}</a>)}
        </nav>
        <a href={profile.github}>GitHub ↗</a>
      </div>
    </dialog>
  </header>
}
