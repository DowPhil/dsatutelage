'use client'

// Quiz builder → the questions already in a subject: read them, edit one, or
// take it out. Edits belong to this quiz only; the question bank is untouched.

import { useState } from 'react'
import { ImagePlus, Loader2, Pencil, Trash2 } from 'lucide-react'
import RichText from '@/components/ui/RichText'
import { uploadToCloudinary } from '@/lib/cloudinary'

const LETTERS = 'ABCDEFGHIJ'
const MAX_OPTIONS = 5

export interface EditableQuestion {
  id: string
  body: string
  options: string[]
  correctOption: string
  imageUrl?: string
  mark: number
  explanation?: string
}

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13px] font-medium outline-none focus:border-[#002EFF]'

function QuestionEditor<T extends EditableQuestion>({
  question,
  onSave,
  onCancel,
}: {
  question: T
  onSave: (q: T) => void
  onCancel: () => void
}) {
  const [body, setBody] = useState(question.body)
  const [options, setOptions] = useState(question.options)
  const [correct, setCorrect] = useState(LETTERS.indexOf(question.correctOption || '?'))
  const [mark, setMark] = useState(String(question.mark))
  const [explanation, setExplanation] = useState(question.explanation ?? '')
  const [imageUrl, setImageUrl] = useState(question.imageUrl ?? '')
  const [uploading, setUploading] = useState(false)
  const [err, setErr] = useState('')

  const save = () => {
    if (!body.trim()) return setErr('Enter the question.')
    if (options.length < 2 || options.some((o) => !o.trim()))
      return setErr('Fill in every option (at least two).')
    if (correct < 0 || correct >= options.length) return setErr('Choose the correct option.')
    if (!(Number(mark) > 0)) return setErr('Marks must be more than 0.')
    onSave({
      ...question,
      body: body.trim(),
      options: options.map((o) => o.trim()),
      correctOption: LETTERS[correct],
      mark: Number(mark),
      explanation: explanation.trim() || undefined,
      imageUrl: imageUrl || undefined,
    })
  }

  const upload = async (file?: File) => {
    if (!file) return
    setUploading(true)
    setErr('')
    try {
      setImageUrl((await uploadToCloudinary(file, 'dsa/quiz')).url)
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Image upload failed.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className='space-y-3 rounded-xl border border-[#002EFF]/30 bg-blue-50/40 p-3'>
      <label className='block text-[11px] font-bold text-slate-600'>
        Question
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
          className={`mt-1 ${inputClass}`}
        />
      </label>
      <div>
        <p className='text-[11px] font-bold text-slate-600'>
          Options (select the correct one)
        </p>
        <div className='mt-1 space-y-1.5'>
          {options.map((o, i) => (
            <div key={i} className='flex items-center gap-2'>
              <input
                type='radio'
                name={`correct-${question.id}`}
                aria-label={`Option ${LETTERS[i]} is correct`}
                checked={correct === i}
                onChange={() => setCorrect(i)}
                className='h-5 w-5 shrink-0 accent-emerald-600'
              />
              <span className='w-4 text-[12px] font-black text-slate-500'>{LETTERS[i]}</span>
              <input
                value={o}
                aria-label={`Option ${LETTERS[i]}`}
                onChange={(e) =>
                  setOptions((all) => all.map((x, n) => (n === i ? e.target.value : x)))
                }
                className={`min-w-0 ${inputClass}`}
              />
            </div>
          ))}
        </div>
        {/* Only the last option can go: answers are stored by position, so
            removing one from the middle would shift what students picked. */}
        <div className='mt-2 flex gap-4 text-[11px] font-black text-[#002EFF]'>
          {options.length < MAX_OPTIONS && (
            <button type='button' className='py-1' onClick={() => setOptions((o) => [...o, ''])}>
              Add option
            </button>
          )}
          {options.length > 2 && (
            <button type='button' className='py-1' onClick={() => setOptions((o) => o.slice(0, -1))}>
              Remove option {LETTERS[options.length - 1]}
            </button>
          )}
        </div>
      </div>
      <label className='block text-[11px] font-bold text-slate-600'>
        Explanation (shown in corrections)
        <textarea
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          rows={2}
          className={`mt-1 ${inputClass}`}
        />
      </label>
      {imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} alt='Question diagram' className='max-h-40 max-w-full rounded-lg' />
      )}
      <div className='flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-black text-[#002EFF]'>
        <label className='flex cursor-pointer items-center gap-1.5 py-1'>
          {uploading ? <Loader2 size={13} className='animate-spin' /> : <ImagePlus size={13} />}
          {uploading ? 'Uploading…' : imageUrl ? 'Change image' : 'Add image'}
          <input
            type='file'
            accept='image/*'
            className='sr-only'
            disabled={uploading}
            onChange={(e) => void upload(e.target.files?.[0])}
          />
        </label>
        {imageUrl && (
          <button type='button' className='py-1' onClick={() => setImageUrl('')}>
            Remove image
          </button>
        )}
        <label className='flex items-center gap-2 text-slate-600'>
          Marks
          <input
            type='number'
            min={1}
            inputMode='numeric'
            value={mark}
            onChange={(e) => setMark(e.target.value)}
            className='h-9 w-16 rounded-lg border border-slate-200 bg-white px-2 text-center text-[13px]'
          />
        </label>
      </div>
      {err && <p className='text-[12px] font-bold text-rose-600'>{err}</p>}
      <div className='flex gap-2'>
        <button
          type='button'
          onClick={onCancel}
          className='h-10 rounded-xl bg-slate-100 px-4 text-[12px] font-black text-slate-600'
        >
          Cancel
        </button>
        <button
          type='button'
          onClick={save}
          disabled={uploading}
          className='h-10 flex-1 rounded-xl bg-[#002EFF] px-4 text-[12px] font-black text-white disabled:opacity-50'
        >
          Done
        </button>
      </div>
    </div>
  )
}

