import { useState } from 'react'
import { ArrowRight, ArrowUpRight, ChevronLeft, Menu, UserRound, Zap } from 'lucide-react'
import { brand, image, shipping } from '../shared/brands'
import { changeMember, choices, event } from '../shared/demo'
import {
  Done,
  Form,
  go,
  Logo,
  Modal,
  OptIns,
  Select,
  Shipping,
  Tick,
  useApp,
  values,
  decisions,
} from '../shared/ui'
import { Account } from '../shared/Account'
import './style.css'
const range = [
  [
    'can',
    'Hydration',
    'Blood orange',
    'Sparkling citrus with a sharp finish. A ready-to-drink electrolyte blend in a chilled 330 ml can.',
  ],
  [
    'powder',
    'Electrolytes',
    'Lemon lime',
    'A bright, tart hydration powder for your training bottle. Twenty servings in a resealable pouch.',
  ],
  [
    'protein',
    'Protein bar',
    'Salted caramel',
    'A soft centre, roasted nuts and a caramel crunch. Packed individually for the trip home.',
  ],
  [
    'gel',
    'Energy gel',
    'Wild berry',
    'A smooth berry gel in a slim, tear-open sachet that slips into your running belt.',
  ],
]
function useSample() {
  const { guard, open } = useApp()
  return () => {
    open('')
    guard(() => open('sample'), 'sample')
  }
}
function Header() {
  const { dialog, open, guard, member, state } = useApp()
  const nav = (
    <>
      <a href="#products" onClick={() => open('')}>
        Products
      </a>
      <button onClick={() => open('quiz')}>Fuel finder</button>
      <a href="#competition" onClick={() => open('')}>
        Win a race weekend
      </a>
    </>
  )
  const sample = useSample()
  return (
    <header className="fuel-top">
      <button className="icon mobile" aria-label="Menu" onClick={() => open('menu')}>
        <Menu />
      </button>
      <a href="#">
        <Logo />
      </a>
      <nav>{nav}</nav>
      <div className="flex items-center gap-4">
        <button aria-label="My account" className="icon" onClick={() => guard(() => go('account'))}>
          {member ? state.person?.profile.firstName[0] : <UserRound />}
        </button>
        <button onClick={sample} className="fuel-btn">
          Free sample <ArrowUpRight size={17} />
        </button>
      </div>
      {dialog === 'menu' && (
        <Modal>
          <div className="pad flex flex-col items-start gap-6">{nav}</div>
        </Modal>
      )}
    </header>
  )
}
function Quiz() {
  const [step, set] = useState(0)
  const [answers, record] = useState<string[]>([])
  const { open, member } = useApp()
  const questions = [
    ['How do you train?', ...brand.fields.sports.slice(1)],
    ['How often?', ...brand.fields.training.slice(1)],
    ['What’s your goal?', 'Stay hydrated', 'Refuel after training', 'Energy on the move'],
  ]
  const index =
    answers[2] === 'Refuel after training'
      ? 2
      : answers[2] === 'Energy on the move'
        ? 3
        : answers[1] === 'Once a week'
          ? 0
          : 1
  return (
    <Modal>
      <div className="pad quiz">
        {step < 3 ? (
          <>
            <small>FUEL FINDER　/　0{step + 1} OF 03</small>
            <h2>{questions[step][0]}</h2>
            {questions[step].slice(1).map((option) => (
              <button
                className="response"
                key={option}
                onClick={() => {
                  record([...answers.slice(0, step), option])
                  set(step + 1)
                }}
              >
                {option}
                <ArrowRight size={18} />
              </button>
            ))}
          </>
        ) : (
          <>
            <small>YOUR MATCH</small>
            <img src={image(range[index][0])} alt={range[index][1]} className="mx-auto my-4 w-40" />
            <h2>{range[index][1]}</h2>
            <p>{range[index][3]}</p>
            <button
              className="cta w-full"
              onClick={() => {
                if (member)
                  changeMember((m, s) => {
                    Object.assign(m.attributes, {
                      sports: answers[0],
                      training: answers[1],
                      interests: ['Hydration', 'Hydration', 'Protein', 'Energy'][index],
                    })
                    event(s, 'Fuel finder preferences saved', 'Profile')
                  })
                open('')
                go('product/' + index)
              }}
            >
              {member ? 'Save preferences & view' : 'View product'}
              <ArrowRight size={18} />
            </button>
          </>
        )}
        {!!step && (
          <button className="flex items-center mt-5" onClick={() => set(step - 1)}>
            <ChevronLeft size={17} /> Back
          </button>
        )}
      </div>
    </Modal>
  )
}
function Campaigns() {
  const { dialog, member } = useApp()
  if (dialog === 'quiz') return <Quiz />
  if (!member) return null
  if (dialog === 'sample') {
    if (member.sample)
      return (
        <Done title="Sample claimed">
          <p>
            Your {member.attributes.flavour} hydration sample is reserved. One per customer. No shipment is
            made in this preview.
          </p>
        </Done>
      )
    return (
      <Modal label="Free hydration sample">
        <div className="pad">
          <h2>Pick your flavour</h2>
          <p>One free hydration sample. No purchase required.</p>
          <Form
            label="Claim my free sample"
            submit={(d) => {
              changeMember((m, s) => {
                Object.assign(s.person!.profile, values(d, shipping))
                m.attributes.flavour = String(d.get('flavour'))
                m.sample = new Date().toISOString()
                event(s, 'Summit Fuel profile extended', 'Profile')
                choices(s, decisions(d, brand.join))
                event(s, 'Sample claimed · ' + m.attributes.flavour)
              })
            }}
          >
            <Select
              label="Sample flavour"
              name="flavour"
              items={brand.fields.flavour.slice(1)}
              value={member.attributes.flavour}
              required
            />
            <Shipping />
            <small>Optional · Summit Fuel only</small>
            <OptIns keys={brand.join} existing={member.choices} />
          </Form>
        </div>
      </Modal>
    )
  }
  if (dialog === 'entry')
    return member.entry ? (
      <Done title="You’re entered">
        <p>Your race weekend entry has been recorded in this preview.</p>
      </Done>
    ) : (
      <Modal>
        <div className="pad">
          <h2>Race weekend</h2>
          <p>
            Enter the draw for two places at the Alpine 25K, two nights in Chamonix and a season’s supply of
            Summit Fuel.
          </p>
          <Form
            label="Enter competition"
            submit={() =>
              changeMember((m, s) => {
                choices(s, { competition: true })
                m.entry = new Date().toISOString()
                event(s, 'Race weekend entry received')
              })
            }
          >
            <Tick id="entry" required>
              I’m 18 or older and agree to participate in the competition.
            </Tick>
          </Form>
        </div>
      </Modal>
    )
  return null
}
function Race() {
  const { guard, open } = useApp()
  return (
    <section className="race">
      <img className="cover" src={image('race')} alt="Runner on a volcanic trail" />
      <div>
        <span>ALPINE 25K　 /　 CHAMONIX</span>
        <h2>
          Win a race
          <br />
          weekend.
        </h2>
        <button className="fuel-btn" onClick={() => guard(() => open('entry'))}>
          Enter now <ArrowUpRight />
        </button>
      </div>
    </section>
  )
}
function Products() {
  const { open } = useApp()
  return (
    <section className="fuel-range">
      <div className="flex justify-between items-center gap-4 mb-9">
        <h2>The line-up</h2>
        <button onClick={() => open('quiz')}>
          Take the quiz <ArrowUpRight size={18} />
        </button>
      </div>
      <div className="fuel-grid">
        {range.map(([img, title, flavour], i) => (
          <a href={'#product/' + i} key={img}>
            <div>
              <img src={image(img)} alt={title} />
            </div>
            <h3>
              {title} <ArrowUpRight />
            </h3>
            <p>{flavour}</p>
          </a>
        ))}
      </div>
    </section>
  )
}
function Hero() {
  const sample = useSample(),
    { open } = useApp()
  return (
    <>
      <section className="fuel-hero">
        <img src={image('fuel')} alt="Ice-cold Summit Fuel blood orange hydration with a splash of water" />
        <div className="fuel-copy">
          <span>
            <Zap fill="currentColor" size={17} /> Blood orange hydration
          </span>
          <h1>
            Fuel your
            <br /> <em>next.</em>
          </h1>
          <p>
            Big citrus flavour. Ice-cold electrolytes.
            <br />
            Try your first can on us.
          </p>
          <div className="flex gap-7 items-center">
            <button className="fuel-btn" onClick={sample}>
              Claim free sample <ArrowRight size={19} />
            </button>
            <button onClick={() => open('quiz')} className="fuel-text">
              Find my fuel <ArrowUpRight size={17} />
            </button>
          </div>
        </div>
      </section>
      <div className="ticker">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i}>
            {['Electrolytes', 'Zero sugar', 'Real citrus', 'Built for endurance'].map((t) => (
              <span key={t}>
                <i />
                {t}
              </span>
            ))}
          </div>
        ))}
      </div>
    </>
  )
}
export default function Summit() {
  const { path, open } = useApp(),
    sample = useSample()
  const item = path.startsWith('product/') && range[Number(path.slice(8))]
  return (
    <>
      <Header />
      {path.startsWith('account') ? (
        <Account />
      ) : path === 'competition' ? (
        <Race />
      ) : item ? (
        <section className="fuel-detail">
          <img src={image(item[0])} alt={item[1]} />
          <div>
            <a href="#products" className="under">
              All products
            </a>
            <h2>{item[1]}</h2>
            <strong>{item[2]}</strong>
            <p>{item[3]}</p>
            <button className="fuel-btn" onClick={sample}>
              Try free hydration <ArrowRight />
            </button>
            <button className="fuel-text" onClick={() => open('quiz')}>
              Find my fuel <ArrowUpRight />
            </button>
          </div>
        </section>
      ) : (
        <>
          {path !== 'products' && <Hero />}
          <Products />
          <Race />
        </>
      )}
      <Campaigns />
    </>
  )
}
