import { SearchBarField } from './search-bar-field'
import { SearchBarRoot } from './search-bar-root'
import { SearchBarSubmit } from './search-bar-submit'

export const SearchBar = Object.assign(SearchBarRoot, {
  Field: SearchBarField,
  Submit: SearchBarSubmit,
})

export type {
  SearchBarFieldId,
  SearchBarItem,
  SearchBarSelection,
} from './search-bar-context'
export type {
  SearchBarFieldProps,
  SearchBarFiltros,
  SearchBarSuggestion,
} from './search-bar-field'
export type { SearchBarRootProps } from './search-bar-root'
export type { SearchBarSubmitProps } from './search-bar-submit'
