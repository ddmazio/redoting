import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { Icon } from './icons'
import { BodyQuestion, Connections, Disconnected, Home, HoldOn, PartnerQuestion, Processing } from './screens/home'
import { After, Arrived, Declined, Live, Match, MatchProfile, NobodyNearby, Report, Safety, Searching, Tracking, Waiting } from './screens/match'
import { Birthday, City, Code, Phone, Connected, Consent, Gender, Interests, LookingFor, Name, Pause, Permissions, Photos, Preferences, SignIn, TingCode, Trouble } from './screens/onboarding'
import { EditProfile, InterestsPrefs, Language, Notifications, Privacy, Profile } from './screens/profile'
import { Summary } from './screens/summary'
import { buzz, demoProfile, StateProvider, useApp } from './state'

/** Figma frame number → route, used by the screen index beside the phone. */
const FLOWS: { name: string; screens: [string, string, string][] }[] = [
  { name: 'Onboarding', screens: [['01', 'Splash', '/'], ['03', 'Sign In', '/sign-in'], ['53', 'Trouble Signing In', '/trouble'], ['04', 'Phone Number', '/signup/phone'], ['36', 'Verification Code', '/signup/code'], ['05', 'First Name', '/signup/name'], ['06', 'Birthday', '/signup/birthday'], ['07', 'Look at you', '/signup/nice'], ['08', 'Gender', '/signup/gender'], ['09', 'Looking for', '/signup/looking-for'], ['10', 'Preferences', '/signup/preferences'], ['11', 'Add a Photo', '/signup/photos'], ['12', 'Interests', '/signup/interests'], ['13', 'Perfect', '/signup/perfect'], ['14', 'City', '/signup/city'], ['15', 'Ting Code', '/signup/ting-code'], ['37', 'Ting Connected', '/signup/connected'], ['38', 'Permissions', '/signup/permissions'], ['39', 'Body Data Consent', '/signup/consent']] },
  { name: 'Questions', screens: [['16', 'Hold on', '/questions'], ['17', 'Body Question', '/questions/body'], ['18', 'Partner Question', '/questions/partner'], ['19', 'Processing', '/questions/processing']] },
  { name: 'Home & Connections', screens: [['40', 'Home', '/home'], ['45', 'Connections', '/connections'], ['33', 'My Profile', '/profile'], ['49', 'Ting Disconnected', '/device']] },
  { name: 'Match → Meeting', screens: [['28', 'Searching', '/search'], ['48', 'Nobody Nearby', '/search/none'], ['29', 'Match', '/match'], ['41', 'Match Profile', '/match/profile'], ['42', 'Waiting', '/match/waiting'], ['47', 'Match Declined', '/match/declined'], ['30', 'Match Tracking', '/match/tracking'], ['46', 'Safety', '/match/safety'], ['32', 'Report', '/match/report'], ['31', 'Arrived', '/match/arrived'], ['43', 'Interaction Live', '/live'], ['44', 'After the Meeting', '/after']] },
  { name: 'Interaction Summary', screens: [['20', 'Ting Score', '/summary/score?i=i-carlos'], ['21', 'Heartbeat', '/summary/heartbeat?i=i-carlos'], ['22', 'Body Temperature', '/summary/temperature?i=i-carlos'], ['23', 'Posture', '/summary/posture?i=i-carlos'], ['24', 'Empty states', '/summary/score?d=0']] },
  { name: 'Profile & Settings', screens: [['34', 'Edit Profile', '/profile/edit'], ['52', 'Interests & Preferences', '/profile/preferences'], ['35', 'Language', '/profile/language'], ['51', 'Notifications', '/profile/notifications'], ['50', 'Privacy & Data', '/profile/privacy']] },
]

/** ?rec in the address hides everything but the screen; ?rec=off brings the panel back. Kept for the tab. */
const REC = (() => {
  const q = new URLSearchParams(window.location.search).get('rec')
  try {
    if (q !== null) sessionStorage.setItem('ting-rec', q === 'off' ? '' : '1')
    return !!sessionStorage.getItem('ting-rec')
  } catch { return q !== null && q !== 'off' }
})()

function useFramed() {
  const q = '(min-width: 761px) and (min-height: 600px)'
  const [m, setM] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const f = () => setM(mq.matches)
    mq.addEventListener('change', f)
    return () => mq.removeEventListener('change', f)
  }, [])
  return m
}

function Panel() {
  const { pathname, search } = useLocation()
  const nav = useNavigate()
  const { s, set, reset } = useApp()
  const here = pathname + search
  return (
    <aside className="panel" aria-label="Prototype controls">
      <h1>ting</h1>
      <p>Navigable prototype of the Ting 2.0 design. Use it like an app, or jump to any screen. Everything you type stays in this browser.</p>
      <div className="actions">
        <button type="button" className="pill" onClick={() => { reset(); nav('/') }}>Start over</button>
        {!s.onboarded && <button type="button" className="pill" onClick={() => { set(demoProfile()); nav('/home') }}>Skip sign-up</button>}
        <button type="button" className="pill" onClick={() => { set({ passed: [], current: null }); nav('/search') }}>New match</button>
      </div>
      <nav aria-label="All screens">
        {FLOWS.map(f => (
          <div key={f.name}>
            <h2>{f.name}</h2>
            {f.screens.map(([n, t, to]) => {
              const on = to === here || (to.split('?')[0] === pathname && to.split('?')[0] !== '/summary/score')
              return <Link key={n} to={to} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined}><span>{n}</span>{t}</Link>
            })}
          </div>
        ))}
      </nav>
    </aside>
  )
}

