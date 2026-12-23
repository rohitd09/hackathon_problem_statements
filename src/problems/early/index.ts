import type { ProblemModule } from '../../shell/types'
import { LIMIT, tutorial } from './config'
import { EarlyGame } from './game'
import { EarlyStory } from './scene'

const mod: ProblemModule = {
  limit: LIMIT, noun: 'student', deadline: 'Exams in', tutorial, shortcuts: 'Tab moves between students. Number keys open records and choose support, in order. Esc pauses.',
  powers: {
    rag: { label: 'Find past notes', about: 'Finds which support helped in the past.' },
    tools: { label: 'Join the records', about: 'Puts attendance, marks and lab records side by side.' },
    agent: { label: 'Suggest plans', about: 'Suggests a plan and a check-in day for each student. Only you see them.' },
  },
  story: () => new EarlyStory(), game: host => new EarlyGame(host),
}
export default mod
