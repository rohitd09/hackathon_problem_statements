import type { ProblemModule } from '../../shell/types'
import { LIMIT, tutorial } from './config'
import { RtiGame } from './game'
import { RtiStory } from './scene'

const mod: ProblemModule = {
  limit: LIMIT, noun: 'question', deadline: 'Day', tutorial,
  shortcuts: '1 to 5 choose a question or a line, S signs, B goes back to the shelves, Esc pauses.',
  powers: {
    rag: { label: 'Find the files', about: 'Matches each question to a box, including an earlier reply. With a page open, it finds the privacy rule.' },
    tools: { label: 'Mark details', about: 'Fetches the matched files and blacks out personal details.' },
    agent: { label: 'Draft replies', about: 'Asks for the file on loan and brings you each reply to sign.' },
  },
  story: () => new RtiStory(),
  game: host => new RtiGame(host),
}
export default mod
