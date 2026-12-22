import type { Project } from '../content/projects'
import s from './Work.module.css'

const descriptions: Record<string, string> = {
  workspace: 'WorkSpace furniture search and quotation tools',
  techsource: 'TechSource equipment catalogue and category filters',
  'aurelia-dental': 'Aurelia Dental appointment and treatment links alongside a clinic photograph',
  pachadi: 'Pachadi restaurant menu and reservation actions with a South Indian meal',
  'forge-studio': 'Forge Studio free trial and schedule actions over monochrome training photography',
}

function Capture({ slug, mobile = false, eager = false, sizes }: {
  slug: string; mobile?: boolean; eager?: boolean; sizes?: string
}) {
  const base = '/projects/' + slug
  return <img className={mobile ? s.phone : undefined}
    src={base + (mobile ? '-390.webp' : '-1440.webp')}
    srcSet={mobile ? undefined : base + '-720.webp 720w, ' + base + '-1440.webp 1440w'}
    sizes={sizes} fetchPriority={eager ? 'high' : undefined}
    width={mobile ? 390 : 1440} height={mobile ? 844 : 900}
    loading={eager ? 'eager' : 'lazy'} decoding="async"
    alt={(mobile ? 'Mobile' : 'Desktop') + ' view of ' + descriptions[slug]} />
}

const stages = [
  ['Index', 'ChromaDB', 'Parse and embed passages from uploaded files.'],
  ['Retrieve', 'Vector search', 'Rewrite the question, select documents and retrieve matching passages.'],
  ['Rerank', 'CrossEncoder', 'Score each passage against the question and evaluate the evidence.'],
  ['Answer', 'Qwen 2.5', 'Use the selected context to generate a local answer with citations.'],
]

function Pipeline() {
  return <div className={s.pipeline}>
    <small>Retrieval pipeline</small>
    <ol>
      {stages.map(([title, tool, description], index) => <li key={title}>
        <svg viewBox="0 0 160 104" aria-hidden="true">
          {Array.from({length: 15}, (_, i) => {
            const y = 10 + i * 6
            const end = [y, 28 + (i % 3) * 24, 52 + (i - 7) * 2, 52][index]
            return <path key={i} d={`M5 ${y} C60 ${index === 0 ? 104-y : y}, 95 ${end}, 155 ${end}`} />
          })}
        </svg>
        <details><summary>{title}<small>{tool}</small></summary><p>{description}</p></details>
      </li>)}
    </ol>
  </div>
}

function Extraction() {
  return <div className={s.example}>
    <div><small>Illustrative input</small><blockquote>“Invoice eight office chairs at ₹4,500 each.”</blockquote></div>
    <div><small>Example JSON</small>
      <pre>{JSON.stringify({item: 'Office chair', quantity: 8, unit_price: 4500, currency: 'INR'}, null, 2)}</pre>
    </div>
  </div>
}

export function Preview({ project, href }: { project: Project; href?: string }) {
  if (project.presentation === 'technical') return <Pipeline />
  if (project.presentation === 'structured-example') return <Extraction />
  const dual = project.presentation === 'dual-storefront'
  const slugs = dual ? ['workspace', 'techsource'] : [project.slug]
  const showPhone = project.slug === 'aurelia-dental'
  const fraction = dual ? .54 : showPhone ? .675 : project.presentation === 'immersive' ? 1 : .84
  const sizes = (href ? 'auto, ' : '') + '(max-width: 767px) ' + (dual ? '81vw' : '90vw')
    + ', min(' + (90 * fraction).toFixed(2) + 'vw, ' + Math.ceil(1640 * fraction) + 'px)'
  const art = <div className={dual ? s.dual : showPhone ? s.pair : project.presentation === 'immersive' ? s.wide : s.plate}>
    {slugs.map(slug => <Capture key={slug} slug={slug} sizes={sizes} eager={!href} />)}
    {showPhone && <Capture slug={project.slug} mobile />}
  </div>
  if (href) return <a className={s.visual} href={href} aria-label={'Explore ' + project.name}>{art}</a>
  return <>
    <div className={s.visual}>{art}</div>
    {dual && <div className={s.mobileEvidence}>
      <div>
        <small>Mobile storefronts</small>
        <h2>Two ways into a catalogue</h2>
        <p>WorkSpace starts with a furniture search and a route to the assistant. TechSource puts the search field above the category list so a buyer can go straight to a specific device.</p>
      </div>
      {slugs.map(slug => <Capture key={slug} slug={slug} mobile />)}
    </div>}
  </>
}

export function MobilePreview({ project }: { project: Project }) {
  if (project.slug !== 'pachadi' && project.slug !== 'forge-studio') return null
  return <figure className={s.mobile}>
    <Capture slug={project.slug} mobile />
    <figcaption><small>Mobile view</small></figcaption>
  </figure>
}
