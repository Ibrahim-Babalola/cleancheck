import { Link } from 'react-router-dom'
import { LogoMark } from '../components/ui/Icons'

/** Change this to an inbox you read. */
const CONTACT = 'check@cleanchecklists.com'

const sections: [string, string[]][] = [
  ['What we collect', [
    'From cleaning business owners: your name, email address, business name, an optional Google review link, and your password (stored only in scrambled form).',
    'From your clients: their name, an optional email address, photos of the rooms they choose to photograph, the checklist they approve, and their review of the finished job.',
    'From the cleaner on the day: before and after photos and an optional note about existing damage.',
  ]],
  ['Why we use it', [
    'Only to run CleanCheck: to agree what will be cleaned, record the condition before and after, and let the client approve the work. We use email addresses to send links and account messages.',
    'We do not sell your data and we do not use it for advertising.',
  ]],
  ['Who can see it', [
    'The photos and checklist for a job are visible to the business owner and the client of that job, and to no other customer.',
    'We do not look at your photos, except where needed to keep the service running, to fix a problem you ask us to look at, or to meet a legal obligation.',
  ]],
  ['Service providers', [
    'We share data only with the companies that help us run CleanCheck, and only for that purpose: Cloudflare (hosting and storage), Anthropic (an AI provider that analyses room photos to draft the checklist), and Resend (sending email). We do not send your data to anyone else.',
  ]],
  ['Security', [
    'Data is encrypted while it travels (HTTPS) and while it is stored by our hosting provider. This is not end-to-end encryption: because the service stores your photos and an AI provider reads them to draft the checklist, our systems can process them.',
  ]],
  ['How long we keep it', [
    'Seven days after the client submits their final review of a job, we automatically delete that job’s photos and the client’s email address. We keep the client’s name and the agreed checklist so the owner has a record.',
    'Owner account details are kept while your account is open. Email us to close it and delete your data.',
  ]],
  ['Your rights', [
    'You can ask to see, correct or delete your data at any time by emailing us. If you live in California or another US state with privacy laws, you have these rights by law, and we will not treat you differently for using them.',
    'CleanCheck is for businesses and their customers, and is not meant for anyone under 18.',
  ]],
]

export default function Privacy() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <Link to="/" aria-label="CleanCheck home"><LogoMark className="size-12" /></Link>
      <h1 className="mt-6 text-[30px] font-bold leading-9">Privacy Policy</h1>
      <p className="mt-1 text-sm text-ink-soft">Last updated 18 December 2026</p>
      {sections.map(([title, paragraphs]) => (
        <section key={title}>
          <h2 className="mt-7 text-lg font-semibold">{title}</h2>
          {paragraphs.map((text) => <p key={text} className="mt-2 text-[15px] leading-6">{text}</p>)}
        </section>
      ))}
      <h2 className="mt-7 text-lg font-semibold">Contact</h2>
      <p className="mt-2 text-[15px] leading-6">Questions or requests: <a className="font-semibold text-brand" href={`mailto:${CONTACT}`}>{CONTACT}</a></p>
    </main>
  )
}