export default function QuizQuestionList<T extends EditableQuestion>({
  questions,
  onChange,
}: {
  questions: T[]
  onChange: (questions: T[]) => void
}) {
  const [editing, setEditing] = useState<string | null>(null)
  return (
    <ol className='max-h-[75vh] space-y-2 overflow-y-auto'>
      {questions.map((q, i) =>
        editing === q.id ? (
          <li key={q.id}>
            <QuestionEditor
              question={q}
              onCancel={() => setEditing(null)}
              onSave={(next) => {
                onChange(questions.map((x) => (x.id === q.id ? next : x)))
                setEditing(null)
              }}
            />
          </li>
        ) : (
          <li key={q.id} className='rounded-xl bg-slate-50 p-3'>
            <div className='flex gap-2 text-[13px] font-medium text-slate-800'>
              <span className='font-black text-slate-500'>{i + 1}.</span>
              <div className='min-w-0 flex-1 break-words'>
                <RichText>{q.body}</RichText>
                {q.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={q.imageUrl}
                    alt='Question diagram'
                    loading='lazy'
                    className='mt-2 max-h-28 max-w-full rounded-lg'
                  />
                )}
                <ul className='mt-1.5 space-y-0.5 text-[12px]'>
                  {q.options.map((o, n) => {
                    const right = LETTERS[n] === q.correctOption
                    return (
                      <li
                        key={n}
                        className={`flex gap-1.5 ${right ? 'font-black text-emerald-700' : 'text-slate-600'}`}
                      >
                        <span>{LETTERS[n]}.</span>
                        <span className='min-w-0'>
                          <RichText inline>{o}</RichText>
                        </span>
                        {right && <span className='shrink-0'>(correct)</span>}
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
            <div className='mt-2 flex justify-end gap-2'>
              <button
                type='button'
                onClick={() => setEditing(q.id)}
                className='flex h-9 items-center gap-1.5 rounded-lg bg-white px-3 text-[11px] font-black text-[#002EFF]'
              >
                <Pencil size={12} /> Edit
              </button>
              <button
                type='button'
                onClick={() => onChange(questions.filter((x) => x.id !== q.id))}
                className='flex h-9 items-center gap-1.5 rounded-lg bg-white px-3 text-[11px] font-black text-rose-600'
              >
                <Trash2 size={12} /> Remove
              </button>
            </div>
          </li>
        ),
      )}
    </ol>
  )
}
