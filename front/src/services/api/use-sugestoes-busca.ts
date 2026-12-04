'use client'

import { useEffect, useState } from 'react'
import { buscaService } from './busca.service'
import { API_CONFIG } from './config'
import type { BuscaSugestao, TipoBusca } from './types'

export interface UseSugestoesBuscaReturn {
  sugestoes: BuscaSugestao[]
  isLoading: boolean
}

/**
 * Hook de autocomplete facetado. Recebe o subcampo em foco, o termo digitado e
 * as escolhas já feitas nos demais subcampos (cross-filter). As dependências
 * são primitivas (strings) para o efeito não disparar por identidade de objeto.
 */
export function useSugestoesBusca(
  tipo: TipoBusca,
  termo: string,
  curso = '',
  ies = '',
  municipio = '',
): UseSugestoesBuscaReturn {
  const normalized = termo.trim()

  const [sugestoes, setSugestoes] = useState<BuscaSugestao[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (normalized.length < API_CONFIG.SUGGEST_MIN_CHARS) {
      setSugestoes((prev) => (prev.length > 0 ? [] : prev))
      setIsLoading(false)
      return
    }

    let isCurrent = true
    setSugestoes([])
    setIsLoading(true)

    buscaService
      .sugerir(tipo, normalized, { curso, ies, municipio })
      .then((items) => {
        if (isCurrent) setSugestoes(items)
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false)
      })

    return () => {
      isCurrent = false
    }
  }, [normalized, tipo, curso, ies, municipio])

  return { sugestoes, isLoading }
}
