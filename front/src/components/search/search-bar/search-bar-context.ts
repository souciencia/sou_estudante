import { createContext, useContext } from 'react'

export type SearchBarFieldId = 'curso' | 'instituicao' | 'municipio'

/** Item escolhido num subcampo: nome exibido e, para município, o código IBGE. */
export interface SearchBarItem {
  nome: string
  codigo?: string
  /**
   * Sigla da IES. Quando presente, é o que aparece na barra (tag); o nome
   * completo continua em `nome`, usado para o filtro cruzado e a busca.
   */
  sigla?: string
  /**
   * Indica que o valor veio de uma sugestão selecionada (valor real/exato),
   * apto a filtrar os demais subcampos. Texto livre (não selecionado) tem
   * `exato` falso e não participa do cross-filter.
   */
  exato?: boolean
}

export type SearchBarSelection = Partial<
  Record<SearchBarFieldId, SearchBarItem>
>

export interface SearchBarContextValue {
  selection: SearchBarSelection
  select: (id: SearchBarFieldId, item: SearchBarItem) => void
  clear: (id: SearchBarFieldId) => void
  registerInput: (id: SearchBarFieldId, el: HTMLInputElement | null) => void
  registerSubmit: (el: HTMLButtonElement | null) => void
  focusNext: (id: SearchBarFieldId) => void
  advanceOrSubmit: (id: SearchBarFieldId) => void
}

export const SearchBarContext = createContext<SearchBarContextValue | null>(
  null,
)

/**
 * Lê o contexto da barra, falhando alto se o subcomponente for renderizado
 * fora de <SearchBar.Root>.
 */
export function useSearchBarContext(name: string): SearchBarContextValue {
  const context = useContext(SearchBarContext)
  if (context === null) {
    throw new Error(`${name} must be rendered inside <SearchBar.Root>.`)
  }
  return context
}
