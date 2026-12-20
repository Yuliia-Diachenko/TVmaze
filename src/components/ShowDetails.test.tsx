import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { makeShow } from '../test/fixtures'
import type { Show } from '../types/tvmaze'
import { ShowDetails } from './ShowDetails'

function setup(overrides: Partial<Show> = {}) {
  const onClose = vi.fn()
  render(<ShowDetails show={makeShow(overrides)} onClose={onClose} />)
  return { onClose, dialog: screen.getByRole('dialog', { name: 'Girls' }) }
}

describe('ShowDetails', () => {
  it('shows the name, poster, facts, summary and TVmaze link', () => {
    setup({ url: 'http://www.tvmaze.com/shows/139/girls' })

    expect(screen.getByRole('heading', { name: 'Girls' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Girls poster' })).toBeInTheDocument()
    expect(screen.getByText('Status').nextElementSibling).toHaveTextContent('Ended')
    expect(screen.getByText('Premiered').nextElementSibling).toHaveTextContent('15 April 2012')
    expect(screen.getByText('This Emmy winning series')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View on TVmaze' })).toHaveAttribute(
      'href',
      'https://www.tvmaze.com/shows/139/girls',
    )
  })

  it('leaves out the poster, summary and link when they have no usable value', () => {
    const { dialog } = setup({ image: null, summary: '<p> </p>', url: 'javascript:alert(1)' })

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(dialog.querySelector('p')).toBeNull()
  })

  it('closes with the close button', async () => {
    const { onClose } = setup()
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('closes on a backdrop click', async () => {
    const { onClose, dialog } = setup()
    await userEvent.click(dialog)
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('stays open on a click inside', async () => {
    const { onClose } = setup()
    await userEvent.click(screen.getByText('This Emmy winning series'))
    await userEvent.click(screen.getByRole('img'))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('stays open when a press starts inside and ends on the backdrop', async () => {
    const { onClose, dialog } = setup()
    await userEvent.pointer([
      { keys: '[MouseLeft>]', target: screen.getByText('This Emmy winning series') },
      { keys: '[/MouseLeft]', target: dialog },
    ])
    expect(onClose).not.toHaveBeenCalled()
  })
})
