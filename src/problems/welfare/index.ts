import type { ProblemModule } from '../../shell/types'
import { LIMIT, tutorial } from './config'
import { WelfareGame } from './game'
import { WelfareStory } from './scene'

const mod: ProblemModule = {
  limit: LIMIT, noun: 'step', deadline: 'Closes in', tutorial, shortcuts: 'arrow keys walk. Number keys choose what to do at a counter, in order. Esc pauses.',
  powers: {
    rag: { label: 'Read the rules', about: 'Reads the scheme documents, marks every counter and finds the second scheme.' },
    tools: { label: 'Check papers', about: 'Compares each date and name with the ID card.' },
    agent: { label: 'Plan the route', about: 'Suggests each trip. Approved trips are walked for you, in order.' },
  },
  story: () => new WelfareStory(), game: host => new WelfareGame(host),
}
export default mod
