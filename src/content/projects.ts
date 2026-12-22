type Discipline = 'AI Engineering' | 'Frontend Development'
type ProjectLink = { label: string; url: `https://${string}` }
export type Project = {
  slug: string
  name: string
  disciplines: readonly Discipline[]
  summary: string
  status?: string
  technologies?: readonly string[]
  links: readonly ProjectLink[]
  presentation: 'dual-storefront' | 'technical' | 'editorial' | 'structured-example' | 'immersive'
  focus?: readonly string[]
  caseStudy: readonly (readonly [string, string])[]
}

export const projects: readonly Project[] = [
  {
    slug: 'stockpilot',
    name: 'StockPilot',
    disciplines: ['AI Engineering', 'Frontend Development'],
    presentation: 'dual-storefront',
    summary: 'Two supplier demos for exploring products and preparing quotes. Coordination across suppliers is planned.',
    status: 'In development',
    technologies: ['React', 'TypeScript', 'OpenRouter', 'Tool calling', 'Netlify'],
    caseStudy: [
      ['From a request to a quote', 'A buyer asking for office equipment needs more than a product match. I built supplier demos where buyers can check availability and prepare a quotation. WorkSpace focuses on furniture. TechSource adds configuration comparison and compatibility checks for electronics.'],
      ['Where the assistant stops', 'TechSource exposes storefront actions to its embedded assistant. The React interface and the assistant work with the same procurement rules. The corporate enquiry form stays outside the assistant’s actions and validates input locally.'],
      ['Two edits, one quantity', 'Suppose a buyer starts changing a quantity from 5 to 15. While they type, another action commits 10. TechSource keeps the typed 15 visible and flags a conflict. An idle field follows the committed value. The repository includes unit tests for both paths.'],
      ['Availability follows quantity', 'The quote calculation checks product identifiers, rejects duplicate lines and calculates availability for the requested quantity. A product being in stock does not guarantee enough units for the whole order.'],
      ['What’s next', 'Both storefronts use illustrative data. A single assistant coordinating requests across suppliers is planned. The demos do not represent real supplier offers.'],
    ],
    links: [
      { label: 'WorkSpace', url: 'https://radiant-meringue-8a2022.netlify.app/' },
      { label: 'TechSource', url: 'https://stockpilot-techsource.netlify.app/' },
      { label: 'GitHub', url: 'https://github.com/Chetanaditya/stock-pilot' },
    ],
  },
  {
    slug: 'agentic-document-assistant',
    name: 'Agentic Document Assistant',
    disciplines: ['AI Engineering'],
    presentation: 'technical',
    summary: 'Ask questions about uploaded documents and trace answers back to source passages.',
    technologies: ['Python', 'FastAPI', 'React', 'ChromaDB', 'Ollama', 'Qwen 2.5'],
    caseStudy: [
      ['Which file has the answer?', 'When uploads cover similar subjects, a plausible passage can come from the wrong file. I built a question-answering workflow that selects documents before searching for passages.'],
      ['Indexing the uploads', 'The application parses PDF, DOCX, CSV and text files into smaller passages. It embeds those passages with MXBAI-Embed-Large and stores the vectors in ChromaDB.'],
      ['From a question to evidence', 'A rewriter turns a conversational question into a search query. After document selection, vector search retrieves candidates. A CrossEncoder then scores each passage together with the question, giving the system a second way to order the evidence.'],
      ['When to search again', 'A reasoning step can request another retrieval pass. The context evaluator checks relevance and completeness before Qwen 2.5 generates an answer locally through Ollama. Citations let the reader inspect the source.'],
      ['Limits and evaluation', 'A poor document choice can still exclude the best evidence. Extra retrieval passes also add latency. I would evaluate document choice, passage relevance and citation support separately to identify where an answer goes wrong.'],
    ],
    links: [{ label: 'GitHub', url: 'https://github.com/Chetanaditya/agentic-document-qa-system' }],
  },
  {
    slug: 'aurelia-dental',
    name: 'Aurelia Dental',
    disciplines: ['Frontend Development'],
    presentation: 'editorial',
    summary: 'An independent dental clinic concept with treatment information and appointment enquiries.',
    status: 'Independent concept',
    focus: ['Healthcare', 'Responsive layout', 'Treatment discovery'],
    caseStudy: [
      ['Two reasons to visit', 'Some people arrive ready to make an appointment. Others want to understand a treatment first. I gave each of those visitors a direct path from the opening screen.'],
      ['Designing for a first visit', 'I paired a quiet serif headline with a photograph of the treatment room. Separate sections introduce the team, explain treatments and walk through what to expect at the practice.'],
      ['Keeping the decision visible', 'On desktop the photograph sits beside the introduction. On a phone the booking and treatment links stack above the photograph, keeping both choices in reach without opening the menu.'],
    ],
    links: [{ label: 'Website', url: 'https://aurelia-dental-omega.vercel.app/' }],
  },
  {
    slug: 'invoicepilot',
    name: 'InvoicePilot',
    disciplines: ['AI Engineering'],
    presentation: 'structured-example',
    summary: 'A local language model extracts structured invoice data from plain-language instructions.',
    technologies: ['FastAPI', 'Ollama', 'Qwen2.5 3B'],
    caseStudy: [
      ['From a sentence to fields', 'I built InvoicePilot around a small task that often interrupts invoice entry. A person describes what they supplied and the application extracts the item, quantity and price into separate fields.'],
      ['A local extraction step', 'The Python API uses FastAPI to receive instructions. A prompt asks Qwen2.5 3B, running locally through Ollama, to return structured JSON. A downstream interface can read individual values without parsing another paragraph.'],
      ['What needs review', '“Eight chairs for ₹4,500” could describe a total or a unit price. The example above specifies “each” to remove that ambiguity. Extracted fields still need review before any financial use.'],
    ],
    links: [],
  },
  {
    slug: 'pachadi',
    name: 'Pachadi',
    disciplines: ['Frontend Development'],
    presentation: 'editorial',
    summary: 'An independent South Indian restaurant concept centred on food photography and menu discovery.',
    status: 'Independent concept',
    focus: ['Restaurant identity', 'Typography', 'Menu navigation'],
    caseStudy: [
      ['A menu with a sense of place', 'I combined Telugu lettering, dark green serif type and close-up food photography to introduce a South Indian restaurant concept. The photograph gives the visitor a sense of the meal before they read a dish description.'],
      ['Choosing a dish', 'The primary action leads to the menu. Signature dishes and weekly selections offer smaller starting points for someone who has yet to decide what to order. A separate reservation action serves visitors who already know the restaurant.'],
      ['A different reading order on phones', 'The desktop opening pairs the headline and the plate side by side. On mobile I put menu access, reservation and location information before the photograph, so a visitor checking the restaurant on the move can act quickly.'],
    ],
    links: [{ label: 'Website', url: 'https://pachadi-restaurent.vercel.app/' }],
  },
  {
    slug: 'forge-studio',
    name: 'Forge Studio',
    disciplines: ['Frontend Development'],
    presentation: 'immersive',
    summary: 'An independent fitness studio concept connecting training programmes to trial bookings.',
    status: 'Independent concept',
    focus: ['Fitness identity', 'Programme discovery', 'Responsive art direction'],
    caseStudy: [
      ['From interest to a trial', 'I designed the studio concept around two decisions. Visitors can check when they can train or move straight to the free trial action. The programme, coaching and membership sections support a more considered choice.'],
      ['Making the actions stand out', 'Condensed lettering carries the headline across a monochrome training photograph. I reserved the bright yellow-green accent for key details and actions, including the trial link.'],
      ['Reframing the photograph', 'On a wide screen, text occupies the left of the image. On mobile the athlete sits above the headline, leaving the lower part of the frame for the two actions. The trial link remains in the compact header.'],
    ],
    links: [{ label: 'Website', url: 'https://forage-studio-murex.vercel.app/' }],
  },
]
