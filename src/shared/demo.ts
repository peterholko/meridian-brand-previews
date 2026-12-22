// Browser-only fixture data. This module never transmits or stores passwords.
import { useSyncExternalStore } from 'react'
import { brands, site, example, sites, type Brand, type Fields, type Choices } from './brands'
export type Line = { sku: string; size: string; qty: number }
export type Order = { id: string; time: string; lines: Line[]; total: number }
export type Member = {
  joined: string
  session?: string
  terms: number
  strong?: boolean
  attributes: Fields
  choices: Choices
  saved: string[]
  points: number
  orders: Order[]
  sample?: string
  entry?: string
  tier?: string
}
type Entry = { time: string; brand: Brand; kind: string; title: string }
type RecordOfConsent = { time: string; brand: Brand; key: string; version: number; value: boolean }
type Person = {
  id: string
  profile: Fields
  created: string
  lastAuth: string
  source: Brand
  verified: boolean
  legacy?: string
  methods: string[]
  brands: Partial<Record<Brand, Member>>
  events: Entry[]
  history: RecordOfConsent[]
}
export type State = {
  run: number
  person?: Person
  sso: boolean
  cart: Line[]
  policy: Record<string, { version: number; step: boolean }>
  emailStep: boolean
}
const key = 'meridian.preview.v1'
const now = () => new Date().toISOString()
export const stamp = (value: string) =>
  new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  })
export const name = (p?: Person) =>
  [p?.profile.firstName, p?.profile.lastName].filter(Boolean).join(' ') ||
  p?.profile.email ||
  'Anonymous customer'
function blank(): State {
  return {
    run: 0,
    sso: false,
    cart: [],
    policy: Object.fromEntries(sites.map((b) => [b, { version: 1, step: false }])),
    emailStep: false,
  }
}
function read() {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as State | null
  } catch {
    return null
  }
}
let current = read() ?? blank()
const listeners = new Set<() => void>()
function publish(s: State) {
  current = s
  listeners.forEach((fn) => fn())
}
window.addEventListener('storage', (e) => {
  if (e.key === key) publish(read() ?? blank())
})
const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
export const useDemo = () => useSyncExternalStore(subscribe, () => current)
export function update(change: (draft: State) => void) {
  const s = structuredClone(read() ?? current)
  change(s)
  localStorage.setItem(key, JSON.stringify(s))
  publish(s)
}
export function event(s: State, title: string, kind = 'Activity', b: Brand = site, time = now()) {
  s.person?.events.unshift({ time, brand: b, kind, title })
}
export function customer(s: State, profile: Fields, b: Brand = site, time = now()) {
  s.person = {
    id: 'MID-' + (100000 + Math.floor(Math.random() * 900000)),
    created: time,
    lastAuth: time,
    profile: { language: 'English', ...profile },
    source: b,
    verified: false,
    methods: ['Password'],
    brands: {},
    events: [],
    history: [],
  }
  event(s, 'Customer registered at ' + brands[b].name, 'Authentication', b, time)
}
export function choices(s: State, values: Choices, b: Brand = site, time = now()) {
  const p = s.person!,
    m = p.brands[b]!
  for (const [k, v] of Object.entries(values)) {
    const isTerms = k === 'terms'
    const version = isTerms ? s.policy[b].version : 1
    if (isTerms ? m.terms === version : m.choices[k] === v) continue
    if (isTerms) m.terms = version
    else m.choices[k] = v
    p.history.unshift({ time, brand: b, key: k, value: v, version })
    event(
      s,
      isTerms
        ? 'Terms v' + version + ' accepted'
        : k === 'rewards' && v
          ? 'Ridgeline Rewards membership created'
          : brands[b].choices[k] + (v ? ' granted' : ' declined'),
      'Consent',
      b,
      time,
    )
  }
}
export function connect(s: State, b: Brand = site, time = now()) {
  const p = s.person!
  const existing = p.brands[b]
  if (!existing) {
    p.brands[b] = {
      joined: time,
      terms: 0,
      attributes: {},
      choices: {},
      saved: [],
      points: 0,
      orders: [],
      ...(b === 'wildbound' ? { tier: 'Reader' } : {}),
    }
    event(s, brands[b].short + ' profile created', 'Profile', b, time)
  }
  if (!s.sso) event(s, 'SSO session established', 'Authentication', b, time)
  else if (!existing?.session) event(s, brands[b].name + ' accessed through SSO', 'Authentication', b, time)
  s.sso = true
  p.brands[b]!.session = p.lastAuth = time
  choices(s, { terms: true }, b, time)
  return p.brands[b]!
}
export function logout(global = false) {
  update((s) => {
    if (global) {
      s.sso = false
      s.cart = []
    }
    for (const [b, m] of Object.entries(s.person?.brands ?? {})) {
      if (global || b === site) {
        delete m.session
        delete m.strong
      }
    }
    event(
      s,
      global ? 'Signed out across all brands' : 'Signed out of ' + brands[site].name,
      'Authentication',
      brands[site] ? site : s.person?.source,
    )
  })
}
export const presets: Fields = {
  anonymous: 'Anonymous customer',
  existing: 'Existing customer',
  partial: 'Partially registered customer',
  migrated: 'Migrated customer',
}
export function load(preset: string) {
  update((s) => {
    Object.assign(s, blank(), { person: undefined, run: Date.now() })
    if (preset === 'anonymous') return
    const migrated = preset === 'migrated',
      partial = preset === 'partial'
    const time = migrated ? '2023-02-08T18:00:00Z' : now()
    customer(
      s,
      partial
        ? { firstName: 'Alex', lastName: 'Morgan', email: example.email }
        : migrated
          ? { ...example, firstName: 'Jamie', lastName: 'Chen', email: 'jamie@example.com' }
          : { ...example },
      'ridgeline',
      time,
    )
    const p = s.person!
    const r = connect(s, 'ridgeline', time)
    r.saved = ['shell']
    if (partial) return
    r.attributes = { activities: 'Hiking', size: 'M', categories: 'Jackets' }
    r.points = 565
    r.orders = [{ id: 'RO-0817', time, lines: [{ sku: 'pack', size: 'One size', qty: 1 }], total: 185 }]
    choices(s, { rewards: true, promos: true }, 'ridgeline', time)
    p.verified = true
    event(s, 'Email verified', 'Authentication', 'ridgeline', time)
    if (!migrated) {
      const f = connect(s, 'summitfuel')
      f.attributes = { sports: 'Running', flavour: 'Lemon lime' }
      choices(s, { promos: false }, 'summitfuel')
    }
    const wt = migrated ? '2024-05-12T09:25:00Z' : now()
    const w = connect(s, 'wildbound', wt)
    w.attributes = { reading: 'Photography', destination: 'Canada' }
    choices(s, { newsletter: !migrated, personalized: !migrated }, 'wildbound', wt)
    if (migrated) {
      p.legacy = 'GIGYA-CA-791254'
      event(s, 'Migration simulation · Imported ' + p.legacy, 'Profile', 'ridgeline')
      delete w.session
    }
    p.lastAuth = r.session = now()
  })
}
export function allowed(s: State, b = site) {
  const m = s.person?.brands[b]
  return s.sso && m?.session && m.terms === s.policy[b].version && (!s.policy[b].step || m.strong)
    ? m
    : undefined
}
export function changeMember(fn: (m: Member, s: State) => void) {
  update((s) => {
    const m = allowed(s)
    if (m) fn(m, s)
  })
}
