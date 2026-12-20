interface SearchBarProps {
  label: string
  value: string
  onChange: (value: string) => void
}

export function SearchBar({ label, value, onChange }: SearchBarProps) {
  return (
    <input
      type="search"
      aria-label={label}
      placeholder={`${label}…`}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-gray-300 px-4 py-2 text-lg focus:border-blue-500 focus:outline-none"
    />
  )
}
