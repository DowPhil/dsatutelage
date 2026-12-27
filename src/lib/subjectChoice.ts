// Subject choice: one test holds every subject and each student picks the ones
// they sit (e.g. any 4, English always included). The backend marks a paper out
// of only the subjects whose questions were sent in, so the test screens must
// send every question of the chosen subjects and none of the others.

export interface SubjectChoice {
  count: number
  compulsory: string[]
}

export interface SubjectOption {
  name: string
  questions: number
  minutes: number
}

export const subjectKey = (name: unknown) => String(name ?? '').trim().toLowerCase()

type Raw = Record<string, unknown>
const subjectsOf = (quiz: Raw): Raw[] => (Array.isArray(quiz.subjects) ? quiz.subjects : [])

/** The quiz's subject choice, or null when everyone sits every subject. */
export function readChoice(quiz: Raw): SubjectChoice | null {
  const c = quiz.subjectChoice as
    | { enabled?: boolean; count?: number; compulsory?: string[] }
    | null
    | undefined
  if (!c?.enabled) return null
  return {
    count: Number(c.count) || 1,
    compulsory: Array.isArray(c.compulsory) ? c.compulsory : [],
  }
}

/** The subjects a student can pick from: one entry per name, with questions. */
export function subjectOptions(quiz: Raw): SubjectOption[] {
  const byKey = new Map<string, SubjectOption>()
  subjectsOf(quiz).forEach((s) => {
    const n = Array.isArray(s.questions) ? s.questions.length : 0
    if (!n) return
    const row = byKey.get(subjectKey(s.name)) ?? { name: String(s.name ?? 'General'), questions: 0, minutes: 0 }
    row.questions += n
    row.minutes += Number(s.timeLimit) || 0
    byKey.set(subjectKey(s.name), row)
  })
  return [...byKey.values()]
}

/** The quiz with only the chosen subjects left in it. */
export function withSubjects(quiz: Raw, names: string[]): Raw {
  const keep = new Set(names.map(subjectKey))
  return { ...quiz, subjects: subjectsOf(quiz).filter((s) => keep.has(subjectKey(s.name))) }
}

/** "Use of English" / "English Language", but not "Literature in English". */
export const isEnglish = (name: string) =>
  /english/i.test(name) && !/literature/i.test(name)
