import { useRef, useEffect, useState, createContext, useContext, type ReactNode } from 'react'
import { Check, ChevronDown, X, WandSparkles } from 'lucide-react'
import {
  brand,
  site,
  logo,
  labels,
  countries,
  example,
  shipping,
  type Fields,
  type Choices,
} from './brands'
import { name, type State, type Member } from './demo'

export const go = (to = '') => {
  location.hash = to
  window.scrollTo(0, 0)
}
export type Intent = { then: () => void; action: string }
export const AppContext = createContext<{
  state: State
  member?: Member
  path: string
  dialog: string
  open: (value: string) => void
  notify: (value: string) => void
  guard: (then: () => void, action?: string) => void
  present: () => void
}>(null!)
export const useApp = () => useContext(AppContext)
export const Logo = ({ b = site, white = false }: { b?: string; white?: boolean }) => (
  <img className="wordmark" src={logo(b, white)} alt={b === site && brand ? brand.name : ''} />
)
export function Modal({
  children,
  close,
  label = 'Details',
  className = '',
}: {
  children: ReactNode
  close?: () => void
  label?: string
  className?: string
}) {
  const { open } = useApp()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  const dismiss = close ?? (() => open(''))
  return (
    <dialog
      ref={ref}
      className={'modal ' + className}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault()
        dismiss()
      }}
      onClick={(e) => {
        if (e.target === ref.current) dismiss()
      }}
    >
      <div className="sheet">
        <button className="icon close" type="button" onClick={dismiss} aria-label="Close">
          <X size={19} />
        </button>
        {children}
      </div>
    </dialog>
  )
}
export function Form({
  submit,
  children,
  label,
}: {
  submit: (data: FormData) => void
  children?: ReactNode
  label: string
}) {
  const [error, set] = useState('')
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault()
        set('')
        try {
          submit(new FormData(e.currentTarget))
        } catch (e) {
          set((e as Error).message)
        }
      }}
    >
      {children}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button type="submit" className="cta">
        {label}
      </button>
    </form>
  )
}
export const values = (data: FormData, keys: string[]) =>
  Object.fromEntries(keys.map((k) => [k, String(data.get(k) ?? '').trim()]))
export const decisions = (data: FormData, keys: string[]) =>
  Object.fromEntries(keys.map((k) => [k, data.has(k)]))
export function Select({
  name,
  label,
  items,
  value,
  required = false,
}: {
  name: string
  label: string
  items: string[]
  value?: string
  required?: boolean
}) {
  return (
    <label className="field">
      {label}
      <span className="select">
        <select aria-label={label} name={name} defaultValue={value ?? ''} required={required}>
          <option value="">Select…</option>
          {items.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <ChevronDown size={16} />
      </span>
    </label>
  )
}
export function FieldsGroup({
  keys,
  fields = {},
  required = [],
}: {
  keys: string[]
  fields?: Fields
  required?: string[]
}) {
  return (
    <div className="fields">
      {keys.map((k) =>
        k === 'country' || k === 'language' ? (
          <Select
            key={k}
            name={k}
            label={labels[k]}
            value={fields[k]}
            required={required.includes(k)}
            items={
              k === 'country'
                ? countries
                : ['English', 'Français', 'Deutsch', 'Español', 'Italiano', '日本語']
            }
          />
        ) : (
          <label className={'field ' + (['address', 'email'].includes(k) ? 'span' : '')} key={k}>
            {labels[k]}
            <input
              type={k === 'email' ? 'email' : k === 'phone' ? 'tel' : 'text'}
              name={k}
              defaultValue={fields[k]}
              required={required.includes(k)}
              maxLength={140}
            />
          </label>
        ),
      )}
    </div>
  )
}
export const Tick = ({
  id,
  checked,
  required,
  children,
}: {
  id: string
  checked?: boolean
  required?: boolean
  children: ReactNode
}) => (
  <label className="tick">
    <input type="checkbox" name={id} defaultChecked={checked} required={required} />
    <span>{children}</span>
  </label>
)
export function OptIns({ keys, existing = {} }: { keys: string[]; existing?: Choices }) {
  return (
    <div className="flex flex-col gap-3">
      {keys.map((k) => (
        <Tick key={k} id={k} checked={existing[k]}>
          {brand.choices[k]}
        </Tick>
      ))}
    </div>
  )
}
export function fillForm() {
  const form = document.querySelector('dialog[open] form') ?? document.querySelector('form.form')
  if (!form) return
  for (const [k, v] of Object.entries({ ...example, password: 'SampleOnly1!', code: '246810' })) {
    const field = form.querySelector<HTMLInputElement | HTMLSelectElement>('[name="' + k + '"]')
    if (field && !field.value) field.value = v
  }
}
export const Fill = () => (
  <button type="button" className="fill" onClick={fillForm}>
    <WandSparkles size={14} />
    Fill sample data
  </button>
)
export const Code = () => (
  <label className="field">
    Verification code
    <input
      aria-label="Verification code"
      name="code"
      required
      inputMode="numeric"
      pattern="246810"
      title="Enter the sample code 246810"
      autoComplete="off"
    />
    <small>Preview email code · 246810</small>
  </label>
)
export function Shipping() {
  const { state } = useApp()
  const [edit, setEdit] = useState(false)
  const p = state.person?.profile ?? {},
    known = shipping.filter((k) => p[k])
  return (
    <>
      {!edit && (
        <div className="summary">
          <Check size={19} />
          <div>
            <b>{name(state.person)}</b>
            <small>{[p.email, p.address, p.city, p.postal, p.country].filter(Boolean).join(' · ')}</small>
          </div>
          <button className="under ml-auto" type="button" onClick={() => setEdit(true)}>
            Edit
          </button>
          {known.map((k) => (
            <input type="hidden" key={k} name={k} value={p[k]} />
          ))}
        </div>
      )}
      <FieldsGroup
        keys={edit ? shipping : shipping.filter((k) => !known.includes(k))}
        fields={p}
        required={shipping}
      />
      {known.length < shipping.length && <Fill />}
    </>
  )
}
export function Done({ title, children }: { title: string; children?: ReactNode }) {
  const { open } = useApp()
  return (
    <Modal>
      <div className="pad text-center">
        <Check size={34} className="mx-auto mb-4" />
        <h2>{title}</h2>
        {children}
        <button onClick={() => open('')} className="cta mt-5 w-full">
          Done
        </button>
      </div>
    </Modal>
  )
}
export function Switch({ value, change, label }: { value: boolean; change: () => void; label: string }) {
  return (
    <button
      className="switch"
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={value}
      onClick={change}
    >
      <i />
    </button>
  )
}
