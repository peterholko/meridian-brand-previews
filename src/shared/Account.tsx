import { CheckCircle2, LogOut } from 'lucide-react'
import { useState } from 'react'
import { brand, site, labels } from './brands'
import { changeMember, choices, event, logout, name, stamp } from './demo'
import { Code, decisions, FieldsGroup, Form, go, Modal, OptIns, Select, useApp, values } from './ui'
import { product } from '../ridgeline/products'

export function Account() {
  const { member: m, state, path, guard, dialog, open, notify } = useApp()
  const [verify, set] = useState(false)
  if (!m || !state.person)
    return (
      <section className="account">
        <h2>My account</h2>
        <button className="cta" onClick={() => guard(() => go('account'))}>
          Sign in
        </button>
      </section>
    )
  const person = state.person,
    p = person.profile
  const section = path.split('/')[1] || 'profile'
  const tabs: Record<string, string> = {
    profile: 'Meridian ID',
    preferences: 'Preferences',
    ...(site === 'ridgeline'
      ? { orders: 'Orders & Rewards' }
      : site === 'wildbound'
        ? { plan: 'Digital subscription' }
        : { campaigns: 'Campaigns' }),
  } as Record<string, string>
  const profileKeys = Object.keys(labels),
    preferenceKeys = Object.keys(brand.choices).filter((k) => k !== 'competition' || m.entry)
  function signOut(all: boolean) {
    logout(all)
    go('')
    notify(all ? 'Signed out across all brands' : 'Signed out of ' + brand.short)
  }
  return (
    <main className="account">
      <h1>{name(person)}</h1>
      <div className="acc-layout">
        <div className="acc-nav">
          {Object.entries(tabs).map(([k, v]) => (
            <a key={k} className={section === k ? 'chosen' : ''} href={'#account/' + k}>
              {v}
            </a>
          ))}
          {site !== 'summitfuel' && (
            <a href={site === 'ridgeline' ? '#wishlist' : '#library'}>
              {site === 'ridgeline' ? 'Wishlist' : 'Saved stories'} ({m.saved.length})
            </a>
          )}
          <button onClick={() => signOut(false)}>
            <LogOut size={15} />
            Sign out here
          </button>
          <button onClick={() => signOut(true)}>Sign out everywhere</button>
        </div>
        <div className="acc-section" key={section + JSON.stringify(p) + JSON.stringify(m.choices)}>
          <h2>{tabs[section]}</h2>
          {section === 'profile' && (
            <>
              <p>These details are shared with the Meridian brands you join.</p>
              <div className="summary">
                {person.verified ? (
                  <>
                    <CheckCircle2 size={17} /> Email verified
                  </>
                ) : (
                  <button className="under" onClick={() => open('verify')}>
                    Verify email
                  </button>
                )}
                <span className="ml-auto">{person.id}</span>
              </div>
              <Form
                label="Save profile"
                submit={(d) => {
                  const valuesIn = values(d, profileKeys)
                  if (valuesIn.email !== p.email && state.emailStep && !d.get('code')) {
                    set(true)
                    throw Error('Verify the code to confirm your new email.')
                  }
                  if (!valuesIn.phone && state.person?.brands.summitfuel?.choices.sms)
                    throw Error('Turn off SMS in Summit Fuel before removing your phone number.')
                  changeMember((_, s) => {
                    if (valuesIn.email !== p.email) {
                      if (s.emailStep) event(s, 'Email change verified by step-up', 'Authentication')
                      s.person!.verified = false
                    }
                    Object.assign(s.person!.profile, valuesIn)
                    event(s, 'Global customer profile updated', 'Profile')
                  })
                  set(false)
                  notify('Meridian ID updated')
                }}
              >
                <FieldsGroup keys={profileKeys} fields={p} required={['firstName', 'email']} />
                {verify && <Code />}
              </Form>
            </>
          )}
          {section === 'preferences' && (
            <>
              <p>These choices apply only to {brand.name}.</p>
              <Form
                label="Save preferences"
                submit={(d) => {
                  const consents = decisions(d, preferenceKeys)
                  if (consents.sms && !p.phone)
                    throw Error('Add a phone number in Meridian ID before opting into SMS.')
                  changeMember((member, s) => {
                    member.attributes = values(d, Object.keys(brand.fields))
                    event(s, brand.short + ' profile updated', 'Profile')
                    choices(s, consents)
                  })
                  notify('Preferences updated')
                }}
              >
                <div className="fields">
                  {Object.entries(brand.fields).map(([k, [label, ...opts]]) => (
                    <Select key={k} name={k} label={label} value={m.attributes[k]} items={opts} />
                  ))}
                </div>
                <h3>Permissions</h3>
                <OptIns keys={preferenceKeys} existing={m.choices} />
              </Form>
            </>
          )}
          {section === 'orders' && (
            <>
              <p>
                {m.choices.rewards
                  ? 'Ridgeline Rewards · ' + m.points + ' points'
                  : 'Join Ridgeline Rewards in Preferences to earn points.'}
              </p>
              <h3>Order history</h3>
              {!m.orders.length && <p>Your first order will appear here.</p>}
              {m.orders.map((o) => (
                <div key={o.id} className="order">
                  <b>
                    {o.id} · ${o.total}
                  </b>
                  <small>{stamp(o.time)}</small>
                  <p>
                    {o.lines
                      .map((l) => l.qty + ' × ' + product(l.sku).name + ' (' + l.size + ')')
                      .join(', ')}
                  </p>
                </div>
              ))}
              <a className="cta" href="#shop">
                Shop collection
              </a>
            </>
          )}
          {section === 'campaigns' && (
            <>
              <p>
                {m.sample
                  ? 'Hydration sample claimed on ' + stamp(m.sample)
                  : 'Choose a complimentary hydration sample.'}
              </p>
              <button className="cta" onClick={() => open('sample')}>
                {m.sample ? 'View sample' : 'Claim free sample'}
              </button>
              <p>
                {m.entry
                  ? 'Race weekend entered on ' + stamp(m.entry)
                  : 'Enter the Alpine 25K weekend draw.'}
              </p>
              <a className="cta" href="#competition">
                Race weekend
              </a>
            </>
          )}
          {section === 'plan' && (
            <>
              <p>{m.tier === 'Digital' ? 'Digital · $6 per month' : 'Reader · Free'}</p>
              <button className="cta" onClick={() => open('subscribe')}>
                Manage subscription
              </button>
            </>
          )}
        </div>
      </div>
      {dialog === 'verify' && (
        <Modal>
          <div className="pad">
            <h2>Verify your email</h2>
            <p>{p.email}</p>
            <Form
              label="Verify email"
              submit={() => {
                changeMember((_, s) => {
                  s.person!.verified = true
                  event(s, 'Email verified', 'Authentication')
                })
                open('')
                notify('Email verified')
              }}
            >
              <Code />
            </Form>
          </div>
        </Modal>
      )}
    </main>
  )
}
