import type { ProblemModule } from '../../shell/types'
import { LIMIT, tutorial } from './config'
import { NgoGame } from './game'
import { NgoStory } from './scene'

const mod: ProblemModule = {
  limit: LIMIT, noun: 'paper', deadline: 'Deadline', tutorial, shortcuts: '1 to 3 choose a folder or a number. H answers a raised hand. Esc pauses.',
  powers: {
    rag: { label: 'Find the rules', about: 'Finds what each donor asks for and how they count.' },
    tools: { label: 'Sort the papers', about: 'Files every paper with a printed date and works out the totals.' },
    agent: { label: 'Draft reports', about: 'Drafts the number for each report. You check it before it goes out.' },
  },
  story: () => new NgoStory(), game: host => new NgoGame(host),
}
export default mod
