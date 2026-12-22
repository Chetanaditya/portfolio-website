import { Hero } from './components/Hero'
import { Header } from './components/Header'
import { Expertise, About } from './components/Background'
import { Contact, Footer } from './components/Contact'
import { projects } from './content/projects'

import { Work, CaseStudy } from './components/Work'
import './styles/global.css'
export { profile } from './content/profile'

export { projects }

export function App({ path = '/' }: { path?: string }) {
  const project = projects.find(p => path === '/work/' + p.slug + '/' || path === '/work/' + p.slug)

  const home = path === '/' || path === '/index.html'
  return <div id="top" tabIndex={-1}>
    <a className="skip" href="#main">Skip to content</a>
    <Header home={home ? "" : "/"} />
    <main className="wrap" id="main" tabIndex={-1}>
      {project ? <CaseStudy project={project} /> : !home ? <section>
        <small>404</small>
        <h1>Page not found</h1>
        <div className="actions"><a href="/">Return home</a><a href="/#work">Explore work</a></div>
      </section> : <>
        <Hero />
        <Work />
        <Expertise />
        <About />
        <Contact />
      </>}
    </main>
    <Footer />
  </div>
}
