import { projects, type Project } from '../content/projects'
import { Preview, MobilePreview } from './Preview'
import s from './Work.module.css'

const filters = { all: 'All Work', ai: 'AI Engineering', frontend: 'Frontend Development' }
type Filter = keyof typeof filters

function matches(project: Project, filter: Filter) {
  return filter === 'all' || project.disciplines.some(value => value === filters[filter])
}

function groups(project: Project) {
  return (Object.keys(filters) as Filter[]).filter(key => matches(project, key))
}

function Links({ project }: { project: Project }) {
  return project.links.map(link =>
    <a key={link.url} href={link.url} aria-label={project.name + ' ' + link.label}>{link.label} ↗</a>)
}

function Category({ project }: { project: Project }) {
  return <small>{[...project.disciplines, project.status].filter(Boolean).join(' · ')}</small>
}

export function Work() {
  return <section id="work" tabIndex={-1} className={s.work}>
    <div className={s.heading}>
      <h2>Selected Work</h2>
      <div role="group" aria-label="Filter projects" className={s.filters}>
        {(Object.keys(filters) as Filter[]).map(id =>
          <button key={id} data-filter={id} aria-pressed={id === 'all'}>{filters[id]}</button>)}
      </div>
    </div>
    <span className={s.sr} role="status">Showing {filters.all}</span>
    <div data-projects="" className={s.chapters}>
      {projects.map(project => {
        const href = '/work/' + project.slug + '/'
        return <article data-groups={groups(project).join(' ')} className={s.chapter} key={project.slug}>
          <div className={s.caption}>
            <div>
              <Category project={project} />
              <h3><a href={href}>{project.name}</a></h3>
            </div>
            <div>
              <p>{project.summary}</p>
              <div className="actions">
                <a href={href} aria-label={'View case study for ' + project.name}>View case study →</a>
                <Links project={project} />
              </div>
            </div>
          </div>
          <Preview project={project} href={href} />
        </article>
      })}
    </div>
  </section>
}

export function CaseStudy({ project }: { project: Project }) {
  const choices = groups(project).map(filter => {
    const list = projects.filter(p => matches(p, filter))
    const next = list[(list.indexOf(project) + 1) % list.length]!
    return { filter, url: '/work/' + next.slug + '/', name: next.name }
  })
  const next = choices[0]!
  return <article className={s.study} data-next={JSON.stringify(choices)}>
    <a className={s.back} data-back="" href="/#work">← Selected Work</a>
    <Category project={project} />
    <h1>{project.name}</h1>
    <p className={s.lead}>{project.summary}</p>
    {project.links.length > 0 && <div className="actions"><Links project={project} /></div>}
    <Preview project={project} />
    <div className={s.notes}>
      <aside>
        <small>{project.technologies ? 'Technology' : 'Design focus'}</small>
        <p>{(project.technologies ?? project.focus)?.join(' · ')}</p>
        <MobilePreview project={project} />
      </aside>
      <div>
        {project.caseStudy.map(([heading, text]) => <div key={heading}>
          <h2>{heading}</h2>
          <p>{text}</p>
        </div>)}
      </div>
    </div>
    <a className={s.next} data-forward="" href={next.url}>
      <small>Next project</small><span>{next.name}</span> →
    </a>
  </article>
}
