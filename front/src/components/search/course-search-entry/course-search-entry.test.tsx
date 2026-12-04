import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useSugestoesBusca } from '@/services/api/use-sugestoes-busca'
import { CourseSearchEntry } from './course-search-entry'

const push = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}))

vi.mock('@/services/api/use-sugestoes-busca', () => ({
  useSugestoesBusca: vi.fn(),
}))

describe('CourseSearchEntry', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useSugestoesBusca).mockReturnValue({
      sugestoes: [],
      isLoading: false,
    })
  })

  it('redireciona para a busca de cursos com o termo ao submeter', () => {
    render(<CourseSearchEntry />)

    const input = screen.getByLabelText('curso')
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: 'medicina' } })
    fireEvent.blur(input)

    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(push).toHaveBeenCalledWith('/cursos?q=medicina')
  })
})
