import { Activity, ArrowUpRight, Fingerprint, Layers3, ShieldCheck, UserRound } from 'lucide-react'
import { brands, sites, labels, logo, type Brand } from '../shared/brands'
import { allowed, stamp, name, load } from '../shared/demo'
import { useApp } from '../shared/ui'
import { Header, Customers } from './index'
import './console.css'
const topics = Object.assign(
  { terms: 'Terms & conditions' },
  ...sites.map((b) => brands[b].choices),
) as Record<string, string>
function MapView() {
  const { state } = useApp()
  const p = state.person
  return (
    <section className="connections box">
      <div className="box-head">
        <h2>Brand connections</h2>
        <span>{Object.keys(p?.brands ?? {}).length} of 3 connected</span>
      </div>
      <div className="network">
        <div className={'node ' + (p ? 'on' : '')}>
          <Fingerprint size={29} />
          <span>
            Meridian ID<small>{p?.id || 'Awaiting registration'}</small>
          </span>
        </div>
        <div className="nodes">
          {sites.map((b, i) => {
            const m = p?.brands[b],
              active = allowed(state, b)
            return (
              <a href={'/' + b} key={b} className={m ? 'linked' : ''} target="_blank" rel="noopener">
                <svg className="wire" viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden>
                  <path
                    d={
                      [
                        'M150 0 V14 Q150 25 139 25 H61 Q50 25 50 36 V50',
                        'M50 0 V50',
                        'M-50 0 V14 Q-50 25 -39 25 H39 Q50 25 50 36 V50',
                      ][i]
                    }
                    fill="none"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                <img src={logo(b)} alt={brands[b].name} />
                <span>
                  {!m
                    ? 'Not connected'
                    : active
                      ? 'Active session'
                      : m.session
                        ? 'Action required'
                        : 'Connected'}
                </span>
                <ArrowUpRight size={14} />
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
function Timeline({ auth = false }: { auth?: boolean }) {
  const { state } = useApp()
  const entries = state.person?.events.filter((x) => !auth || x.kind === 'Authentication') ?? []
  return (
    <section className="box timeline">
      <div className="box-head">
        <h2>{auth ? 'Authentication' : 'Event stream'}</h2>
        <span className="live">
          <i className="dot" />
          Live
        </span>
      </div>
      {entries.length ? (
        <ol>
          {entries.map((e, i) => {
            const Icon =
              e.kind === 'Consent'
                ? ShieldCheck
                : e.kind === 'Authentication'
                  ? Fingerprint
                  : e.kind === 'Profile'
                    ? UserRound
                    : Activity
            return (
              <li key={entries.length - i}>
                <div>
                  <Icon size={16} />
                </div>
                <div>
                  <b>{e.title}</b>
                  <small>
                    {brands[e.brand].short} · {new Date(e.time).toLocaleTimeString('en-US')}
                  </small>
                  <time>{stamp(e.time)}</time>
                </div>
              </li>
            )
          })}
        </ol>
      ) : (
        <div className="empty-log">
          <Activity size={27} />
          <p>Customer activity will appear here.</p>
        </div>
      )}
    </section>
  )
}
function Details({ items }: { items: Record<string, string | number | undefined> }) {
  return (
    <dl>
      {Object.entries(items).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value || value === 0 ? value : '—'}</dd>
        </div>
      ))}
    </dl>
  )
}
function Profile() {
  const {
    state: { person: p },
  } = useApp()
  if (!p)
    return (
      <div className="empty-profile box">
        <UserRound />
        <h2>Waiting for a customer</h2>
        <p>Save a jacket at Ridgeline, or load a sample profile to preview the journey.</p>
        <button className="soft" onClick={() => load('existing')}>
          Load existing customer
        </button>
      </div>
    )
  return (
    <section className="box info-box">
      <div className="box-head">
        <h2>Shared identity</h2>
        <span>{p.verified ? 'Email verified' : 'Email unverified'}</span>
      </div>
      <Details
        items={{
          'Customer ID': p.id,
          ...Object.fromEntries(Object.entries(labels).map(([k, v]) => [v, p.profile[k]])),
          'Registration source': brands[p.source].name,
          Created: stamp(p.created),
          'Last sign-in': stamp(p.lastAuth),
          'Sign-in methods': p.methods.join(', '),
          ...(p.legacy ? { 'Legacy ID · Simulation': p.legacy } : {}),
        }}
      />
    </section>
  )
}
function Brands() {
  const { state } = useApp()
  return (
    <>
      {sites.map((b) => {
        const m = state.person?.brands[b],
          p = brands[b]
        return (
          <section className="box info-box" key={b}>
            <div className="box-head">
              <h2>{p.name}</h2>
              <span>{m ? 'Connected' : 'Not connected'}</span>
            </div>
            {m ? (
              <Details
                items={{
                  ...Object.fromEntries(
                    Object.entries(p.fields).map(([k, [label]]) => [label, m.attributes[k]]),
                  ),
                  ...Object.fromEntries(
                    Object.entries(p.choices).map(([k, label]) => [
                      label,
                      m.choices[k] === undefined ? 'No decision' : m.choices[k] ? 'Granted' : 'Declined',
                    ]),
                  ),
                  ...(b === 'ridgeline'
                    ? { 'Loyalty points': m.points, Wishlist: m.saved.join(', '), Orders: m.orders.length }
                    : b === 'summitfuel'
                      ? {
                          'Sample claimed': m.sample && stamp(m.sample),
                          'Race entry': m.entry && stamp(m.entry),
                        }
                      : { Subscription: m.tier, 'Saved stories': m.saved.join(', ') }),
                  Joined: stamp(m.joined),
                  'Current session': m.session ? stamp(m.session) : 'Signed out',
                }}
              />
            ) : (
              <a className="visit" href={'/' + b} target="_blank" rel="noopener">
                Visit {p.short} <ArrowUpRight size={15} />
              </a>
            )}
          </section>
        )
      })}
    </>
  )
}
function Consents() {
  const {
    state: { person: p },
  } = useApp()
  function cell(b: Brand, k: string) {
    if (k !== 'terms' && !Object.hasOwn(brands[b].choices, k)) return <td key={b}>—</td>
    const d = p?.history.find((x) => x.key === k && x.brand === b)
    return (
      <td key={b}>
        {d ? (
          <span title={stamp(d.time)} className={d.value ? 'granted' : 'declined'}>
            {d.value ? 'Granted' : 'Declined'} · v{d.version}
          </span>
        ) : (
          'No decision'
        )}
      </td>
    )
  }
  return (
    <>
      <div className="box">
        <div className="box-head">
          <h2>Consent matrix</h2>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Purpose</th>
                {sites.map((b) => (
                  <th key={b}>{brands[b].short}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.entries(topics).map(([k, label]) => (
                <tr key={k}>
                  <th>{label}</th>
                  {sites.map((b) => cell(b, k))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="box">
        <div className="box-head">
          <h2>Consent history</h2>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Purpose</th>
                <th>Brand</th>
                <th>Decision</th>
                <th>Recorded</th>
              </tr>
            </thead>
            <tbody>
              {p?.history.map((d, i) => (
                <tr key={i}>
                  <th>
                    {topics[d.key]} · v{d.version}
                  </th>
                  <td>{brands[d.brand].short}</td>
                  <td>{d.value ? 'Granted' : 'Declined'}</td>
                  <td>{stamp(d.time)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
function Sessions() {
  const { state } = useApp()
  return (
    <div className="box info-box">
      <div className="box-head">
        <h2>Sign-in methods & sessions</h2>
        <span>{state.sso ? 'SSO active' : 'Signed out'}</span>
      </div>
      <Details
        items={{
          Methods: state.person?.methods.join(', '),
          ...Object.fromEntries(
            sites.map((b) => {
              const m = state.person?.brands[b]
              return [
                brands[b].name,
                m?.session
                  ? (allowed(state, b) ? 'Active · ' : 'Action required · ') + stamp(m.session)
                  : 'No active session',
              ]
            }),
          ),
        }}
      />
    </div>
  )
}
export default function Console() {
  const { state, path, open } = useApp()
  const p = state.person
  const tabs = ['Overview', 'Brand profiles', 'Consent', 'Authentication']
  const selected = Math.max(
    0,
    tabs.findIndex((t) => path === t.split(' ')[0].toLowerCase()),
  )
  return (
    <>
      <Header />
      <main className="frame console">
        <div className="console-title">
          <h1>Meridian Identity Console</h1>
          <div>
            <Customers />
            <button className="soft" onClick={() => open('settings')}>
              <Layers3 size={16} />
              Journey settings
            </button>
          </div>
        </div>
        <div className="customer-strip">
          <div className="avatar">
            {p ? (
              (p.profile.firstName?.[0] || '') + (p.profile.lastName?.[0] || '')
            ) : (
              <UserRound size={24} />
            )}
          </div>
          <div>
            <h2>{name(p)}</h2>
            <p>{p?.profile.email || 'No active identity'}</p>
          </div>
          {p && (
            <>
              <span>{p.id}</span>
              <span className="ml-auto">
                {p.legacy ? 'Migration simulation' : state.sso ? 'SSO active' : 'Signed out'}
              </span>
            </>
          )}
        </div>
        <nav>
          {tabs.map((t, i) => (
            <a
              key={t}
              className={selected === i ? 'active' : ''}
              href={'#' + t.split(' ')[0].toLowerCase()}
            >
              {t}
            </a>
          ))}
        </nav>
        <div className="console-layout">
          <div className="flex flex-col gap-5 min-w-0">
            {selected === 0 ? (
              <>
                <MapView />
                <Profile />
              </>
            ) : selected === 1 ? (
              <Brands />
            ) : selected === 2 ? (
              <Consents />
            ) : (
              <>
                <Sessions />
                <Timeline auth />
              </>
            )}
          </div>
          <Timeline />
        </div>
      </main>
    </>
  )
}
