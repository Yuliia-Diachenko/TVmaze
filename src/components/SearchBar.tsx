interface SearchBarProps {
  value: string
  onChange: (value: string) => void
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <input
      type="search"
      aria-label="Search TV shows"
      placeholder="Search TV shows…"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      autoFocus
      className="w-full rounded-lg border border-gray-300 px-4 py-2 text-lg focus:border-blue-500 focus:outline-none"
    />
  )
}
