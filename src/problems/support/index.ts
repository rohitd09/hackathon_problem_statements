import type { ProblemModule } from '../../shell/types'
import { LIMIT, tutorial } from './config'
import { SupportGame } from './game'
import { SupportStory } from './scene'

const mod: ProblemModule = {
  limit: LIMIT, noun: 'student', deadline: 'Counter', tutorial, shortcuts: 'number keys choose a student, a form or the stamp, in order. Esc pauses.',
  powers: {
    rag: { label: 'Find the circular', about: 'Finds the current rule for each request and marks old forms.' },
    tools: { label: 'Fill the forms', about: 'Fills the right form for everyone waiting.' },
    agent: { label: 'Order the queue', about: 'Messages the queue so people can wait, then brings you forms to stamp, most urgent first.' },
  },
  story: () => new SupportStory(), game: host => new SupportGame(host),
}
export default mod
