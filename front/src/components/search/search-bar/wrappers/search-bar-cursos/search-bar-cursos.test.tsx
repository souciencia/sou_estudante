import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useSugestoesBusca } from '@/services/api/use-sugestoes-busca'
import { SearchBarCursos } from './search-bar-cursos'

const push = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}))

vi.mock('@/services/api/use-sugestoes-busca', () => ({
  useSugestoesBusca: vi.fn(),
}))

describe('SearchBarCursos', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useSugestoesBusca).mockReturnValue({
      sugestoes: [],
      isLoading: false,
    })
  })

  it('navega para /cursos com os subcampos preenchidos', () => {
    render(<SearchBarCursos module="1" />)

    const cursoInput = screen.getByLabelText('curso')
    fireEvent.focus(cursoInput)
    fireEvent.change(cursoInput, { target: { value: 'medicina' } })
    fireEvent.blur(cursoInput)

    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(push).toHaveBeenCalledWith('/cursos?q=medicina')
  })

  it('usa o onSubmit customizado quando informado', () => {
    const onSubmit = vi.fn()
    render(<SearchBarCursos module="1" onSubmit={onSubmit} />)

    const cursoInput = screen.getByLabelText('curso')
    fireEvent.focus(cursoInput)
    fireEvent.change(cursoInput, { target: { value: 'medicina' } })
    fireEvent.blur(cursoInput)

    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(onSubmit).toHaveBeenCalledWith({ curso: { nome: 'medicina' } })
    expect(push).not.toHaveBeenCalled()
  })
})
