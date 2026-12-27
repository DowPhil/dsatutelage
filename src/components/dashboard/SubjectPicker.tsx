'use client'

// Shown before a test that lets each student choose their subjects. Used by the
// public link page and the portal quiz runner.

import { useState } from 'react'
import { Check, Lock } from 'lucide-react'
import { subjectKey, type SubjectChoice, type SubjectOption } from '@/lib/subjectChoice'

export default function SubjectPicker({
  options,
  choice,
  onStart,
  onCancel,
}: {
  options: SubjectOption[]
  choice: SubjectChoice
  onStart: (names: string[]) => void
  onCancel: () => void
}) {
  const compulsory = new Set(choice.compulsory.map(subjectKey))
  const [picked, setPicked] = useState<string[]>(() =>
    options.filter((o) => compulsory.has(subjectKey(o.name))).map((o) => o.name),
  )
  const left = choice.count - picked.length
  const minutes = options
    .filter((o) => picked.includes(o.name))
    .reduce((n, o) => n + o.minutes, 0)

  const toggle = (name: string) =>
    setPicked((p) =>
      p.includes(name) ? p.filter((x) => x !== name) : p.length < choice.count ? [...p, name] : p,
    )

  return (
    <div>
      <p className='text-[13px] font-bold text-slate-600 dark:text-zinc-300'>
        Choose your {choice.count} subjects
        {choice.compulsory.length > 0 && ` (${choice.compulsory.join(', ')} included)`}. You
        cannot change them after you start.
      </p>
      <div className='mt-4 space-y-2'>
        {options.map((o) => {
          const fixed = compulsory.has(subjectKey(o.name))
          const on = picked.includes(o.name)
          const disabled = fixed || (!on && left <= 0)
          return (
            <button
              key={o.name}
              type='button'
              role='checkbox'
              aria-checked={on}
              disabled={disabled}
              onClick={() => toggle(o.name)}
              className={`w-full min-h-[52px] flex items-center gap-3 rounded-xl border px-3 py-2 text-left ${
                on
                  ? 'border-[#002EFF] bg-blue-50 dark:bg-blue-950'
                  : 'border-slate-200 bg-white dark:border-zinc-700 dark:bg-zinc-800'
              } ${disabled && !fixed ? 'opacity-50' : ''}`}
            >
              <span
                className={`h-5 w-5 shrink-0 rounded-md border flex items-center justify-center ${
                  on ? 'border-[#002EFF] bg-[#002EFF] text-white' : 'border-slate-300'
                }`}
              >
                {on && <Check size={13} />}
              </span>
              <span className='min-w-0 flex-1'>
                <span className='block text-[13px] font-black text-slate-800 dark:text-white break-words'>
                  {o.name}
                </span>
                <span className='block text-[11px] font-bold text-slate-500'>
                  {o.questions} question{o.questions === 1 ? '' : 's'}
                  {o.minutes > 0 ? ` · ${o.minutes} min` : ''}
                </span>
              </span>
              {fixed && (
                <span className='shrink-0 flex items-center gap-1 text-[10px] font-black uppercase text-[#002EFF]'>
                  <Lock size={11} /> Compulsory
                </span>
              )}
            </button>
          )
        })}
      </div>
      <p className='mt-3 text-[12px] font-bold text-slate-500' aria-live='polite'>
        {picked.length} of {choice.count} chosen
        {minutes > 0 ? ` · ${minutes} min in total` : ''}
      </p>
      <div className='mt-3 flex gap-2'>
        <button
          type='button'
          onClick={onCancel}
          className='h-12 px-4 rounded-xl bg-slate-100 text-[12px] font-black uppercase text-slate-600'
        >
          Back
        </button>
        <button
          type='button'
          disabled={left > 0}
          onClick={() => onStart(picked)}
          className='h-12 flex-1 rounded-xl bg-[#002EFF] text-[12px] font-black uppercase text-white disabled:opacity-50'
        >
          {left > 0 ? `Choose ${left} more` : 'Start test'}
        </button>
      </div>
    </div>
  )
}
