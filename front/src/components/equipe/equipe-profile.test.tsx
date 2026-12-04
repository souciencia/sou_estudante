import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { EquipeProfile } from './equipe-profile'

vi.mock('next/image', () => ({
  default: ({ alt, className }: { alt: string; className?: string }) => (
    <span role="img" aria-label={alt} className={className} />
  ),
}))

describe('EquipeProfile', () => {
  it('exibe o nome e o cargo da pessoa', () => {
    render(
      <EquipeProfile
        name="Profa. Dra. Soraya Soubhi Smaili"
        cargo="Coordenadora"
        src="https://exemplo.com/foto.png"
      />,
    )

    expect(
      screen.getByText('Profa. Dra. Soraya Soubhi Smaili'),
    ).toBeInTheDocument()
    expect(screen.getByText('Coordenadora')).toBeInTheDocument()
  })

  it('exibe a foto em escala de cinza', () => {
    render(
      <EquipeProfile name="Ricardo Ireno" src="https://exemplo.com/foto.png" />,
    )

    const img = screen.getByRole('img', { name: 'Ricardo Ireno' })
    expect(img.className).toContain('grayscale')
  })
})