function Banner() {
  const { banner, dismiss } = useApp()
  if (!banner) return null
  const fill = () => { window.dispatchEvent(new Event('ting:fill-code')); dismiss() }
  return (
    <button type="button" className="banner" role="status" onClick={fill}>
      <span className="app" style={banner.app === 'Messages' ? { background: '#34c759' } : undefined}>{banner.app === 'Messages' ? <Icon name="message" size={20} /> : 'ting'}</span>
      <span style={{ flex: 1 }}><small>{banner.app} · now</small><b>{banner.title}</b><span>{banner.body}</span></span>
    </button>
  )
}

function DeviceFrame() {
  const framed = useFramed()
  const loc = useLocation()
  const [shake, setShake] = useState(false)
  useEffect(() => {
    const f = () => { buzz([200, 100, 200]); setShake(true); window.setTimeout(() => setShake(false), 700) }
    window.addEventListener('ting:buzz', f)
    return () => window.removeEventListener('ting:buzz', f)
  }, [])
  const [k, setK] = useState(1)
  useEffect(() => {
    const f = () => setK(Math.min(1, (window.innerHeight - (REC ? 0 : 64)) / 874))
    f(); window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
  }, [])
  return (
    <div className="device-wrap" style={{ ['--k' as string]: framed ? k : 1 }}>
    <div className={`device ${framed ? 'framed' : ''}`} style={shake ? { animation: 'shake .12s linear 5' } : undefined}>
      <Banner />
      <Routes location={loc} key={loc.pathname === '/' ? '/sign-in' : loc.pathname.startsWith('/summary/') ? '/summary' : loc.pathname}>
        <Route path="/" element={<SignIn intro />} />
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/trouble" element={<Trouble />} />
        <Route path="/signup/phone" element={<Phone />} />
        <Route path="/signup/code" element={<Code />} />
        <Route path="/signup/name" element={<Name />} />
        <Route path="/signup/birthday" element={<Birthday />} />
        <Route path="/signup/nice" element={<Pause label="Look at you" title="Look at you!" sub="You’re a natural, honestly" tone="lilac" glow="#c4b5fd" next="/signup/gender" />} />
        <Route path="/signup/gender" element={<Gender />} />
        <Route path="/signup/looking-for" element={<LookingFor />} />
        <Route path="/signup/preferences" element={<Preferences />} />
        <Route path="/signup/photos" element={<Photos />} />
        <Route path="/signup/interests" element={<Interests />} />
        <Route path="/signup/perfect" element={<Pause label="Perfect" title="Perfect!" sub="Well aren’t you quite the catch?" tone="coral" glow="#ffb59a" next="/signup/city" />} />
        <Route path="/signup/city" element={<City />} />
        <Route path="/signup/ting-code" element={<TingCode />} />
        <Route path="/signup/connected" element={<Connected />} />
        <Route path="/signup/permissions" element={<Permissions />} />
        <Route path="/signup/consent" element={<Consent />} />
        <Route path="/questions" element={<HoldOn />} />
        <Route path="/questions/body" element={<BodyQuestion />} />
        <Route path="/questions/partner" element={<PartnerQuestion />} />
        <Route path="/questions/processing" element={<Processing />} />
        <Route path="/home" element={<Home />} />
        <Route path="/connections" element={<Connections />} />
        <Route path="/device" element={<Disconnected />} />
        <Route path="/search" element={<Searching />} />
        <Route path="/search/none" element={<NobodyNearby />} />
        <Route path="/match" element={<Match />} />
        <Route path="/match/profile" element={<MatchProfile />} />
        <Route path="/match/waiting" element={<Waiting />} />
        <Route path="/match/declined" element={<Declined />} />
        <Route path="/match/tracking" element={<Tracking />} />
        <Route path="/match/safety" element={<Safety />} />
        <Route path="/match/report" element={<Report />} />
        <Route path="/match/arrived" element={<Arrived />} />
        <Route path="/live" element={<Live />} />
        <Route path="/after" element={<After />} />
        <Route path="/summary" element={<Navigate to="/summary/score" replace />} />
        <Route path="/summary/:metric" element={<Summary />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/profile/edit" element={<EditProfile />} />
        <Route path="/profile/photos" element={<Photos edit />} />
        <Route path="/profile/preferences" element={<InterestsPrefs />} />
        <Route path="/profile/language" element={<Language />} />
        <Route path="/profile/location" element={<City edit />} />
        <Route path="/profile/notifications" element={<Notifications />} />
        <Route path="/profile/privacy" element={<Privacy />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
    </div>
  )
}

export default function App() {
  const framed = useFramed()
  return (
    <StateProvider>
      <BrowserRouter>
        <div className={`shell ${REC ? 'rec' : ''}`}>
          <DeviceFrame />
          {framed && !REC && <Panel />}
        </div>
      </BrowserRouter>
    </StateProvider>
  )
}
