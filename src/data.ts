// Mock content for the prototype. Text comes from the Ting 2.0 Figma file.

export const INTERESTS = ['Music', 'Self Care', 'Craft', 'Theater', 'Coffee', 'Fashion', 'Travel', 'Movies', 'Parties', 'Make up', 'Science', 'TV Series', 'STEM', 'Books', 'Social Media', 'Gym', 'Food', 'Sports']
export const LOOKING_FOR = ['Long-term relationship', 'Short-term relationship', 'We’ll see...', 'Friendship', 'Hangout']
export const GENDERS = ['Women', 'Men', 'Non-binary']
export const LANGUAGES = { suggested: ['English (US)', 'English (UK)'], others: ['Italian', 'Spanish', 'Arabic', 'Indonesia', 'Portuguese', 'French', 'Russian', 'Vietnamese'] }
export const CITIES = ['Lisboa', 'Porto', 'Coimbra', 'Braga', 'Faro', 'Aveiro', 'Setúbal', 'Évora', 'Funchal', 'Ponta Delgada']

export const BODY_QUESTION = {
  q: 'When you feel a real connection with someone, what does your body tell you first?',
  options: ['My body relaxes', 'My heart beats faster', 'I am more present in the moment', 'Warmth or chills run through my body'],
}
export const PARTNER_QUESTION = {
  q: 'Before you meet, what truth would you most like to know about them?',
  hint: 'This will be for the person you are about to meet to answer',
  options: [
    'What kind of energy are you bringing with you today?',
    'How do you usually take care of yourself when things get overwhelming?',
    'What’s something you won’t compromise in your relationships?',
    'How do you tend to react when you and someone don’t agree?',
  ],
}
export const FEELINGS = ['Electric', 'Warm', 'Comfortable', 'Curious', 'Awkward', 'Not for me']

export type Person = {
  id: string
  name: string
  first: string
  age: number
  pronoun: 'he' | 'she' | 'they'
  match: number
  distance: number // meters
  traits: string[]
  answers: string[] // answer to each PARTNER_QUESTION option, same order
  gradient: [string, string]
  accepts: boolean // whether they say yes after you like them
  photo?: string
  avatar?: string
}

export const PEOPLE: Person[] = [
  {
    id: 'carlos', name: 'Carlos Alberto', first: 'Carlos', age: 28, pronoun: 'he', match: 78, distance: 10,
    traits: ['Music', 'Coffee', 'Travel', 'Books', 'Movies', 'Long-term', 'Theater', 'Food'],
    answers: [
      '“Calm and curious, with a little bit of nerves, honestly.”',
      '“A long walk by the river, no phone. It resets everything.”',
      '“Honesty, even when it’s awkward.”',
      '“I go quiet first, then I want to talk it through.”',
    ],
    gradient: ['#8fe3c3', '#ffb59a'], accepts: true, photo: '/carlos.jpg', avatar: '/carlos-avatar.jpg',
  },
  {
    id: 'miguel', name: 'Miguel R.', first: 'Miguel', age: 26, pronoun: 'he', match: 64, distance: 40,
    traits: ['Music', 'Travel', 'Sports', 'Food', 'Friendship'],
    answers: [
      '“Good energy, a bit tired after work, but happy to be out.”',
      '“Gym and a playlist. Works every time.”',
      '“Respect for my time and my friends.”',
      '“I try to joke first, then listen.”',
    ],
    gradient: ['#7fd9b5', '#b9a6fb'], accepts: false,
  },
  {
    id: 'rafael', name: 'Rafael S.', first: 'Rafael', age: 27, pronoun: 'he', match: 71, distance: 25,
    traits: ['Coffee', 'Books', 'Science', 'Movies', 'Travel', 'Long-term'],
    answers: [
      '“Curious. I came here to meet someone new.”',
      '“I cook something slow and call my sister.”',
      '“Being able to say what I feel.”',
      '“I ask questions until I understand the other side.”',
    ],
    gradient: ['#f7a588', '#e6deff'], accepts: true,
  },
]

export type Metric = 'score' | 'heartbeat' | 'temperature' | 'posture'
export const METRICS: { id: Metric; label: string; dot: string; icon: 'sparkle' | 'activity' | 'thermo' | 'posture' }[] = [
  { id: 'score', label: 'Ting Score', dot: '#b9a6fb', icon: 'sparkle' },
  { id: 'heartbeat', label: 'Heartbeat', dot: '#f7a588', icon: 'activity' },
  { id: 'temperature', label: 'Body Temperature', dot: '#7fd9b5', icon: 'thermo' },
  { id: 'posture', label: 'Posture', dot: '#b9a6fb', icon: 'posture' },
]

const L = '#d3cbbe', G = '#7fd9b5', V = '#b9a6fb', C = '#f7a588'
export type Bar = [number, string]
export type MetricSummary = {
  accent: string
  head: [string, string] // [highlighted, rest of first line]
  sub: string
  peakLabel: string
  peakIndex: number
  bars: Bar[]
  card1: { from: string; fromLabel: string; to: string; toLabel: string; gradient: string }
  card2: { big: string; text: string }
  insightTitle: string
  insight: string
  signal: string // short label in "Body signals"
}

