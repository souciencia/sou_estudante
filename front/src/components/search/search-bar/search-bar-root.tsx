'use client'

import {
  type FormEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import type { Module } from '@/lib/module'
import { cn } from '@/utils/cn'
import {
  SearchBarContext,
  type SearchBarFieldId,
  type SearchBarItem,
  type SearchBarSelection,
} from './search-bar-context'

const FIELD_ORDER: SearchBarFieldId[] = ['curso', 'instituicao', 'municipio']

export interface SearchBarRootProps {
  children: ReactNode
  module?: Module
  className?: string
  /** Chamado ao submeter (Enter ou botão "Buscar") com a seleção atual. */
  onSubmit: (selection: SearchBarSelection) => void
  /** Seleção inicial (ex.: vinda da URL em `/cursos`). */
  defaultSelection?: SearchBarSelection
}

export function SearchBarRoot({
  children,
  module,
  className,
  onSubmit,
  defaultSelection,
}: SearchBarRootProps) {
  const [selection, setSelection] = useState<SearchBarSelection>(
    defaultSelection ?? {},
  )
  const inputRefs = useRef<
    Partial<Record<SearchBarFieldId, HTMLInputElement | null>>
  >({})
  const submitRef = useRef<HTMLButtonElement | null>(null)

  // `defaultSelection` vem da URL e pode mudar de forma assíncrona (ex.: o nome
  // do município só resolve após o carregamento de `/municipios`). Re-sincroniza
  // a seleção quando o conteúdo real muda, sem descartar digitação em curso.
  const defaultSelectionKeyRef = useRef(JSON.stringify(defaultSelection ?? {}))

  useEffect(() => {
    const key = JSON.stringify(defaultSelection ?? {})
    if (key !== defaultSelectionKeyRef.current) {
      defaultSelectionKeyRef.current = key
      setSelection(defaultSelection ?? {})
    }
  }, [defaultSelection])

  const select = useCallback((id: SearchBarFieldId, item: SearchBarItem) => {
    setSelection((prev) => ({ ...prev, [id]: item }))
  }, [])

  const clear = useCallback((id: SearchBarFieldId) => {
    setSelection((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
  }, [])

  const registerInput = useCallback(
    (id: SearchBarFieldId, el: HTMLInputElement | null) => {
      inputRefs.current[id] = el
    },
    [],
  )

  const registerSubmit = useCallback((el: HTMLButtonElement | null) => {
    submitRef.current = el
  }, [])

  const focusNext = useCallback((id: SearchBarFieldId) => {
    const index = FIELD_ORDER.indexOf(id)
    const next = FIELD_ORDER.slice(index + 1).find(
      (field) => inputRefs.current[field],
    )
    if (next) {
      inputRefs.current[next]?.focus()
    } else {
      submitRef.current?.focus()
    }
  }, [])

  // Avança o foco para o próximo subcampo; no último, ativa o botão "Buscar"
  // (submete o formulário). Usado pelo Enter para atravessar subcampos vazios.
  const advanceOrSubmit = useCallback((id: SearchBarFieldId) => {
    const index = FIELD_ORDER.indexOf(id)
    const next = FIELD_ORDER.slice(index + 1).find(
      (field) => inputRefs.current[field],
    )
    if (next) {
      inputRefs.current[next]?.focus()
    } else {
      submitRef.current?.click()
    }
  }, [])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit(selection)
  }

  return (
    <SearchBarContext.Provider
      value={{
        selection,
        select,
        clear,
        registerInput,
        registerSubmit,
        focusNext,
        advanceOrSubmit,
      }}
    >
      <form
        data-module={module}
        onSubmit={handleSubmit}
        className={cn(
          'relative flex flex-col gap-2 font-sans text-fg',
          'sm:flex-row sm:items-center sm:gap-2 sm:rounded-full sm:border sm:border-accent-deep/20 sm:bg-surface-lv2 sm:py-2.5 sm:pl-4 sm:pr-1.5',
          className,
        )}
      >
        {children}
      </form>
    </SearchBarContext.Provider>
  )
}
