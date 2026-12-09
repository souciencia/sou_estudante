import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SearchBar } from './index'

function makeSuggestionsMock() {
  const mock = vi.fn()
  mock.mockReturnValue({ sugestoes: [], isLoading: false })
  return mock
}

function renderBar(onSubmit: (selection: unknown) => void) {
  const cursoSuggestions = makeSuggestionsMock()
  const iesSuggestions = makeSuggestionsMock()
  const municipioSuggestions = makeSuggestionsMock()

  render(
    <SearchBar onSubmit={onSubmit as never}>
      <SearchBar.Field
        id="curso"
        label="curso"
        placeholder="Ex.: curso"
        listLabel="Sugestões de cursos"
        allowFreeText
        debounceMs={0}
        useSuggestions={cursoSuggestions}
      />
      <SearchBar.Field
        id="instituicao"
        label="instituição"
        placeholder="Ex.: instituição"
        listLabel="Sugestões de instituições"
        debounceMs={0}
        useSuggestions={iesSuggestions}
      />
      <SearchBar.Field
        id="municipio"
        label="município"
        placeholder="Ex.: município"
        listLabel="Sugestões de municípios"
        debounceMs={0}
        useSuggestions={municipioSuggestions}
      />
      <SearchBar.Submit />
    </SearchBar>,
  )

  return { cursoSuggestions, iesSuggestions, municipioSuggestions }
}

