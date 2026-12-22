export const sites = ['ridgeline', 'summitfuel', 'wildbound'] as const
export type Brand = (typeof sites)[number]
export interface Site {
  name: string
  short: string
  sector: string
  folder: string
  hero: string
  accent: string
  paper: string
  font: string
  title: string
  required: string[]
  fields: Record<string, [string, ...string[]]>
  choices: Record<string, string>
  join: string[]
  terms: string
  privacy: string
  destination: string
}
export const brands: Record<Brand, Site> = {
  ridgeline: {
    name: 'Ridgeline Outfitters',
    short: 'Ridgeline',
    sector: 'Retail & e-commerce',
    folder: 'ridgeline-outfitters',
    hero: 'ridge',
    accent: '#1b4235',
    paper: '#fafaf7',
    font: '"Manrope Variable",sans-serif',
    title: 'Join Ridgeline',
    required: ['firstName', 'lastName'],
    destination: 'account',
    fields: {
      activities: ['Preferred outdoor activities', 'Hiking', 'Camping', 'Climbing', 'Running', 'Skiing'],
      size: ['Clothing size', 'XS', 'S', 'M', 'L', 'XL', 'XXL'],
      categories: ['Favourite product categories', 'Jackets', 'Packs', 'Footwear', 'Fleece', 'Accessories'],
    },
    choices: {
      promos: 'Promotional emails',
      rewards: 'Ridgeline Rewards membership',
      announcements: 'New product announcements',
    },
    join: ['rewards', 'promos'],
    terms:
      'You may use your personal account to save gear and place orders. Earn one Rewards point per dollar on eligible purchases. Points have no cash value and cannot be transferred.',
    privacy:
      'We use your sizes, saved gear and order information for shopping and returns. We send new product announcements and offers only with your permission.',
  },
  summitfuel: {
    name: 'Summit Fuel',
    short: 'Summit Fuel',
    sector: 'Consumer packaged goods',
    folder: 'summit-fuel',
    hero: 'fuel',
    accent: '#ff5100',
    paper: '#fff',
    font: '"Inter Variable",sans-serif',
    title: 'Join the crew',
    required: ['firstName'],
    destination: 'account',
    fields: {
      sports: ['Favourite sports', 'Running', 'Cycling', 'Hiking', 'Strength', 'Swimming'],
      flavour: ['Preferred flavour', 'Blood orange', 'Lemon lime', 'Wild berry'],
      training: ['Training frequency', 'Once a week', '2–3 times a week', '4–5 times a week', 'Every day'],
      interests: ['Product interests', 'Hydration', 'Protein', 'Energy'],
    },
    choices: {
      promos: 'Promotional emails',
      sampling: 'Sample campaign updates',
      competition: 'Competition participation',
      sms: 'SMS marketing',
    },
    join: ['sampling', 'promos'],
    terms:
      'One hydration sample and one race weekend entry per adult. No purchase is necessary. The selected winner will be contacted by email.',
    privacy:
      'We use delivery details to arrange samples and maintain a separate record of race entries. Text messages, product news and offers are optional.',
  },
  wildbound: {
    name: 'Wildbound Magazine',
    short: 'Wildbound',
    sector: 'Media & publishing',
    folder: 'wildbound-magazine',
    hero: 'wild',
    accent: '#792033',
    paper: '#fbf8ee',
    font: '"Newsreader Variable",Georgia,serif',
    title: 'Become a reader',
    required: ['firstName'],
    destination: 'account',
    fields: {
      reading: ['Reading interests', 'Travel', 'Mountaineering', 'Photography', 'Hiking', 'Exploration'],
      destination: ['Favourite destination', 'Canada', 'Norway', 'Italy', 'United States'],
    },
    choices: {
      newsletter: 'Weekly adventure newsletter',
      personalized: 'Personalized recommendations',
      offers: 'Subscription offers',
    },
    join: ['newsletter', 'personalized'],
    terms:
      'A reader account includes access to our featured member story. Digital subscribers can read the entire archive. Stories and photographs are for personal reading.',
    privacy:
      'Your library and reading interests stay with Wildbound. We tailor story suggestions only with your permission. Newsletter preferences are independent of your subscription.',
  },
}
const path = location.pathname.split('/')[1]
export const site: Brand = path as Brand
export const brand = brands[site]
export const image = (k: string) => '/images/' + k + '.webp'
export const logo = (b: string, white = false, symbol = false) =>
  '/brands/' +
  (brands[b as Brand]?.folder ?? 'meridian-lifestyle-group') +
  '/logos/' +
  (symbol ? 'symbol' : 'wordmark') +
  (white ? '-white' : '-primary') +
  '.png'
export const example: Fields = {
  firstName: 'Alex',
  lastName: 'Morgan',
  email: 'alex@example.com',
  phone: '+1 604 555 0186',
  country: 'Canada',
  language: 'English',
  address: '48 Cedar Lane',
  city: 'Vancouver',
  postal: 'V6B 1A1',
}
export const labels: Fields = {
  firstName: 'First name',
  lastName: 'Last name',
  email: 'Email address',
  phone: 'Phone number',
  language: 'Preferred language',
  country: 'Country',
  address: 'Street address',
  city: 'City',
  postal: 'Postal code',
}
export const shipping = ['firstName', 'lastName', 'address', 'city', 'postal', 'country']
export const countries = [
  'Canada',
  'United States',
  'United Kingdom',
  'Germany',
  'France',
  'Sweden',
  'Norway',
  'Australia',
  'Japan',
  'Italy',
  'Spain',
  'Netherlands',
  'Singapore',
  'New Zealand',
  'Ireland',
  'Switzerland',
  'India',
  'Mexico',
  'Brazil',
  'Denmark',
  'Austria',
  'Belgium',
  'Portugal',
  'South Africa',
]
export type Fields = Record<string, string>
export type Choices = Record<string, boolean>
