import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useMunicipios } from '@/services/api/use-municipios'
import { useSearchCursos } from '@/services/api/use-search-cursos'
import { useSugestoesBusca } from '@/services/api/use-sugestoes-busca'
import { SearchHeaderCursos } from './search-header-cursos'

const updateParams = vi.fn()

let currentParams = new URLSearchParams()

vi.mock('next/navigation', () => ({
  useSearchParams: () => currentParams,
  useRouter: () => ({ push: vi.fn() }),
}))

vi.mock('@/services/api/use-search-cursos', () => ({
  useSearchCursos: vi.fn(),
}))

vi.mock('@/services/api/use-municipios', () => ({
  useMunicipios: vi.fn(),
}))

vi.mock('@/services/api/use-sugestoes-busca', () => ({
  useSugestoesBusca: vi.fn(),
}))

describe('SearchHeaderCursos', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    currentParams = new URLSearchParams()
    vi.mocked(useSearchCursos).mockReturnValue({
      updateParams,
    } as unknown as ReturnType<typeof useSearchCursos>)
    vi.mocked(useMunicipios).mockReturnValue({
      municipios: {},
      isLoading: false,
      isError: false,
    })
    vi.mocked(useSugestoesBusca).mockReturnValue({
      sugestoes: [],
      isLoading: false,
    })
  })

  it('renderiza a barra de busca com os três subcampos', () => {
    render(<SearchHeaderCursos module="4" />)

    expect(screen.getByLabelText('curso')).toBeInTheDocument()
    expect(screen.getByLabelText('instituição')).toBeInTheDocument()
    expect(screen.getByLabelText('município')).toBeInTheDocument()
  })

  it('atualiza os parâmetros da busca ao submeter', () => {
    render(<SearchHeaderCursos module="4" />)

    const cursoInput = screen.getByLabelText('curso')
    fireEvent.focus(cursoInput)
    fireEvent.change(cursoInput, { target: { value: 'medicina' } })
    fireEvent.blur(cursoInput)

    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(updateParams).toHaveBeenCalledWith({
      q: 'medicina',
      ies: null,
      municipio: null,
      page: '1',
    })
  })

  it('troca o código pelo nome do município quando ele carrega', () => {
    currentParams = new URLSearchParams('municipio=3550308')
    vi.mocked(useMunicipios).mockReturnValue({
      municipios: {},
      isLoading: true,
      isError: false,
    })

    const { rerender } = render(<SearchHeaderCursos module="4" />)

    const municipioInput = screen.getByLabelText('município')
    expect(municipioInput).toHaveValue('3550308')

    vi.mocked(useMunicipios).mockReturnValue({
      municipios: { SP: [{ codigo: '3550308', nome: 'São Paulo' }] },
      isLoading: false,
      isError: false,
    })
    rerender(<SearchHeaderCursos module="4" />)

    expect(municipioInput).toHaveValue('São Paulo')
  })
})
