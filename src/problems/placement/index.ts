import type { ProblemModule } from '../../shell/types'
import { LIMIT, tutorial } from './config'
import { PlacementGame } from './game'
import { PlacementStory } from './scene'

const mod: ProblemModule = {
  limit: LIMIT, noun: 'step', deadline: 'Interview', tutorial, shortcuts: 'number keys choose a stone from left to right, or an answer. Esc pauses.',
  powers: {
    rag: { label: 'Find the role', about: 'Finds the job description and a senior\'s interview notes, and marks the skills that count.' },
    tools: { label: 'Run a mock', about: 'Runs a mock interview and shows a route that leads all the way across.' },
    agent: { label: 'Plan the steps', about: 'Suggests each next step and an interview answer for you to approve.' },
  },
  story: () => new PlacementStory(), game: host => new PlacementGame(host),
}
export default mod
