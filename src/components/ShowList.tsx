import type { Show } from '../types/tvmaze'
import { ShowCard } from './ShowCard'

interface ShowListProps {
  shows: Show[]
  onSelect: (show: Show) => void
}

export function ShowList({ shows, onSelect }: ShowListProps) {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {shows.map((show) => (
        <li key={show.id}>
          <ShowCard show={show} onSelect={onSelect} />
        </li>
      ))}
    </ul>
  )
}
