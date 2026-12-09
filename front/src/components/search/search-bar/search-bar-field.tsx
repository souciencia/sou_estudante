'use client'

import { X } from 'lucide-react'
import {
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import { API_CONFIG } from '@/services/api'
import { cn } from '@/utils/cn'
import {
  type SearchBarFieldId,
  type SearchBarItem,
  useSearchBarContext,
} from './search-bar-context'

export interface SearchBarFiltros {
  curso?: string
  ies?: string
  municipio?: string
}

export interface SearchBarSuggestion {
  nome: string
  codigo?: string
  sigla?: string
  count: number
}

export interface SearchBarFieldProps {
  id: SearchBarFieldId
  /** Rótulo exibido antes do campo (ex.: "curso"). */
  label: string
  placeholder: string
  /** Rótulo acessível da lista de sugestões. */
  listLabel: string
  /** Hook de sugestões do domínio, recebe o termo e os filtros cruzados. */
  useSuggestions: (
    termo: string,
    filtros: SearchBarFiltros,
  ) => { sugestoes: SearchBarSuggestion[]; isLoading: boolean }
  /** Formata a contagem de cada sugestão (ex.: "3 instituições"). */
  formatCount?: (count: number) => string
  /** Permite submeter texto livre (sem escolher sugestão) ao teclar Enter. */
  allowFreeText?: boolean
  debounceMs?: number
}

export function SearchBarField({
  id,
  label,
  placeholder,
  listLabel,
  useSuggestions,
  formatCount,
  allowFreeText = false,
  debounceMs = API_CONFIG.SEARCH_DEBOUNCE_MS,
}: SearchBarFieldProps) {
  const {
    selection,
    select,
    clear,
    registerInput,
    focusNext,
    advanceOrSubmit,
  } = useSearchBarContext('SearchBar.Field')

  const selected = selection[id]

  const inputId = useId()
  const listboxId = `${inputId}-listbox`
  const inputRef = useRef<HTMLInputElement | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const committingRef = useRef(false)

  const [value, setValue] = useState(selected?.nome ?? '')
  const [termo, setTermo] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  // Filtros cruzados: as escolhas dos demais subcampos (excluindo o atual).
  // Só valores exatos (selecionados no autocomplete) restringem os demais;
  // texto livre não vira filtro cruzado, senão "terap" zeraria os resultados.
  const curso =
    id === 'curso' || !selection.curso?.exato
      ? ''
      : (selection.curso.nome ?? '')
  const ies =
    id === 'instituicao' || !selection.instituicao?.exato
      ? ''
      : (selection.instituicao.nome ?? '')
  const municipio =
    id === 'municipio' ? '' : (selection.municipio?.codigo ?? '')

  const { sugestoes } = useSuggestions(termo, { curso, ies, municipio })

  const isOpen = open && sugestoes.length > 0

  const setInputRef = useCallback(
    (el: HTMLInputElement | null) => {
      inputRef.current = el
      registerInput(id, el)
    },
    [id, registerInput],
  )

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
  }, [])

  // Mantém o texto exibido em sincronia quando a seleção muda externamente
  // (ex.: o nome do município resolve após o carregamento de `/municipios`).
  useEffect(() => {
    if (selected) {
      setValue(selected.sigla ?? selected.nome)
    }
  }, [selected])

  const commitSelection = (item: SearchBarItem) => {
    // Marca a seleção para que o blur gerado pelo focusNext (avanço de campo)
    // não re-comite o rascunho digitado por cima da sugestão escolhida.
    committingRef.current = true
    select(id, item)
    setValue(item.sigla ?? item.nome)
    setOpen(false)
    setActiveIndex(-1)
    focusNext(id)
  }

  const selectOption = (suggestion: SearchBarSuggestion) => {
    commitSelection({
      nome: suggestion.nome,
      codigo: suggestion.codigo,
      sigla: suggestion.sigla,
      exato: true,
    })
  }

  const handleClear = () => {
    clear(id)
    setValue('')
    setTermo('')
    setActiveIndex(-1)
    inputRef.current?.focus()
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value
    setValue(nextValue)
    setOpen(true)
    setActiveIndex(-1)

    if (timerRef.current) {
      clearTimeout(timerRef.current)
    }

    if (debounceMs <= 0) {
      setTermo(nextValue.trim())
      return
    }

    timerRef.current = setTimeout(() => {
      setTermo(nextValue.trim())
    }, debounceMs)
  }

  const handleFocus = () => {
    if (!selected) setOpen(true)
  }

  const handleBlur = (_event: FocusEvent<HTMLInputElement>) => {
    setOpen(false)
    setActiveIndex(-1)
    // Se o blur veio do avanço de campo logo após escolher uma sugestão, não
    // re-comitar o rascunho (que ainda reflete o texto pré-seleção).
    if (committingRef.current) {
      committingRef.current = false
      return
    }
    // Ao sair do campo (Tab, clique fora ou no "Buscar"), o texto livre já
    // digitado vira uma tag, preservando o que foi acrescentado.
    if (!selected && allowFreeText) {
      const draft = value.trim()
      if (draft !== '') {
        select(id, { nome: draft })
      }
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      if (selected) {
        event.preventDefault()
        advanceOrSubmit(id)
        return
      }

      if (isOpen && activeIndex >= 0 && sugestoes[activeIndex]) {
        event.preventDefault()
        selectOption(sugestoes[activeIndex])
        return
      }

      if (allowFreeText && value.trim() !== '') {
        event.preventDefault()
        commitSelection({ nome: value.trim() })
        return
      }

      event.preventDefault()
      advanceOrSubmit(id)
      return
    }

    if (selected) {
      if (event.key === 'Backspace' || event.key === 'Delete') {
        event.preventDefault()
        handleClear()
      }
      return
    }

    if (!isOpen) {
      return
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setActiveIndex((current) => (current + 1) % sugestoes.length)
        break
      case 'ArrowUp':
        event.preventDefault()
        setActiveIndex((current) =>
          current <= 0 ? sugestoes.length - 1 : current - 1,
        )
        break
      case 'Escape':
        event.preventDefault()
        setOpen(false)
        setActiveIndex(-1)
        break
      default:
        break
    }
  }

  const handleOptionMouseDown = (
    event: MouseEvent<HTMLDivElement>,
    suggestion: SearchBarSuggestion,
  ) => {
    event.preventDefault()
    selectOption(suggestion)
  }

  return (
    <div
      data-sb-field={id}
      data-sb-filled={selected ? 'true' : 'false'}
      className={cn('relative sm:min-w-0 sm:flex-1')}
    >
      <div
        className={cn(
          'flex items-center gap-2 rounded-control border border-accent-deep/20 bg-surface-lv2 px-3 py-2.5',
          'sm:border-0 sm:bg-transparent sm:px-0 sm:py-0',
          'transition-colors',
        )}
      >
        <label
          htmlFor={inputId}
          className={cn(
            'shrink-0 rounded-full border px-2 py-0.5 font-sans text-xs font-bold',
            selected
              ? 'border-sb-deep text-sb-deep'
              : 'border-transparent text-gray-400',
          )}
        >
          {label}
        </label>

        <input
          ref={setInputRef}
          id={inputId}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-activedescendant={
            isOpen && activeIndex >= 0
              ? `${listboxId}-option-${activeIndex}`
              : undefined
          }
          autoComplete="off"
          value={value}
          readOnly={Boolean(selected)}
          placeholder={placeholder}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className={cn(
            'w-full min-w-0 bg-transparent font-sans text-sm text-fg placeholder:text-gray-400 focus:outline-none',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sb-deep',
            selected && 'cursor-default',
          )}
        />

        {selected && (
          <button
            type="button"
            onClick={handleClear}
            aria-label={`Remover ${label}`}
            className={cn(
              'shrink-0 rounded-full p-0.5 text-fg-muted transition-colors hover:text-sb-deep',
              'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sb-deep',
            )}
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={listLabel}
          className="scrollbar-visible absolute z-20 mt-2 max-h-72 w-full overflow-auto rounded-2xl border border-border-primary bg-surface-lv2 py-1 shadow-lg"
        >
          {sugestoes.map((suggestion, index) => (
            <div
              key={suggestion.codigo ?? suggestion.nome}
              id={`${listboxId}-option-${index}`}
              role="option"
              aria-selected={activeIndex === index}
              tabIndex={-1}
              onMouseDown={(event) => handleOptionMouseDown(event, suggestion)}
              className={cn(
                'flex cursor-pointer items-center justify-between gap-3 px-4 py-2 font-sans text-sm text-fg',
                'hover:bg-accent/10',
                activeIndex === index && 'bg-accent/10 text-accent-deep',
              )}
            >
              <span>
                {suggestion.sigla ? (
                  <>
                    <strong>{suggestion.sigla}</strong>: {suggestion.nome}
                  </>
                ) : (
                  suggestion.nome
                )}
              </span>
              {formatCount && suggestion.count > 0 && (
                <span className="shrink-0 rounded-full bg-surface-deep/30 px-2 py-0.5 font-sans text-xs text-fg-muted">
                  {formatCount(suggestion.count)}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
