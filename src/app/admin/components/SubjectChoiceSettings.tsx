'use client'

// Quiz builder → Subject choice. One test holds every subject; each student
// picks how many they sit, with some (usually English) always included.

import { isEnglish, subjectKey } from '@/lib/subjectChoice'

export interface SubjectChoiceValue {
  enabled: boolean
  count: string
  compulsory: string[]
}

export const NO_SUBJECT_CHOICE: SubjectChoiceValue = { enabled: false, count: '4', compulsory: [] }

const inTest = (value: SubjectChoiceValue, subjects: string[]) =>
  subjects.filter((s) => value.compulsory.some((c) => subjectKey(c) === subjectKey(s)))

/** What to send to the server (a compulsory subject since removed is dropped). */
export const subjectChoicePayload = (value: SubjectChoiceValue, subjects: string[]) =>
  value.enabled
    ? { enabled: true, count: Number(value.count), compulsory: inTest(value, subjects) }
    : { enabled: false }

export function subjectChoiceError(value: SubjectChoiceValue, subjects: string[]): string | null {
  if (!value.enabled) return null
  const count = Number(value.count)
  if (!Number.isInteger(count) || count < 1) return 'Enter how many subjects each student should choose.'
  if (subjects.length < count)
    return `Students must choose ${count} subjects, but this test has only ${subjects.length} with questions.`
  if (inTest(value, subjects).length > count)
    return 'There are more compulsory subjects than subjects to choose.'
  return null
}

export default function SubjectChoiceSettings({
  value,
  onChange,
  subjects,
}: {
  value: SubjectChoiceValue
  onChange: (v: SubjectChoiceValue) => void
  /** Names of the subjects in this test that have questions. */
  subjects: string[]
}) {
  const problem = subjectChoiceError(value, subjects)
  const chosen = inTest(value, subjects)
  return (
    <div className='rounded-2xl bg-slate-50 p-4 space-y-3'>
      <label className='flex items-start justify-between gap-3 cursor-pointer'>
        <span className='text-[11px] font-bold text-slate-600'>
          Students choose their subjects
          <span className='block text-[10px] font-medium text-slate-500'>
            Put every subject in this one test. Each student picks theirs before
            starting, and is timed and marked on those only.
          </span>
        </span>
        <input
          type='checkbox'
          checked={value.enabled}
          onChange={(e) =>
            onChange({
              ...value,
              enabled: e.target.checked,
              compulsory:
                e.target.checked && !value.compulsory.length
                  ? subjects.filter(isEnglish).slice(0, 1)
                  : value.compulsory,
            })
          }
          className='mt-0.5 h-4 w-4 accent-[#002EFF]'
        />
      </label>
      {value.enabled && (
        <>
          <label className='flex items-center justify-between gap-3'>
            <span className='text-[11px] font-bold text-slate-600'>
              Subjects each student sits
            </span>
            <input
              type='number'
              min={1}
              inputMode='numeric'
              value={value.count}
              onChange={(e) => onChange({ ...value, count: e.target.value })}
              className='h-10 w-20 rounded-xl border border-slate-200 bg-white px-3 text-sm font-black outline-none focus:border-[#002EFF]'
            />
          </label>
          <div>
            <p className='text-[11px] font-bold text-slate-600'>Compulsory for everyone</p>
            <div className='mt-2 flex flex-wrap gap-2'>
              {subjects.map((s) => {
                const on = chosen.includes(s)
                return (
                  <button
                    key={s}
                    type='button'
                    aria-pressed={on}
                    onClick={() =>
                      onChange({
                        ...value,
                        compulsory: on ? chosen.filter((c) => c !== s) : [...chosen, s],
                      })
                    }
                    className={`min-h-9 rounded-xl px-3 text-[11px] font-black ${
                      on ? 'bg-[#002EFF] text-white' : 'bg-white text-slate-600 border border-slate-200'
                    }`}
                  >
                    {s}
                  </button>
                )
              })}
            </div>
          </div>
          {problem && <p className='text-[11px] font-bold text-rose-600'>{problem}</p>}
        </>
      )}
    </div>
  )
}
