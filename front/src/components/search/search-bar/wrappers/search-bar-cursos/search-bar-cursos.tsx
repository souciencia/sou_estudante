'use client'

import { useRouter } from 'next/navigation'
import {
  SearchBar,
  type SearchBarFiltros,
  type SearchBarSelection,
} from '@/components/search/search-bar'
import type { Module } from '@/lib/module'
import { useSugestoesBusca } from '@/services/api/use-sugestoes-busca'

function useCursoSugestoes(termo: string, filtros: SearchBarFiltros) {
  return useSugestoesBusca(
    'curso',
    termo,
    filtros.curso,
    filtros.ies,
    filtros.municipio,
  )
}

function useIesSugestoes(termo: string, filtros: SearchBarFiltros) {
  return useSugestoesBusca(
    'ies',
    termo,
    filtros.curso,
    filtros.ies,
    filtros.municipio,
  )
}

function useMunicipioSugestoes(termo: string, filtros: SearchBarFiltros) {
  return useSugestoesBusca(
    'municipio',
    termo,
    filtros.curso,
    filtros.ies,
    filtros.municipio,
  )
}

export interface SearchBarCursosProps {
  module?: Module
  className?: string
  /** Seleção inicial (ex.: vinda da URL em `/cursos`). */
  defaultSelection?: SearchBarSelection
  /** Submissão customizada; por padrão navega para `/cursos?...`. */
  onSubmit?: (selection: SearchBarSelection) => void
}

function formatCursos(count: number) {
  return count === 1 ? '1 curso' : `${count} cursos`
}

function formatInstituicoes(count: number) {
  return count === 1 ? '1 instituição' : `${count} instituições`
}

/** Barra de busca unificada do domínio Cursos (curso + instituição + município). */
export function SearchBarCursos({
  module,
  className,
  defaultSelection,
  onSubmit,
}: SearchBarCursosProps) {
  const router = useRouter()

  const handleSubmit = (selection: SearchBarSelection) => {
    if (onSubmit) {
      onSubmit(selection)
      return
    }

    const params = new URLSearchParams()
    if (selection.curso) params.set('q', selection.curso.nome)
    if (selection.instituicao) params.set('ies', selection.instituicao.nome)
    if (selection.municipio?.codigo)
      params.set('municipio', selection.municipio.codigo)
    router.push(`/cursos?${params.toString()}`)
  }

  return (
    <SearchBar
      module={module}
      className={className}
      defaultSelection={defaultSelection}
      onSubmit={handleSubmit}
    >
      <SearchBar.Field
        id="curso"
        label="curso"
        placeholder="Ex.: Terapia Ocupacional"
        listLabel="Sugestões de cursos"
        allowFreeText
        formatCount={formatInstituicoes}
        useSuggestions={useCursoSugestoes}
      />
      <SearchBar.Field
        id="instituicao"
        label="instituição"
        placeholder="Ex.: Unifesp"
        listLabel="Sugestões de instituições"
        allowFreeText
        formatCount={formatCursos}
        useSuggestions={useIesSugestoes}
      />
      <SearchBar.Field
        id="municipio"
        label="município"
        placeholder="Ex.: São Paulo"
        listLabel="Sugestões de municípios"
        formatCount={formatCursos}
        useSuggestions={useMunicipioSugestoes}
      />
      <SearchBar.Submit>Buscar</SearchBar.Submit>
    </SearchBar>
  )
}
