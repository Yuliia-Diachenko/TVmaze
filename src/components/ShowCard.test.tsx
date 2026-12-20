import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { makeShow } from '../test/fixtures'
import { ShowCard } from './ShowCard'

describe('ShowCard', () => {
  it('upgrades http image and page URLs to https', () => {
    render(
      <ShowCard
        show={makeShow({
          url: 'http://www.tvmaze.com/shows/139/girls',
          image: { medium: 'http://static.tvmaze.com/m.jpg', original: 'http://static.tvmaze.com/o.jpg' },
        })}
      />,
    )
    expect(screen.getByRole('img', { name: 'Girls poster' })).toHaveAttribute(
      'src',
      'https://static.tvmaze.com/m.jpg',
    )
    expect(screen.getByRole('link', { name: 'Girls' })).toHaveAttribute(
      'href',
      'https://www.tvmaze.com/shows/139/girls',
    )
  })

  it('does not render a link or image for a non-http URL', () => {
    render(
      <ShowCard
        show={makeShow({
          url: 'javascript:alert(1)',
          image: { medium: 'data:image/png;base64,AAAA', original: '' },
        })}
      />,
    )
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByText('No image')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Girls' })).toBeInTheDocument()
  })
})