export const SUMMARY: Record<Metric, MetricSummary> = {
  score: {
    accent: '#7c5cf0', head: ['80%', ' Ting Score'], sub: 'emotional synchrony', peakLabel: 'Peak', peakIndex: 12,
    bars: [[43, L], [49, L], [55, L], [63, L], [70, L], [78, G], [86, G], [95, G], [105, V], [115, V], [123, V], [132, V], [138, V], [142, V], [140, V], [137, V], [136, V], [136, V], [135, V], [136, V], [135, V], [136, V], [135, V], [136, V]],
    card1: { fromLabel: 'Peak', from: 'Middle', toLabel: 'Then', to: 'Steady', gradient: 'linear-gradient(180deg,#7fd9b5 0%,#dcd2ff 50%,#b9a6fb 100%)' },
    card2: { big: '80%', text: 'a meaningful and engaging interaction' },
    insightTitle: 'Summary',
    insight: 'Your Ting Score gradually increased throughout the interaction, peaking during the middle and staying steady until the end, suggesting growing emotional synchrony. Overall, this was likely a meaningful and engaging interaction.',
    signal: '',
  },
  heartbeat: {
    accent: '#e2704b', head: ['2 clear rises', ' in your heart rate'], sub: 'during the interaction', peakLabel: 'Peak', peakIndex: 14,
    bars: [[55, L], [58, L], [61, L], [80, G], [111, C], [136, C], [105, C], [74, G], [65, L], [63, L], [68, L], [70, L], [92, G], [123, C], [142, C], [115, C], [80, G], [68, L], [63, L], [60, L], [59, L], [58, L], [55, L], [55, L]],
    card1: { fromLabel: 'from', from: 'Calm', toLabel: 'to', to: 'Alive', gradient: 'linear-gradient(180deg,#b9a6fb 0%,#dcd2ff 50%,#f7a588 100%)' },
    card2: { big: '2', text: 'rises, maybe laughter, attraction or tension' },
    insightTitle: 'What your body said',
    insight: 'Your heart rate showed two clear rises during the interaction. These moments likely correspond to emotional stimulation, maybe laughter, attraction, or even tension. The steady rhythm before and after may suggest that you felt relatively calm or grounded for most of the interaction. Highs and lows in your heart rate can help you pinpoint where your body felt most “alive” or vulnerable. Those moments often hold the truth of the connection.',
    signal: '2 rises',
  },
  temperature: {
    accent: '#2f9e74', head: ['2 spikes', ' in body temperature'], sub: 'early on and around the middle', peakLabel: 'Spike', peakIndex: 10,
    bars: [[68, L], [80, C], [111, G], [136, G], [117, G], [86, C], [80, C], [82, C], [92, C], [117, G], [142, G], [123, G], [80, C], [55, L], [49, L], [45, L], [48, L], [55, L], [61, L], [65, L], [68, L], [70, L], [70, L], [71, L]],
    card1: { fromLabel: 'from', from: 'Warm', toLabel: 'to', to: 'Cooldown', gradient: 'linear-gradient(180deg,#f7a588 0%,#dcd2ff 50%,#7fd9b5 100%)' },
    card2: { big: '2', text: 'moments of emotional engagement' },
    insightTitle: 'What your body said',
    insight: 'During your interaction, your body temperature spiked twice, once early on and again around the middle. This suggests moments of emotional engagement or excitement, possibly when the conversation became more personal or intense. The drop that follows may reflect a moment of distance, discomfort, or emotional cooldown. These thermal shifts are subtle cues: your body “warms up” when connection feels real. Revisit those moments. What was said or felt?',
    signal: '2 spikes',
  },
  posture: {
    accent: '#7c5cf0', head: ['More dynamic', ' posture'], sub: 'as the interaction progressed', peakLabel: 'Leaning in', peakIndex: 21,
    bars: [[49, L], [50, L], [49, L], [51, L], [50, L], [53, L], [55, L], [59, L], [63, L], [68, L], [74, G], [80, G], [86, G], [92, G], [100, G], [105, V], [111, V], [117, V], [122, V], [127, V], [130, V], [133, V], [136, V], [138, V]],
    card1: { fromLabel: 'from', from: 'Cautious', toLabel: 'to', to: 'Open', gradient: 'linear-gradient(180deg,#7fd9b5 0%,#dcd2ff 50%,#b9a6fb 100%)' },
    card2: { big: 'Opened up', text: 'gradually, before your words did' },
    insightTitle: 'What your body said',
    insight: 'Your posture became noticeably more dynamic as the interaction progressed. This could reflect leaning in, shifting closer, or even nervous energy. A more stable posture at the beginning suggests you were cautious or neutral, then you gradually opened up. These bodily adjustments often happen before we even realize we’re interested. Think about when you felt physically “drawn” to the other person. Your posture likely confirmed it before your words did.',
    signal: 'Opened up',
  },
}

export const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
export const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
