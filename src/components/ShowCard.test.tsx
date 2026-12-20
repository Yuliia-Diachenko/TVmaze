import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { makeShow } from '../test/fixtures'
import { ShowCard } from './ShowCard'

describe('ShowCard', () => {
  it('upgrades an http image URL to https', () => {
    render(
      <ShowCard
        show={makeShow({
          image: { medium: 'http://static.tvmaze.com/m.jpg', original: 'http://static.tvmaze.com/o.jpg' },
        })}
        onSelect={vi.fn()}
      />,
    )
    expect(screen.getByRole('img', { name: 'Girls poster' })).toHaveAttribute(
      'src',
      'https://static.tvmaze.com/m.jpg',
    )
  })

  it('does not render an image for a non-http URL', () => {
    render(
      <ShowCard
        show={makeShow({ image: { medium: 'data:image/png;base64,AAAA', original: '' } })}
        onSelect={vi.fn()}
      />,
    )
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByText('No image')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Girls' })).toBeInTheDocument()
  })

  it.each(['{Enter}', ' '])('selects the show from the keyboard with "%s"', async (key) => {
    const show = makeShow()
    const onSelect = vi.fn()
    render(<ShowCard show={show} onSelect={onSelect} />)

    await userEvent.tab()
    await userEvent.keyboard(key)
    expect(onSelect).toHaveBeenCalledExactlyOnceWith(show)
  })
})
