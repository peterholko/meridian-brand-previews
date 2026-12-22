import { useState } from 'react'
import { ArrowRight, ArrowLeft, Bookmark, LockKeyhole, Menu, UserRound } from 'lucide-react'
import { changeMember, choices, event } from '../shared/demo'
import { image } from '../shared/brands'
import { Account } from '../shared/Account'
import { Done, go, Logo, Modal, useApp } from '../shared/ui'
import { stories } from './stories'
import './style.css'

function useRead() {
  const { guard, open } = useApp()
  return (id: string) => {
    const story = stories.find((x) => x.id === id)!
    if (id === 'wild')
      guard(() => {
        changeMember((_, s) => event(s, 'Premium article unlocked · ' + story.title))
        go('story/' + id)
      }, 'read')
    else if (id === 'fjord')
      guard(() => {
        changeMember((m, s) => {
          if (m.tier === 'Digital') {
            event(s, 'Subscriber article unlocked · ' + story.title)
            go('story/' + id)
          } else open('subscribe')
        })
      }, 'read')
    else go('story/' + id)
  }
}
function Save({ id }: { id: string }) {
  const { member, guard, notify } = useApp()
  const saved = member?.saved.includes(id)
  return (
    <button
      className="icon"
      aria-label={saved ? 'Remove saved story' : 'Save story'}
      onClick={() =>
        guard(
          () =>
            changeMember((m, s) => {
              const remove = m.saved.includes(id)
              m.saved = remove ? m.saved.filter((x) => x !== id) : [id, ...m.saved]
              event(
                s,
                (remove ? 'Removed story · ' : 'Saved story · ') + stories.find((x) => x.id === id)?.title,
              )
              notify(remove ? 'Removed from your library' : 'Saved to your library')
            }),
          'save',
        )
      }
    >
      <Bookmark fill={saved ? 'currentColor' : 'none'} />
    </button>
  )
}
function Header() {
  const { state, member, guard, open, dialog } = useApp()
  const nav = (
    <>
      {['All stories', ...stories.map((s) => s.topic)].map((t) => (
        <a key={t} href={'#browse/' + (t === 'All stories' ? 'all' : t)} onClick={() => open('')}>
          {t}
        </a>
      ))}
      <button
        onClick={() => {
          open('')
          guard(() => open('newsletter'), 'newsletter')
        }}
      >
        Newsletter
      </button>
    </>
  )
  return (
    <header className="wild-top">
      <div className="mast">
        <div className="flex gap-4">
          <button className="flex items-center gap-3" aria-label="Explore" onClick={() => open('menu')}>
            <Menu size={22} strokeWidth={1.5} />
            <span>Explore</span>
          </button>
        </div>
        <a href="#">
          <Logo />
        </a>
        <div className="flex items-center justify-end gap-3">
          <button
            className="icon desktop"
            aria-label="Saved stories"
            onClick={() => guard(() => go('library'))}
          >
            <Bookmark />
          </button>
          <button className="icon" aria-label="My account" onClick={() => guard(() => go('account'))}>
            {member ? state.person?.profile.firstName[0] : <UserRound />}
          </button>
          <button className="subscribe-link" onClick={() => guard(() => open('subscribe'))}>
            {member?.tier === 'Digital' ? 'Digital' : 'Subscribe'}
          </button>
        </div>
      </div>
      <nav>{nav}</nav>
      {dialog === 'menu' && (
        <Modal>
          <div className="pad flex flex-col items-start gap-5">
            {nav}
            <button
              onClick={() => {
                open('')
                guard(() => go('library'))
              }}
            >
              Saved stories
            </button>
            <button
              onClick={() => {
                open('')
                guard(() => open('subscribe'))
              }}
            >
              Digital subscription
            </button>
          </div>
        </Modal>
      )}
    </header>
  )
}
function Lead() {
  const read = useRead(),
    { member } = useApp()
  const [index, set] = useState(0)
  const story = stories[index]
  return (
    <section className="lead">
      <div className="lead-text">
        <div className="wild-label">
          {index === 0 ? 'Cover story' : story.topic} <i /> {story.place}
        </div>
        <h1>
          {index === 0 ? (
            <>
              Where the
              <br />
              <em>water goes</em>
            </>
          ) : (
            story.title
          )}
        </h1>
        <p>{story.summary}</p>
        <div className="flex items-center gap-4">
          <button className="cta" onClick={() => read(story.id)}>
            {!member && index === 0 && <LockKeyhole size={15} />}Read story <ArrowRight size={17} />
          </button>
          <Save id={story.id} />
        </div>
        <div className="wild-pages">
          <button aria-label="Previous story" onClick={() => set((index + 4) % 5)}>
            <ArrowLeft size={18} />
          </button>
          <span>0{index + 1}</span>
          <i />
          05
          <button aria-label="Next story" onClick={() => set((index + 1) % 5)}>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
      <button className="lead-photo" onClick={() => read(story.id)}>
        <img src={image(story.id)} alt={story.title} />
        {index === 0 && <span>Wildbound Premium</span>}
      </button>
    </section>
  )
}
function Stories({
  home = false,
  library = false,
  topic = 'all',
}: {
  home?: boolean
  library?: boolean
  topic?: string
}) {
  const read = useRead(),
    { member } = useApp()
  const tailored =
    home && member?.choices.personalized && !!(member.attributes.reading || member.attributes.destination)
  const weight = (x: (typeof stories)[number]) =>
    Number(x.topic === member?.attributes.reading) * 2 + Number(x.place === member?.attributes.destination)
  const list = library
    ? stories.filter((x) => member?.saved.includes(x.id))
    : home
      ? stories
          .slice(tailored ? 0 : 1)
          .sort((a, b) => (tailored ? weight(b) - weight(a) : 0))
          .slice(0, 3)
      : stories.filter((s) => topic === 'all' || s.topic === topic)
  return (
    <section className="wild-stories">
      <div>
        <h2>
          {home
            ? tailored
              ? 'Selected for you'
              : 'Latest stories'
            : library
              ? 'Saved stories'
              : topic === 'all'
                ? 'All stories'
                : topic}
        </h2>
        {home && (
          <a href="#browse/all">
            All stories <ArrowRight size={18} />
          </a>
        )}
      </div>
      <div className="story-grid">
        {list.map((s) => (
          <div key={s.id}>
            <button onClick={() => read(s.id)}>
              <img src={image(s.id)} alt="" />
              <span className="wild-label">
                {s.topic}　/　{s.place} {['wild', 'fjord'].includes(s.id) && <LockKeyhole size={13} />}
              </span>
              <h3>{s.title}</h3>
            </button>
            <Save id={s.id} />
          </div>
        ))}
      </div>
      {!list.length && <p>Bookmark a story to keep it here.</p>}
    </section>
  )
}
function Article({ id }: { id: string }) {
  const { member } = useApp()
  const s = stories.find((s) => s.id === id) ?? stories[0],
    read = useRead()
  const locked = (s.id === 'wild' && !member) || (s.id === 'fjord' && member?.tier !== 'Digital')
  return (
    <article className="article">
      <div className="wild-label">
        {s.topic}　/　{s.place}
      </div>
      <h1>{s.title}</h1>
      <p>{s.summary}</p>
      <div className="byline">
        By {s.author}　·　{s.length} min read <Save id={s.id} />
      </div>
      <img src={image(s.id)} alt={s.title} />
      <div className="article-copy">
        {s.body.slice(0, locked ? 1 : undefined).map((t) => (
          <p key={t}>{t}</p>
        ))}
      </div>
      {locked ? (
        <>
          <h2>Continue reading</h2>
          <button className="cta" onClick={() => read(s.id)}>
            <LockKeyhole size={14} /> {s.id === 'wild' ? 'Unlock with Meridian ID' : 'Subscribe to Digital'}
          </button>
        </>
      ) : (
        <a href="#browse/all" className="under">
          Discover more stories
        </a>
      )}
    </article>
  )
}
function ReadingDialogs() {
  const { dialog, open, member } = useApp()
  if (!member) return null
  if (dialog === 'newsletter') {
    const subscribed = member.choices.newsletter
    return (
      <Modal>
        <div className="pad">
          <h2>Letters from the field</h2>
          <p>
            {subscribed
              ? 'You’re on the list for our weekly adventure newsletter.'
              : 'Each Sunday, a new field dispatch and three stories worth setting out for.'}
          </p>
          <button
            className="cta"
            onClick={() => {
              changeMember((_, s) => choices(s, { newsletter: !subscribed }))
              open('newsletter-done')
            }}
          >
            {subscribed ? 'Unsubscribe' : 'Get the newsletter'}
          </button>
        </div>
      </Modal>
    )
  }
  if (dialog === 'newsletter-done')
    return <Done title={member.choices.newsletter ? 'You’re on the list' : 'You’re unsubscribed'} />
  if (dialog === 'subscribe') {
    const paid = member.tier === 'Digital'
    return (
      <Modal>
        <div className="pad">
          <div className="wild-label">Wildbound Digital</div>
          <h2>{paid ? 'Your digital subscription' : 'Read every story'}</h2>
          <p>
            Access the full archive and every new issue for $6 a month. Cancel anytime. This preview does
            not take payment.
          </p>
          <button
            className="cta"
            onClick={() => {
              changeMember((m, s) => {
                m.tier = paid ? 'Reader' : 'Digital'
                event(s, 'Subscription changed to ' + m.tier)
              })
              open('tier')
            }}
          >
            {paid ? 'Switch to free reader' : 'Start digital subscription'}
          </button>
        </div>
      </Modal>
    )
  }
  if (dialog === 'tier')
    return <Done title={member.tier === 'Digital' ? 'Welcome to Digital' : 'Free reader plan'} />
  return null
}
export default function Wildbound() {
  const { path, guard, open } = useApp()
  const [area, id] = path.split('/')
  return (
    <>
      <Header />
      {area === 'account' ? (
        <Account />
      ) : area === 'library' ? (
        <Stories library />
      ) : area === 'browse' ? (
        <Stories topic={id} />
      ) : area === 'story' ? (
        <Article id={id} />
      ) : (
        <>
          <Lead />
          <Stories home />
        </>
      )}
      <div className="field-letters">
        <h2>Letters from the field</h2>
        <p>Outdoor stories and photography, delivered every Sunday.</p>
        <button className="cta" onClick={() => guard(() => open('newsletter'), 'newsletter')}>
          Weekly newsletter <ArrowRight size={18} />
        </button>
      </div>
      <ReadingDialogs />
    </>
  )
}
