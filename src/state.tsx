import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { PEOPLE } from './data'

export type Interaction = {
  id: string
  name: string
  first: string
  pronoun: 'he' | 'she' | 'they'
  gradient: [string, string]
  day: number // 0 = Monday
  when: string
  score: number
  status: 'mutual' | 'pending' | 'ended'
  feelings: string[]
  seeAgain: boolean | null
  hasData: boolean
  seconds: number
  avatar?: string
}

export type State = {
  signedIn: boolean
  onboarded: boolean
  phoneCountry: string
  phone: string
  firstName: string
  lastName: string
  username: string
  email: string
  birth: { y: string; m: string; d: string }
  gender: string
  showGender: boolean
  lookingFor: string[]
  preferences: string[]
  photos: string[]
  interests: string[]
  city: string
  tingCode: string
  device: { connected: boolean; battery: number }
  permissions: { location: boolean; bluetooth: boolean; notifications: boolean }
  consent: boolean
  answers: { body: number | null; partner: number | null }
  notif: Record<string, boolean>
  privacy: { record: boolean; shareScore: boolean }
  language: string
  interactions: Interaction[]
  passed: string[]
  current: string | null // person id of the current match
  live: { startedAt: number | null; interactionId: string | null }
  notifyWhenNearby: boolean
}

const seedInteractions = (): Interaction[] => [
  { id: 'i-carlos', name: 'Carlos Alberto', first: 'Carlos', pronoun: 'he', gradient: ['#f7a588', '#7fd9b5'], day: 4, when: 'Fri', score: 80, status: 'mutual', feelings: ['Warm', 'Curious'], seeAgain: true, hasData: true, seconds: 768, avatar: '/carlos-avatar.jpg' },
  { id: 'i-miguel', name: 'Miguel R.', first: 'Miguel', pronoun: 'he', gradient: ['#7fd9b5', '#b9a6fb'], day: 3, when: 'Thu', score: 64, status: 'pending', feelings: ['Comfortable'], seeAgain: true, hasData: true, seconds: 540 },
  { id: 'i-joao', name: 'João P.', first: 'João', pronoun: 'he', gradient: ['#b9a6fb', '#f7a588'], day: 1, when: 'Tue', score: 52, status: 'ended', feelings: ['Awkward'], seeAgain: false, hasData: true, seconds: 410 },
  { id: 'i-rafael', name: 'Rafael S.', first: 'Rafael', pronoun: 'he', gradient: ['#f7a588', '#e6deff'], day: -1, when: 'Last week', score: 71, status: 'mutual', feelings: ['Electric'], seeAgain: true, hasData: false, seconds: 1220 },
]

export const initialState = (): State => ({
  signedIn: false,
  onboarded: false,
  phoneCountry: '+351',
  phone: '',
  firstName: '',
  lastName: '',
  username: '',
  email: '',
  birth: { y: '', m: '', d: '' },
  gender: '',
  showGender: true,
  lookingFor: [],
  preferences: [],
  photos: [],
  interests: [],
  city: '',
  tingCode: '',
  device: { connected: false, battery: 82 },
  permissions: { location: true, bluetooth: true, notifications: true },
  consent: false,
  answers: { body: null, partner: null },
  notif: { nearby: true, saidYes: true, close: true, summary: true, tips: false },
  privacy: { record: true, shareScore: false },
  language: 'English (US)',
  interactions: seedInteractions(),
  passed: [],
  current: null,
  live: { startedAt: null, interactionId: null },
  notifyWhenNearby: false,
})

// A finished demo profile, used by the "skip onboarding" shortcut.
export const demoProfile = (): Partial<State> => ({
  signedIn: true, onboarded: true, phone: '999 222 555', firstName: 'Tessa', lastName: 'Silva', username: '@tessa', email: 'tessa.silva@gmail.com',
  birth: { y: '2001', m: '06', d: '10' }, gender: 'Women', lookingFor: ['Men'], preferences: ['Long-term relationship', 'Friendship'],
  interests: ['Music', 'Coffee', 'Travel', 'Movies', 'Books'], photos: ['/photos/woman-1.jpg'], city: 'Lisboa', tingCode: '39145', device: { connected: true, battery: 82 }, consent: true,
  answers: { body: 1, partner: 0 },
})

const KEY = 'ting-prototype-v1'
function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const st: State = { ...initialState(), ...JSON.parse(raw) }
      // Older saves predate the Carlos photo.
      st.interactions = st.interactions.map(i => i.name === 'Carlos Alberto' && !i.avatar ? { ...i, avatar: '/carlos-avatar.jpg' } : i)
      // Older saves could hold two photos.
      st.photos = st.photos.slice(0, 1)
      return st
    }
  } catch { /* storage unavailable */ }
  return initialState()
}

export type Banner = { app: string; title: string; body: string } | null

type Ctx = {
  s: State
  set: (patch: Partial<State> | ((s: State) => Partial<State>)) => void
  reset: () => void
  banner: Banner
  notify: (b: NonNullable<Banner>, ms?: number) => void
  dismiss: () => void
  person: (id: string | null) => (typeof PEOPLE)[number] | undefined
}
const C = createContext<Ctx | null>(null)

export function StateProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<State>(load)
  const [banner, setBanner] = useState<Banner>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* quota or private mode */ }
  }, [s])

  const set = useCallback<Ctx['set']>(patch => setS(prev => ({ ...prev, ...(typeof patch === 'function' ? patch(prev) : patch) })), [])
  const reset = useCallback(() => setS(initialState()), [])
  const notify = useCallback<Ctx['notify']>((b, ms = 4200) => {
    setBanner(b)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setBanner(null), ms)
  }, [])
  const dismiss = useCallback(() => { window.clearTimeout(timer.current); setBanner(null) }, [])
  const person = useCallback((id: string | null) => PEOPLE.find(p => p.id === id), [])

  const value = useMemo(() => ({ s, set, reset, banner, notify, dismiss, person }), [s, set, reset, banner, notify, dismiss, person])
  return <C.Provider value={value}>{children}</C.Provider>
}

export function useApp() {
  const c = useContext(C)
  if (!c) throw new Error('useApp outside provider')
  return c
}

export const buzz = (pattern: number | number[]) => {
  try { navigator.vibrate?.(pattern) } catch { /* not supported */ }
}
