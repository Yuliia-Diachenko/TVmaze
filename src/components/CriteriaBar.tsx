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

const SELECT_CLASS = 'h-11 rounded-lg border border-edge bg-page px-3'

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
    <div
      ref={rootRef}
      role="search"
      className="mx-auto flex max-w-2xl flex-col gap-3 rounded-2xl border border-line bg-surface p-4 shadow-sm"
    >
      {criteria.map((criterion, index) => (
        <div key={criterion.id} className="flex items-center gap-2">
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
          <div className="min-w-0 flex-1">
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
              title="Remove"
              className="size-10 shrink-0 rounded-full text-2xl leading-none text-muted hover:bg-page hover:text-ink"
            >
              ×
            </button>
          )}
        </div>
      ))}
      {!criteria.every(isApiCriterion) && (
        <p className="text-center text-sm text-muted">
          Options come from the {catalogSize} catalog shows loaded so far.
        </p>
      )}
      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={add}
          className="rounded-full border border-edge px-4 py-2 text-sm font-medium text-accent hover:bg-page"
        >
          <span aria-hidden="true">+ </span>
          Add criterion
        </button>
        {criteria.length > 1 && (
          <p className="text-center text-sm text-muted">Shows that match any criterion are listed.</p>
        )}
      </div>
    </div>
  )
}