describe('SearchBar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renderiza os três subcampos e o botão Buscar', () => {
    renderBar(vi.fn())

    expect(screen.getByLabelText('curso')).toBeInTheDocument()
    expect(screen.getByLabelText('instituição')).toBeInTheDocument()
    expect(screen.getByLabelText('município')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Buscar' })).toBeInTheDocument()
  })

  it('insere uma tag ao escolher sugestão e avança o foco', () => {
    const { cursoSuggestions } = renderBar(vi.fn())
    cursoSuggestions.mockReturnValue({
      sugestoes: [{ nome: 'Terapia Ocupacional', count: 12 }],
      isLoading: false,
    })

    const cursoInput = screen.getByLabelText('curso')
    fireEvent.focus(cursoInput)
    fireEvent.change(cursoInput, { target: { value: 'terapia' } })

    fireEvent.mouseDown(
      screen.getByRole('option', { name: 'Terapia Ocupacional' }),
    )

    expect(cursoInput).toHaveValue('Terapia Ocupacional')
    expect(cursoInput).toHaveAttribute('readonly')
    expect(document.activeElement).toBe(screen.getByLabelText('instituição'))
  })

  it('não sobrescreve a sugestão com o rascunho ao avançar o foco', () => {
    const onSubmit = vi.fn()
    const { cursoSuggestions } = renderBar(onSubmit)
    cursoSuggestions.mockReturnValue({
      sugestoes: [{ nome: 'Terapia Ocupacional', count: 12 }],
      isLoading: false,
    })

    const cursoInput = screen.getByLabelText('curso')
    fireEvent.focus(cursoInput)
    fireEvent.change(cursoInput, { target: { value: 'terapia' } })
    fireEvent.mouseDown(
      screen.getByRole('option', { name: 'Terapia Ocupacional' }),
    )

    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(onSubmit).toHaveBeenCalledWith({
      curso: { nome: 'Terapia Ocupacional', exato: true },
    })
  })

  it('apaga a tag com backspace', () => {
    renderBar(vi.fn())

    const cursoInput = screen.getByLabelText('curso')
    fireEvent.focus(cursoInput)
    fireEvent.change(cursoInput, { target: { value: 'medicina' } })
    fireEvent.keyDown(cursoInput, { key: 'Enter' })

    expect(cursoInput).toHaveValue('medicina')

    fireEvent.keyDown(cursoInput, { key: 'Backspace' })

    expect(cursoInput).toHaveValue('')
    expect(cursoInput).not.toHaveAttribute('readonly')
  })

  it('avança o foco para o próximo subcampo com Enter mesmo vazio', () => {
    renderBar(vi.fn())

    const cursoInput = screen.getByLabelText('curso')
    fireEvent.focus(cursoInput)
    fireEvent.keyDown(cursoInput, { key: 'Enter' })

    expect(document.activeElement).toBe(screen.getByLabelText('instituição'))
  })

  it('atravessa todos os subcampos vazios com Enter até o município', () => {
    renderBar(vi.fn())

    const cursoInput = screen.getByLabelText('curso')
    fireEvent.focus(cursoInput)
    fireEvent.keyDown(cursoInput, { key: 'Enter' })

    const instituicaoInput = screen.getByLabelText('instituição')
    expect(document.activeElement).toBe(instituicaoInput)

    fireEvent.keyDown(instituicaoInput, { key: 'Enter' })

    expect(document.activeElement).toBe(screen.getByLabelText('município'))
  })

  it('preenche o curso e atravessa instituição e município com Enter até submeter', () => {
    const onSubmit = vi.fn()
    renderBar(onSubmit)

    const cursoInput = screen.getByLabelText('curso')
    fireEvent.focus(cursoInput)
    fireEvent.change(cursoInput, { target: { value: 'medicina' } })
    fireEvent.keyDown(cursoInput, { key: 'Enter' })

    const instituicaoInput = screen.getByLabelText('instituição')
    expect(document.activeElement).toBe(instituicaoInput)

    fireEvent.keyDown(instituicaoInput, { key: 'Enter' })
    expect(document.activeElement).toBe(screen.getByLabelText('município'))

    fireEvent.keyDown(screen.getByLabelText('município'), { key: 'Enter' })
    expect(onSubmit).toHaveBeenCalledWith({ curso: { nome: 'medicina' } })
  })

  it('submete ao pressionar Enter no último subcampo vazio', () => {
    const onSubmit = vi.fn()
    renderBar(onSubmit)

    const municipioInput = screen.getByLabelText('município')
    fireEvent.focus(municipioInput)
    fireEvent.keyDown(municipioInput, { key: 'Enter' })

    expect(onSubmit).toHaveBeenCalledWith({})
  })

  it('submete o texto livre ao clicar em Buscar', () => {
    const onSubmit = vi.fn()
    renderBar(onSubmit)

    const cursoInput = screen.getByLabelText('curso')
    fireEvent.focus(cursoInput)
    fireEvent.change(cursoInput, { target: { value: 'medicina' } })
    fireEvent.blur(cursoInput)

    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }))

    expect(onSubmit).toHaveBeenCalledWith({ curso: { nome: 'medicina' } })
  })

  it('envia os filtros cruzados ao autocomplete de outro subcampo', () => {
    const { cursoSuggestions, iesSuggestions } = renderBar(vi.fn())
    iesSuggestions.mockReturnValue({
      sugestoes: [{ nome: 'Universidade Federal de São Paulo', count: 30 }],
      isLoading: false,
    })

    const iesInput = screen.getByLabelText('instituição')
    fireEvent.focus(iesInput)
    fireEvent.change(iesInput, { target: { value: 'unif' } })
    fireEvent.mouseDown(
      screen.getByRole('option', { name: 'Universidade Federal de São Paulo' }),
    )

    const cursoInput = screen.getByLabelText('curso')
    fireEvent.focus(cursoInput)
    fireEvent.change(cursoInput, { target: { value: 'terapia' } })

    expect(cursoSuggestions).toHaveBeenLastCalledWith(
      'terapia',
      expect.objectContaining({ ies: 'Universidade Federal de São Paulo' }),
    )
  })

  it('mostra a sigla na tag ao escolher uma IES', () => {
    const { iesSuggestions } = renderBar(vi.fn())
    iesSuggestions.mockReturnValue({
      sugestoes: [
        {
          nome: 'Universidade Federal de São Paulo',
          sigla: 'UNIFESP',
          count: 30,
        },
      ],
      isLoading: false,
    })

    const iesInput = screen.getByLabelText('instituição')
    fireEvent.focus(iesInput)
    fireEvent.change(iesInput, { target: { value: 'unif' } })

    const option = screen.getByRole('option')
    expect(option).toHaveTextContent('UNIFESP')
    expect(option).toHaveTextContent('Universidade Federal de São Paulo')

    fireEvent.mouseDown(option)

    expect(iesInput).toHaveValue('UNIFESP')
  })

  it('não usa texto livre como filtro cruzado', () => {
    const { iesSuggestions } = renderBar(vi.fn())

    const cursoInput = screen.getByLabelText('curso')
    fireEvent.focus(cursoInput)
    fireEvent.change(cursoInput, { target: { value: 'terap' } })
    fireEvent.blur(cursoInput)

    const iesInput = screen.getByLabelText('instituição')
    fireEvent.focus(iesInput)
    fireEvent.change(iesInput, { target: { value: 'uni' } })

    expect(iesSuggestions).toHaveBeenLastCalledWith(
      'uni',
      expect.objectContaining({ curso: '' }),
    )
  })
})
