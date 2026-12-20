import type { Show } from '../types/tvmaze'
import { ShowCard } from './ShowCard'

interface ShowListProps {
  shows: Show[]
}

export function ShowList({ shows }: ShowListProps) {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {shows.map((show) => (
        <li key={show.id}>
          <ShowCard show={show} />
        </li>
      ))}
    </ul>
  )
}
