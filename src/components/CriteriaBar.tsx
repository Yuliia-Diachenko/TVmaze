import { useEffect, useRef } from 'react'
import type { Criterion, CriterionType } from '../utils/criteria'
import { isApiCriterion } from '../utils/criteria'
import { SearchBar } from './SearchBar'

const TYPE_LABELS: Record<CriterionType, string> = {
  name: 'Name',
  actor: 'Actor',
  genre: 'Genre',
  country: 'Country',
}

const SELECT_CLASS =
  'rounded-lg border border-gray-300 bg-white px-3 py-2 focus:border-blue-500 focus:outline-none'
const BUTTON_CLASS =
  'rounded-md border border-gray-300 px-3 py-1 text-sm hover:bg-gray-100'

interface CriteriaBarProps {
  criteria: Criterion[]
  genres: string[]
  countries: string[]
  /** The number of loaded catalog shows that the genre and country options come from. */
  catalogSize: number
  onChange: (criteria: Criterion[]) => void
}

export function CriteriaBar({
  criteria,
  genres,
  countries,
  catalogSize,
  onChange,
}: CriteriaBarProps) {
  const rootRef = useRef<HTMLDivElement>(null)

  // Focus the first field on page load only. The autoFocus attribute would also
  // take focus from the type select each time a text field replaces a list.
  useEffect(() => {
    rootRef.current?.querySelector('input')?.focus()
  }, [])

  const update = (next: Criterion) =>
    onChange(criteria.map((criterion) => (criterion.id === next.id ? next : criterion)))

  const changeType = (criterion: Criterion, type: CriterionType) => {
    const next = { ...criterion, type }
    const keepsText = isApiCriterion(criterion) && isApiCriterion(next)
    update(keepsText ? next : { ...next, value: '' })
  }

  const add = () => {
    const id = Math.max(...criteria.map((criterion) => criterion.id)) + 1
    onChange([...criteria, { id, type: 'name', value: '' }])
  }

  return (
    <div ref={rootRef} role="search" className="flex flex-col gap-2">
      {criteria.map((criterion, index) => (
        <div key={criterion.id} className="flex flex-wrap items-center gap-2">
          <select
            aria-label={`Criterion ${index + 1} type`}
            value={criterion.type}
            onChange={(e) => changeType(criterion, e.target.value as CriterionType)}
            className={SELECT_CLASS}
          >
            {Object.entries(TYPE_LABELS).map(([type, label]) => (
              <option key={type} value={type}>
                {label}
              </option>
            ))}
          </select>
          <div className="min-w-48 flex-1">
            {isApiCriterion(criterion) ? (
              <SearchBar
                label={criterion.type === 'actor' ? 'Search by actor' : 'Search TV shows'}
                value={criterion.value}
                onChange={(value) => update({ ...criterion, value })}
              />
            ) : (
              <select
                aria-label={TYPE_LABELS[criterion.type]}
                value={criterion.value}
                onChange={(e) => update({ ...criterion, value: e.target.value })}
                className={`w-full ${SELECT_CLASS}`}
              >
                <option value="">Any</option>
                {(criterion.type === 'genre' ? genres : countries).map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            )}
          </div>
          {criteria.length > 1 && (
            <button
              type="button"
              aria-label={`Remove criterion ${index + 1}`}
              onClick={() => onChange(criteria.filter(({ id }) => id !== criterion.id))}
              className={BUTTON_CLASS}
            >
              Remove
            </button>
          )}
        </div>
      ))}
      {!criteria.every(isApiCriterion) && (
        <p className="text-sm text-gray-500">
          Options come from the {catalogSize} catalog shows loaded so far.
        </p>
      )}
      <div className="flex items-center gap-3">
        <button type="button" onClick={add} className={BUTTON_CLASS}>
          Add criterion
        </button>
        {criteria.length > 1 && (
          <p className="text-sm text-gray-500">Shows that match any criterion are listed.</p>
        )}
      </div>
    </div>
  )
}
