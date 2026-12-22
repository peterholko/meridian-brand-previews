import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  EyeOff,
  Fingerprint,
  Grid2x2,
  Layers3,
  MonitorCog,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { brand, brands, sites, logo, image, type Brand } from '../shared/brands'
import { event, load, logout, name, presets, update } from '../shared/demo'
import { fillForm, Modal, Switch, useApp } from '../shared/ui'
import './presenter.css'
function Mode() {
  return (
    <span className="mock">
      <i /> Mock identity
    </span>
  )
}
export function Header() {
  const { present } = useApp()
  return (
    <header className="group-header">
      <div className="frame">
        <a href="/" aria-label="Demo launcher">
          <img src={logo('group')} alt="Meridian Lifestyle Group" />
        </a>
        <div className="group-actions">
          {!brand && location.pathname === '/console' && (
            <a href="/">
              <Grid2x2 size={16} /> Launcher
            </a>
          )}
          <Mode />
          <i />
          <button onClick={present} aria-label="Presenter tools">
            <SlidersHorizontal size={17} />
            <span>Presenter tools</span>
            <ChevronDown size={15} />
          </button>
        </div>
      </div>
    </header>
  )
}
export function Customers() {
  const { state } = useApp()
  const [show, set] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const close = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) set(false)
    }
    window.addEventListener('pointerdown', close)
    return () => window.removeEventListener('pointerdown', close)
  }, [])
  return (
    <div className="picker" ref={ref} onKeyDown={(e) => e.key === 'Escape' && set(false)}>
      <button className="soft" onClick={() => set(!show)} aria-expanded={show}>
        <UserRound size={17} />
        {name(state.person)}
        <ChevronDown size={15} />
      </button>
      {show && (
        <div className="scenarios">
          <small>Load scenario</small>
          {Object.entries(presets).map(([k, v]) => (
            <button
              key={k}
              onClick={() => {
                set(false)
                load(k)
              }}
            >
              {v}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
export function Contours() {
  return (
    <svg
      className="contours"
      viewBox="0 0 650 160"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      {Array.from({ length: 54 }, (_, i) => (
        <path
          key={i}
          d={
            'M' +
            (-90 + i * 11) +
            ' 195 C ' +
            (80 + i * 10) +
            ' 126 ' +
            (125 + i * 11) +
            ' ' +
            (242 - i * 3) +
            ' ' +
            (180 + i * 10) +
            ' ' +
            (100 - i * 3) +
            ' S ' +
            (340 + i * 9) +
            ' ' +
            (95 - i * 5) +
            ' ' +
            (420 + i * 9) +
            ' -120'
          }
          stroke="currentColor"
          strokeWidth=".95"
        />
      ))}
    </svg>
  )
}
export function Launcher() {
  const { open, notify } = useApp()
  return (
    <>
      <Header />
      <main className="frame">
        <div className="launch-head">
          <div>
            <h1>Demo launcher</h1>
            <p>Three distinct brands, one shared Meridian ID.</p>
          </div>
          <div className="launch-actions">
            <Customers />
            <button
              className="soft"
              onClick={() => {
                load('anonymous')
                notify('Demo reset')
              }}
            >
              <RotateCcw size={16} />
              Reset demo
            </button>
          </div>
        </div>
        <div className="gateways">
          {sites.map((b) => (
            <a
              className={'gateway link-' + b}
              key={b}
              href={'/' + b}
              target="_blank"
              rel="noopener"
              aria-label={'Open ' + brands[b].name}
            >
              <img src={image(brands[b].hero)} alt="" />
              <div>
                <img src={logo(b, true)} alt={brands[b].name} />
                <p>{brands[b].sector}</p>
              </div>
              <span>
                <ArrowUpRight size={22} strokeWidth={1.8} />
              </span>
            </a>
          ))}
        </div>
        <a className="console-link" href="/console" target="_blank" rel="noopener">
          <Contours />
          <span className="finger">
            <Fingerprint size={35} strokeWidth={1.65} />
          </span>
          <div>
            <h2>Meridian Identity Console</h2>
            <p>Inspect the shared profile, brand connections, consent, and live events.</p>
          </div>
          <span className="dark">
            Open console <ArrowUpRight size={17} />
          </span>
        </a>
        <div className="launcher-foot">
          <button onClick={() => open('guide')}>
            <BookOpen size={17} />
            Demo guide
          </button>
          <i />
          <button onClick={() => open('settings')}>
            <Layers3 size={17} />
            Journey settings
          </button>
        </div>
      </main>
    </>
  )
}
function Policy({ full = false }: { full?: boolean }) {
  const { state } = useApp()
  function change(b: Brand, publish = false) {
    update((s) => {
      const p = s.policy[b]
      if (publish) p.version++
      else {
        p.step = !p.step
        const m = s.person?.brands[b]
        if (m) m.strong = false
      }
      event(
        s,
        publish ? 'Terms v' + p.version + ' published' : 'Step-up ' + (p.step ? 'enabled' : 'disabled'),
        'Policy',
        b,
      )
    })
  }
  return (
    <div className="policies">
      {sites.map((b) => {
        const c = brands[b],
          p = state.policy[b]
        return (
          <section key={b}>
            <div>
              <img src={logo(b, false, true)} alt="" />
              <b>{c.name}</b>
              <Switch label={c.short + ' step-up'} value={p.step} change={() => change(b)} />
            </div>
            {full && (
              <>
                <p>
                  {c.required.length === 2 ? 'First name, last name' : 'First name'}, email and password
                </p>
                <p>{c.join.map((k) => c.choices[k]).join(' · ')}</p>
                <div className="justify-between mt-3">
                  <strong>Terms v{p.version}</strong>
                  <button className="soft" onClick={() => change(b, true)}>
                    Publish v{p.version + 1}
                  </button>
                </div>
              </>
            )}
          </section>
        )
      })}
      <div>
        <ShieldCheck size={18} />
        Email changes
        <Switch
          label="Email changes"
          value={state.emailStep}
          change={() =>
            update((s) => {
              s.emailStep = !s.emailStep
              event(
                s,
                'Email step-up ' + (s.emailStep ? 'enabled' : 'disabled'),
                'Policy',
                s.person?.source,
              )
            })
          }
        />
      </div>
    </div>
  )
}
const steps = [
  [
    '0:00',
    'Save the Alder Shell Jacket',
    'Select the heart at Ridgeline. Fill sample data, accept the terms and opt into Rewards and promotional emails.',
  ],
  [
    '0:45',
    'Inspect the customer',
    'Open the console. Point out the Meridian ID, registration source and one active brand.',
  ],
  ['1:15', 'Claim a free sample', 'Open Summit Fuel. Accept its terms and continue as Alex.'],
  [
    '2:00',
    'Extend the profile',
    'Choose Blood orange and fill the missing delivery fields. The name and email are already available.',
  ],
  [
    '2:30',
    'Compare permissions',
    'Leave promotional emails unchecked and claim the sample. Compare both email decisions in the console.',
  ],
  [
    '3:00',
    'Unlock the cover story',
    'Read the Wildbound cover story. Accept its terms and select the weekly newsletter.',
  ],
  [
    '3:30',
    'Review all three brands',
    'Show the diagram, events, profile and consent history for one customer.',
  ],
  [
    '4:15',
    'Change one policy',
    'In Journey settings, enable Ridgeline step-up. Return there and enter 246810. The other tabs stay open.',
  ],
  [
    '4:45',
    'Show the shared journey',
    'Compare brand settings. One form adapts to each brand’s fields, visual identity and permissions.',
  ],
]
export function Presenter({ visible, set }: { visible: boolean; set: (value: boolean) => void }) {
  const { dialog, open, notify } = useApp()
  const [hidden, hide] = useState(localStorage.getItem('meridian.hide') === '1')
  function hiddenMode(on: boolean) {
    localStorage.setItem('meridian.hide', on ? '1' : '0')
    hide(on)
    set(false)
  }
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (
        e.shiftKey &&
        e.key.toLowerCase() === 'p' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)
      ) {
        if (hidden) hiddenMode(false)
        else set(!visible)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [hidden, visible])
  if (dialog === 'settings' || dialog === 'guide')
    return (
      <Modal className="panel" label="Presentation">
        <div className="pad">
          {dialog === 'settings' ? (
            <>
              <h2>One shared journey</h2>
              <p>
                The originating site selects the design, fields and permissions. Toggle step-up to preview a
                verification code for a single brand.
              </p>
              <Policy full />
            </>
          ) : (
            <>
              <h2>Five-minute demo</h2>
              <p>
                Start with an anonymous customer. This front-end preview simulates sign-in, messages and
                transactions.
              </p>
              {steps.map(([t, title, copy]) => (
                <div className="guide" key={t}>
                  <b>{t}</b>
                  <div>
                    <strong>{title}</strong>
                    <p>{copy}</p>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </Modal>
    )
  return (
    <>
      {brand && !hidden && !visible && (
        <button
          className="tool-trigger"
          aria-label="Presenter tools"
          onClick={() => set(true)}
          title="Presenter tools · Shift + P"
        >
          <MonitorCog size={19} />
        </button>
      )}
      {visible && (
        <Modal className="panel tools" close={() => set(false)} label="Presenter tools">
          <div className="pad">
            <h2>Presenter tools</h2>
            <Mode />
            <p>Browser-only simulation. Use fictional details. No passwords are saved.</p>
            <div className="tool-links">
              {[
                ['', 'Demo launcher'],
                ...sites.map((b) => [b, brands[b].name]),
                ['console', 'Meridian Identity Console'],
              ].map(([k, title]) => (
                <a href={'/' + k} key={k} target="_blank" rel="noopener">
                  {title}
                  <ArrowUpRight />
                </a>
              ))}
            </div>
            <h3>Customer scenario</h3>
            <div className="tool-links">
              {Object.entries(presets).map(([k, v]) => (
                <button
                  key={k}
                  onClick={() => {
                    load(k)
                    set(false)
                  }}
                >
                  {k === 'anonymous' ? 'Start with anonymous customer' : 'Load ' + v.toLowerCase()}
                  <ChevronRight />
                </button>
              ))}
              <button
                onClick={() => {
                  logout(true)
                  set(false)
                  notify('Sessions cleared')
                }}
              >
                Clear authentication sessions
                <ChevronRight />
              </button>
            </div>
            <h3>Require step-up</h3>
            <Policy />
            <div className="tool-links">
              <button
                onClick={() => {
                  set(false)
                  open('settings')
                }}
              >
                Journey settings & terms <SlidersHorizontal />
              </button>
              <button
                onClick={() => {
                  set(false)
                  open('guide')
                }}
              >
                Five-minute guide <BookOpen />
              </button>
              {brand && (
                <button
                  onClick={() => {
                    set(false)
                    setTimeout(fillForm, 80)
                  }}
                >
                  Fill sample data <ChevronRight />
                </button>
              )}
              <button
                onClick={() => {
                  load('anonymous')
                  set(false)
                }}
              >
                Reset entire demo <RotateCcw />
              </button>
              {brand && (
                <button onClick={() => hiddenMode(true)}>
                  Hide toolbar · Shift + P to restore
                  <EyeOff />
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}
