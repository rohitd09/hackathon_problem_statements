import type { ProblemModule } from '../../shell/types'
import { LIMIT, tutorial } from './config'
import { GrievanceGame } from './game'
import { GrievanceStory } from './scene'

const mod: ProblemModule = {
  limit: LIMIT, noun: 'complaint', deadline: 'Nightfall', tutorial,
  shortcuts: '1 to 4 choose a department, M merges, Esc pauses.',
  powers: {
    rag: { label: 'Find the rule', about: 'Looks up the department rule for the complaint you have open.' },
    tools: { label: 'Merge duplicates', about: 'Compares reports and merges the ones about the same fault.' },
    agent: { label: 'Plan the routes', about: 'Suggests a department for each complaint, then watches for late reports.' },
  },
  story: () => new GrievanceStory(),
  game: host => new GrievanceGame(host),
}
export default mod
