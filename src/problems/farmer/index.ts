import type { ProblemModule } from '../../shell/types'
import { LIMIT, tutorial } from './config'
import { FarmerGame } from './game'
import { FarmerStory } from './scene'

const mod: ProblemModule = {
  limit: LIMIT, noun: 'plot', deadline: 'Daylight', tutorial, shortcuts: 'number keys choose a plot, then clues (1 to 3) and what to do (4 to 8). Esc pauses.',
  powers: {
    rag: { label: 'Find advisories', about: 'Matches the clues with university advisories.' },
    tools: { label: 'Scan the field', about: 'Photographs every plot and fetches the forecast.' },
    agent: { label: 'Plan the day', about: 'Suggests what each plot needs and when, and sends unclear cases to an expert.' },
  },
  story: () => new FarmerStory(), game: host => new FarmerGame(host),
}
export default mod
