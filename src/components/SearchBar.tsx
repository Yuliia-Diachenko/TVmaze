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
      className="h-11 w-full rounded-lg border border-edge bg-page px-3 sm:text-lg placeholder:text-muted"
    />
  )
}
