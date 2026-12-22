import { disciplines, education } from '../content/background'
import { projects } from '../content/projects'
import { profile } from '../content/profile'
import s from './Background.module.css'

export function Expertise() {
  return <section className={s.expertise} id="expertise" tabIndex={-1}>
    <h2>Technical<br /> Expertise</h2>
    <div>
      {disciplines.map(({title, description, skills, project}) => {
        const example = projects.find(p => p.slug === project)
        return <div className={s.discipline} key={title}>
          <h3>{title}</h3>
          <p>{description}</p>
          <ul aria-label={title + ' skills'}>
            {skills.map(skill => <li key={skill}>{skill}</li>)}
          </ul>
          {example && <a href={'/work/' + example.slug + '/'}>{example.name} →</a>}
        </div>
      })}
    </div>
  </section>
}

export function About() {
  return <section className={s.about} id="about" tabIndex={-1}>
    <h2>About me</h2>
    <div className={s.story}>
      <p>I’m Chetanaditya. When an AI application gives me an answer, my next question is usually <em>“Where did that come from?”</em></p>
      <p>That question shapes both sides of my work. In my document assistant, I’m interested in why the model picked a particular passage. In the interface, I want the person reading the answer to be able to check that passage for themselves.</p>
      <p>I learn by building small workflows and trying the awkward cases. What happens when two documents disagree, or when a quote changes while someone is editing it? Those are the problems I like to work through.</p>
    </div>
    <dl>
      <div><dt>Based in</dt><dd>{profile.location}</dd></div>
      <div><dt>Education</dt><dd>{education.degree}</dd>
        <dd>Specialisation in {education.specialisation}</dd>
        <dd>{education.institution}</dd>
      </div>
    </dl>
  </section>
}
