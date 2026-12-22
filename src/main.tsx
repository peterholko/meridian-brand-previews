import { createRoot } from 'react-dom/client'
import { useEffect, useState, useRef, type CSSProperties } from 'react'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/manrope'
import '@fontsource-variable/inter'
import '@fontsource-variable/newsreader'
import '@fontsource-variable/newsreader/wght-italic.css'
import '@fontsource/barlow-condensed/latin-900.css'
import '@fontsource/barlow-condensed/latin-900-italic.css'
import './shared/base.css'
import { brand, site, logo } from './shared/brands'
import { useDemo, allowed, logout } from './shared/demo'
import { AppContext, go, Modal, type Intent } from './shared/ui'
import { Journey, Legal } from './shared/Journey'
import Ridgeline from './ridgeline'
import Summit from './summit-fuel'
import Wildbound from './wildbound'
import { Launcher, Presenter } from './presenter'
import Console from './presenter/Console'

const pages: Record<string, React.ComponentType> = {
  ridgeline: Ridgeline,
  summitfuel: Summit,
  wildbound: Wildbound,
  console: Console,
}
const Page = pages[site] ?? Launcher
document.title =
  brand?.name ??
  (Page === Console ? 'Meridian Identity Console' : 'Demo launcher · Meridian Lifestyle Group')
if (brand) document.querySelector<HTMLLinkElement>('link[rel=icon]')!.href = logo(site, false, true)
const pathNow = () => location.hash.slice(1)
function App() {
  const state = useDemo(),
    member = allowed(state)
  const [path, setPath] = useState(pathNow)
  const [dialog, open] = useState(''),
    [intent, request] = useState<Intent>(),
    [tools, present] = useState(false)
  const [message, show] = useState('')
  const timer = useRef<number>(0)
  const lastRun = useRef(state.run)
  const blocked = !!state.person?.brands[site]?.session && !member
  function notify(text: string) {
    window.clearTimeout(timer.current)
    show(text)
    timer.current = window.setTimeout(() => show(''), 3000)
  }
  function guard(then: () => void, action = 'login') {
    if (member) then()
    else request({ then, action })
  }
  useEffect(() => {
    function nav() {
      setPath(pathNow())
      open('')
      request(undefined)
      present(false)
      scrollTo(0, 0)
    }
    window.addEventListener('hashchange', nav)
    return () => window.removeEventListener('hashchange', nav)
  }, [])
  useEffect(() => {
    if (lastRun.current !== state.run) {
      lastRun.current = state.run
      open('')
      request(undefined)
      present(false)
      show('')
      if (brand) go()
    }
  }, [state.run])
  useEffect(() => {
    if (brand && !member) open('')
  }, [!!member])
  const style = brand
    ? ({ '--accent': brand.accent, '--paper': brand.paper, '--brand-font': brand.font } as CSSProperties)
    : {}
  return (
    <AppContext.Provider
      value={{ state, member, path, dialog, open, guard, notify, present: () => present(true) }}
    >
      <div className={brand ? 'consumer ' + site : 'workspace'} style={style}>
        <Page key={state.run} />
        {brand && (
          <>
            <footer className="brand-footer">
              <a href="#">{brand.name}</a>
              <button onClick={() => open('terms')}>Terms & conditions</button>
              <button onClick={() => open('privacy')}>Privacy policy</button>
              <button onClick={() => guard(() => go(brand.destination))}>My account</button>
            </footer>
            {['terms', 'privacy'].includes(dialog) && (
              <Modal>
                <div className="pad">
                  <Legal privacy={dialog === 'privacy'} />
                </div>
              </Modal>
            )}
            {(intent || blocked) && (
              <Journey
                key={intent?.action ?? 'policy'}
                action={intent?.action || ''}
                close={() => {
                  request(undefined)
                  if (blocked) logout()
                }}
                complete={() => {
                  request(undefined)
                  if (intent) intent.then()
                  else notify('Your account is up to date')
                }}
              />
            )}
          </>
        )}
        <Presenter visible={tools} set={present} />
        {message && (
          <div role="status" className="toast">
            {message}
          </div>
        )}
      </div>
    </AppContext.Provider>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
