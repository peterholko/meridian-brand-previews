import { useState } from 'react'
import { UserRound } from 'lucide-react'
import { brand, site, image } from './brands'
import { choices, connect, customer, event, logout, update } from './demo'
import { Code, decisions, FieldsGroup, Fill, Form, Logo, Modal, OptIns, Tick, useApp, values } from './ui'

export function Legal({ privacy = false }: { privacy?: boolean }) {
  const { state } = useApp()
  const v = state.policy[site].version
  return (
    <div className="fine">
      <b>
        {brand.name} · {privacy ? 'Privacy policy' : 'Terms & conditions v' + v}
      </b>
      <p>{privacy ? brand.privacy : brand.terms}</p>
      <p>
        {privacy
          ? 'Your Meridian ID shares contact information across the sites you join. This brand keeps its own activity and permissions. You can update those choices in your account.'
          : 'Use your own details and keep your credentials private. You can change optional permissions in your account.'}
      </p>
      {!privacy && v > 1 && (
        <p>
          Revision {v} clarifies that membership benefits apply to the registered account and cannot be
          resold.
        </p>
      )}
    </div>
  )
}
export function Journey({
  action,
  close,
  complete,
}: {
  action: string
  close: () => void
  complete: () => void
}) {
  const { state } = useApp()
  const person = state.person,
    member = person?.brands[site],
    policy = state.policy[site]
  const [mode, set] = useState(
    state.sso ? 'sso' : action === 'save' || action === 'register' ? 'register' : 'login',
  )
  const [legal, show] = useState('')
  const sso = mode === 'sso' && state.sso,
    register = mode === 'register',
    recover = mode === 'recover'
  const renewal = !!member && member.terms !== policy.version
  const step = policy.step && !member?.strong
  const enrollment = !member || register
  const terms = enrollment || renewal
  const keys = enrollment && !['sample', 'newsletter'].includes(action) ? brand.join : []
  const inputs = register ? [...brand.required, 'email'] : ['email']
  const heading = renewal
    ? 'Our terms have changed'
    : sso
      ? step
        ? 'Verify your identity'
        : 'Welcome, ' + person?.profile.firstName
      : register
        ? brand.title
        : recover
          ? 'Recover your account'
          : 'Welcome back'
  const cta =
    step && sso
      ? 'Verify and continue'
      : renewal
        ? 'Accept updated terms'
        : sso
          ? action === 'read'
            ? 'Unlock article'
            : 'Continue as ' + person?.profile.firstName
          : register
            ? 'Create account'
            : recover
              ? 'Reset password'
              : 'Sign in'
  function submit(data: FormData) {
    const profile = values(data, inputs)
    if (!sso && person && person.profile.email.toLowerCase() !== profile.email.toLowerCase())
      throw Error('This preview has one customer. Reset the demo to use another email.')
    if (register && person) throw Error('This email already has a Meridian ID. Sign in to continue.')
    if (recover && !person) throw Error('Create an account first or load the existing customer preview.')
    update((s) => {
      if (!s.person) customer(s, register ? profile : { ...profile, firstName: 'Alex', lastName: 'Morgan' })
      if (!sso && !register)
        event(
          s,
          recover ? 'Password recovery preview completed' : 'Signed in with password',
          'Authentication',
        )
      const m = connect(s)
      if (step || recover) {
        m.strong = true
        s.person!.verified = true
        if (!s.person!.methods.includes('Email code')) s.person!.methods.push('Email code')
        event(s, step ? 'Step-up authentication completed' : 'Email verified', 'Authentication')
      }
      choices(s, decisions(data, keys))
    })
    complete()
  }
  return (
    <Modal label="Meridian ID" className="journey" close={close}>
      <div className="auth-image" style={{ backgroundImage: 'url(' + image(brand.hero) + ')' }}>
        <Logo white />
      </div>
      <div className="auth-content">
        <Logo />
        <h2>{heading}</h2>
        {sso ? (
          <div className="summary">
            <UserRound size={22} />
            <span>
              <b>Meridian ID</b>
              <small>{person?.profile.email}</small>
            </span>
          </div>
        ) : (
          <p>
            {register
              ? action === 'save'
                ? 'Create a Meridian ID to save this favourite.'
                : 'One Meridian ID connects your favourite brands.'
              : recover
                ? 'Use your email and recovery code to set a new password.'
                : 'Sign in to ' + brand.name + ' with your Meridian ID.'}
          </p>
        )}
        <Form label={cta} submit={submit} key={mode + policy.version}>
          {!sso && (
            <>
              <FieldsGroup
                keys={inputs}
                fields={person ? { email: person.profile.email } : {}}
                required={inputs}
              />
              <label className="field">
                {recover ? 'New password' : 'Password'}
                <input
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  placeholder="Use a sample password"
                  required
                  minLength={register || recover ? 8 : 1}
                />
              </label>
              {!register && !recover && (
                <button type="button" className="under self-start" onClick={() => set('recover')}>
                  Forgot password?
                </button>
              )}
            </>
          )}
          {(step || recover) && <Code />}
          {terms && (
            <>
              {renewal && <Legal />}
              <Tick id="terms" required>
                I accept the{' '}
                <button
                  className="under"
                  type="button"
                  onClick={() => show(legal === 'terms' ? '' : 'terms')}
                >
                  terms & conditions
                </button>{' '}
                and acknowledge the{' '}
                <button
                  className="under"
                  type="button"
                  onClick={() => show(legal === 'privacy' ? '' : 'privacy')}
                >
                  privacy policy
                </button>
                .
              </Tick>
              {legal && <Legal privacy={legal === 'privacy'} />}
              {keys.length > 0 && (
                <>
                  <small>Optional · {brand.name} only</small>
                  <OptIns keys={keys} />
                </>
              )}
            </>
          )}
          {!sso && <Fill />}
        </Form>
        {!sso ? (
          <div className="auth-note">
            {register ? 'Already have a Meridian ID? ' : recover ? '' : 'New to Meridian ID? '}
            <button className="under" onClick={() => set(register || recover ? 'login' : 'register')}>
              {register || recover ? 'Sign in' : 'Create account'}
            </button>
          </div>
        ) : (
          !member?.session && (
            <button
              className="under"
              onClick={() => {
                logout(true)
                set('login')
              }}
            >
              Sign in again
            </button>
          )
        )}
      </div>
    </Modal>
  )
}
