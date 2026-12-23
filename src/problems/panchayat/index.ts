import type { ProblemModule } from '../../shell/types'
import { LIMIT, tutorial } from './config'
import { PanchayatGame } from './game'
import { PanchayatStory } from './scene'

const mod: ProblemModule = {
  limit: LIMIT, noun: 'request', deadline: 'Time', tutorial, shortcuts: 'number keys choose from the panel, in order. Esc pauses.',
  powers: {
    rag: { label: 'Find the rules', about: 'Finds the current guidelines, including this year\'s amendment.' },
    tools: { label: 'Check the map', about: 'Marks plots that fit and works out which sizes are affordable.' },
    agent: { label: 'Draft the plan', about: 'Suggests a plot, scheme and size for each request.' },
  },
  story: () => new PanchayatStory(), game: host => new PanchayatGame(host),
}
export default mod
