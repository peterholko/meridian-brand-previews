import { useState } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  Heart,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  UserRound,
  Truck,
} from 'lucide-react'
import { image, shipping } from '../shared/brands'
import { changeMember, choices, event, update, type Line } from '../shared/demo'
import { Done, Form, go, Logo, Modal, Shipping, useApp, values } from '../shared/ui'
import { Account } from '../shared/Account'
import { product, products, sizes } from './products'
import './style.css'
function Wish({ sku, large = false }: { sku: string; large?: boolean }) {
  const { member, guard, notify } = useApp()
  const saved = member?.saved.includes(sku)
  const toggle = () =>
    guard(() => {
      changeMember((m, s) => {
        const remove = m.saved.includes(sku)
        m.saved = remove ? m.saved.filter((x) => x !== sku) : [sku, ...m.saved]
        event(s, product(sku).name + (remove ? ' removed from wishlist' : ' saved to wishlist'))
        notify(remove ? 'Removed from wishlist' : 'Saved to your wishlist')
      })
    }, 'save')
  return (
    <button
      className={'icon wish ' + (saved ? 'saved' : '')}
      onClick={toggle}
      aria-label={
        (saved ? 'Remove ' : 'Save ') + product(sku).name + (saved ? ' from wishlist' : ' to wishlist')
      }
    >
      <Heart size={large ? 24 : 19} fill={saved ? 'currentColor' : 'none'} />
    </button>
  )
}
function listing(category: string) {
  return category === 'Shop all' ? 'shop' : 'shop/' + category
}
function Top() {
  const { guard, member, state, open, dialog } = useApp()
  const count = state.cart.reduce((n, l) => n + l.qty, 0)
  const nav = (
    <>
      {['Shop all', 'Jackets', 'Packs', 'Footwear'].map((k) => (
        <a key={k} href={'#' + listing(k)}>
          {k}
        </a>
      ))}
      <button onClick={() => open('rewards')}>Rewards</button>
    </>
  )
  return (
    <>
      <div className="shipping-bar">
        <Truck size={15} />
        Complimentary shipping on orders over $150
      </div>
      <header className="ridge-header">
        <button className="icon mobile" onClick={() => open('navigation')} aria-label="Menu">
          <Menu />
        </button>
        <a href="#">
          <Logo />
        </a>
        <nav>{nav}</nav>
        <div className="flex items-center gap-2">
          <button className="icon desktop" aria-label="Search" onClick={() => open('search')}>
            <Search />
          </button>
          <button className="icon" aria-label="My account" onClick={() => guard(() => go('account'))}>
            {member ? <b>{state.person?.profile.firstName?.[0]}</b> : <UserRound />}
          </button>
          <button
            className="icon"
            aria-label="Wishlist"
            onClick={() => guard(() => go('wishlist'), 'save')}
          >
            <Heart />
            {!!member?.saved.length && <i>{member.saved.length}</i>}
          </button>
          <button className="icon" aria-label="Shopping bag" onClick={() => open('bag')}>
            <ShoppingBag />
            {count > 0 && <i>{count}</i>}
          </button>
        </div>
      </header>
      {dialog === 'navigation' && (
        <Modal>
          <nav className="pad flex flex-col items-start gap-6">
            {nav}
            <button onClick={() => open('search')}>Search</button>
          </nav>
        </Modal>
      )}
    </>
  )
}
function Hero() {
  const [slide, set] = useState(0)
  const [photo, category, line1, line2, key] = [
    ['ridge', 'The alpine collection', 'Made for', 'higher ground.', 'shell'],
    ['cedar', 'The trail collection', 'Into the', 'evergreen.', 'pack'],
    ['ridgewalk', 'The insulated collection', 'Follow the', 'snow line.', 'puffer'],
  ][slide]
  const item = product(key)
  return (
    <section className={'ridge-hero slide-' + slide}>
      <img className="cover" src={image(photo)} alt="" />
      <div className="ridge-message">
        <span className="ridge-over">{category}</span>
        <h1>
          {line1}
          <br />
          {line2}
        </h1>
        <a href="#shop" className="cta">
          Shop the collection <ArrowRight size={19} />
        </a>
      </div>
      <div className="ridge-bottom">
        <div className="slide-controls">
          <button aria-label="Previous collection" onClick={() => set((slide + 2) % 3)}>
            <ArrowLeft size={18} />
          </button>
          <button aria-label="Next collection" onClick={() => set((slide + 1) % 3)}>
            <ArrowRight size={18} />
          </button>
          <span>0{slide + 1}</span>
          <i>
            <b style={{ width: ((slide + 1) * 100) / 3 + '%' }} />
          </i>
          03
        </div>
        <div className="shop-look">
          <a href={'#product/' + key}>
            <img src={image(key)} alt="" />
            <span>
              {item.name}
              <small>${item.price}</small>
            </span>
          </a>
          <Wish sku={key} />
        </div>
      </div>
    </section>
  )
}
function Grid({ list }: { list: typeof products }) {
  return (
    <div className="product-grid">
      {list.map((p) => (
        <div key={p.sku}>
          <a href={'#product/' + p.sku}>
            <div className="product-shot">
              <img src={image(p.sku)} alt={p.color + ' ' + p.name} />
            </div>
            <div className="product-name">
              <b>{p.name}</b>
              <span>${p.price}</span>
            </div>
            <small>{p.color}</small>
          </a>
          <Wish sku={p.sku} />
        </div>
      ))}
    </div>
  )
}
function Catalogue({ home = false, wishlist = false }: { home?: boolean; wishlist?: boolean }) {
  const { path, member } = useApp()
  const category = path.split('/')[1]
  const list = wishlist
    ? products.filter((p) => member?.saved.includes(p.sku))
    : category
      ? products.filter((p) => p.category === category)
      : home
        ? products.slice(0, 4)
        : products
  return (
    <section className="ridge-section">
      <div className="flex justify-between items-center gap-2 mb-7">
        <h2>{wishlist ? 'Your wishlist' : home ? 'Trail essentials' : category || 'Shop all'}</h2>
        {(home || wishlist) && (
          <a className="more" href="#shop">
            Shop all <ArrowRight size={18} />
          </a>
        )}
      </div>
      {!home && !wishlist && (
        <div className="categories">
          {['Shop all', ...new Set(products.map((p) => p.category))].map((k) => (
            <a href={'#' + listing(k)} key={k} className={path === listing(k) ? 'active' : ''}>
              {k}
            </a>
          ))}
        </div>
      )}
      {list.length ? <Grid list={list} /> : <p>Tap the heart on a product to save it here.</p>}
    </section>
  )
}
function adjust(sku: string, size: string, delta: number) {
  update((s) => {
    let line = s.cart.find((l) => l.sku === sku && l.size === size)
    if (!line) s.cart.push({ sku, size, qty: delta })
    else line.qty += delta
    s.cart = s.cart.filter((l) => l.qty > 0)
  })
}
function Detail({ sku }: { sku: string }) {
  const p = product(sku),
    { open, member } = useApp(),
    options = sizes(sku)
  const [size, set] = useState(
    options.length === 1
      ? options[0]
      : options.includes(member?.attributes.size ?? '')
        ? member!.attributes.size
        : '',
  )
  if (!p) return <Catalogue />
  return (
    <section className="ridge-section">
      <a href="#shop" className="more">
        <ArrowLeft size={17} />
        All products
      </a>
      <div className="product-detail">
        <img src={image(sku)} alt={p.name} />
        <div>
          <small className="ridge-over">{p.category}</small>
          <h2>{p.name}</h2>
          <b>${p.price}</b>
          <p>{p.copy}</p>
          <b>Colour · {p.color}</b>
          <div className="mt-6 mb-3">Size</div>
          <div className="categories">
            {options.map((v) => (
              <button className={size === v ? 'active' : ''} onClick={() => set(v)} key={v}>
                {v}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <button
              className="cta flex-1"
              disabled={!size}
              onClick={() => {
                adjust(sku, size, 1)
                open('bag')
              }}
            >
              {size ? 'Add to bag' : 'Select a size'}
            </button>
            <Wish sku={sku} large />
          </div>
          <details>
            <summary>Delivery & returns</summary>
            <p>
              Orders ship in two business days. Return unworn gear within 30 days in its original condition.
            </p>
          </details>
        </div>
      </div>
    </section>
  )
}
const total = (lines: Line[]) => lines.reduce((n, l) => n + l.qty * product(l.sku).price, 0)
export function Lines({ items, editable = false }: { items: Line[]; editable?: boolean }) {
  return (
    <>
      {items.map(({ sku, size, qty }) => (
        <div className="bag-item" key={sku + size}>
          <img src={image(sku)} alt="" />
          <div>
            <b>{product(sku).name}</b>
            <small>
              Size {size} · Qty {qty}
            </small>
            {editable && (
              <div className="flex gap-4 mt-2">
                <button onClick={() => adjust(sku, size, -1)} aria-label="Decrease quantity">
                  <Minus size={16} />
                </button>
                <button onClick={() => adjust(sku, size, 1)} aria-label="Increase quantity">
                  <Plus size={16} />
                </button>
              </div>
            )}
          </div>
          <b className="ml-auto">${qty * product(sku).price}</b>
        </div>
      ))}
    </>
  )
}
function RetailDialogs() {
  const {
    state: { cart },
    member,
    dialog,
    open,
    guard,
  } = useApp()
  const [search, set] = useState('')
  if (dialog === 'search')
    return (
      <Modal>
        <div className="pad">
          <h2>Find your gear</h2>
          <input
            type="search"
            autoFocus
            placeholder="Search products"
            value={search}
            onChange={(e) => set(e.target.value)}
          />
          {products
            .filter((p) =>
              [p.name, p.category, p.color].join(' ').toLowerCase().includes(search.toLowerCase()),
            )
            .map((p) => (
              <a className="bag-item" key={p.sku} href={'#product/' + p.sku} onClick={() => open('')}>
                <img src={image(p.sku)} alt="" />
                {p.name}
              </a>
            ))}
        </div>
      </Modal>
    )
  if (dialog === 'bag')
    return (
      <Modal>
        <div className="pad">
          <h2>Shopping bag</h2>
          {cart.length ? (
            <>
              <Lines items={cart} editable />
              <div className="flex justify-between my-5">
                <b>Subtotal</b>
                <b>${total(cart)}</b>
              </div>
              <button
                className="cta w-full"
                onClick={() => {
                  open('')
                  guard(() => open('checkout'))
                }}
              >
                Checkout <ArrowRight size={17} />
              </button>
            </>
          ) : (
            <>
              <p>Your bag is empty.</p>
              <button
                className="cta"
                onClick={() => {
                  open('')
                  go('shop')
                }}
              >
                Shop all
              </button>
            </>
          )}
        </div>
      </Modal>
    )
  if (dialog === 'checkout' && member)
    return (
      <Modal>
        <div className="pad">
          <h2>Delivery details</h2>
          <p>Preview checkout · No payment or shipment.</p>
          <Form
            label={'Place order · $' + total(cart)}
            submit={(d) => {
              changeMember((m, s) => {
                Object.assign(s.person!.profile, values(d, shipping))
                const order = {
                  id: 'RO-' + (1051 + m.orders.length),
                  time: new Date().toISOString(),
                  lines: s.cart,
                  total: total(s.cart),
                }
                m.orders.unshift(order)
                if (m.choices.rewards) m.points += order.total
                s.cart = []
                event(s, 'Order placed · ' + order.id)
              })
              open('placed')
            }}
          >
            <Shipping />
          </Form>
        </div>
      </Modal>
    )
  if (dialog === 'placed')
    return (
      <Done title="Thanks for your order">
        <p>Your preview order appears in your order history.</p>
        <button
          className="under"
          onClick={() => {
            open('')
            go('account/orders')
          }}
        >
          View orders
        </button>
      </Done>
    )
  if (dialog === 'rewards')
    return (
      <Modal>
        <div className="pad">
          <h2>Ridgeline Rewards</h2>
          <p>
            Earn one point for every dollar you spend on gear. Get early access to our seasonal collections.
          </p>
          {member?.choices.rewards ? (
            <b>{member.points} points</b>
          ) : (
            <button
              className="cta"
              onClick={() => {
                open('')
                guard(() => open('rewards-confirm'), 'register')
              }}
            >
              Join Rewards
            </button>
          )}
        </div>
      </Modal>
    )
  if (dialog === 'rewards-confirm' && member)
    return member.choices.rewards ? (
      <Done title="Welcome to Rewards" />
    ) : (
      <Modal>
        <div className="pad">
          <h2>Join Rewards</h2>
          <p>Start earning points on your next order.</p>
          <button
            className="cta"
            onClick={() => {
              changeMember((_, s) => choices(s, { rewards: true }))
              open('rewards')
            }}
          >
            Confirm membership
          </button>
        </div>
      </Modal>
    )
  return null
}
export default function Ridgeline() {
  const { path } = useApp(),
    [area, id] = path.split('/')
  return (
    <>
      <Top />
      {area === 'account' ? (
        <Account />
      ) : area === 'shop' || area === 'wishlist' ? (
        <Catalogue wishlist={area === 'wishlist'} />
      ) : area === 'product' ? (
        <Detail key={id} sku={id} />
      ) : (
        <>
          <Hero />
          <Catalogue home />
          <section className="ridge-promo">
            <img src={image('cedar')} alt="Photographer exploring a cedar forest" />
            <div>
              <h2>Ridgeline Rewards</h2>
              <p>Make every mile count. Earn points on gear and shop new collections early.</p>
              <a href="#account" className="cta">
                My membership <ArrowRight size={18} />
              </a>
            </div>
          </section>
        </>
      )}
      <RetailDialogs />
    </>
  )
}
