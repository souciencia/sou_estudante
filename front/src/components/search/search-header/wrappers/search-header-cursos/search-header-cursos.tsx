'use client'

import { useSearchParams } from 'next/navigation'
import type { SearchBarSelection } from '@/components/search/search-bar'
import { SearchBarCursos } from '@/components/search/search-bar/wrappers/search-bar-cursos/search-bar-cursos'
import type { Module } from '@/lib/module'
import type { MunicipiosMap } from '@/services/api/types'
import { useMunicipios } from '@/services/api/use-municipios'
import { useSearchCursos } from '@/services/api/use-search-cursos'

interface SearchHeaderCursosProps {
  module?: Module
}

function municipioNameByCode(
  municipios: MunicipiosMap,
  codigo: string,
): string | undefined {
  for (const lista of Object.values(municipios)) {
    const encontrado = lista.find((item) => item.codigo === codigo)
    if (encontrado) return encontrado.nome
  }
  return undefined
}

export function SearchHeaderCursos({ module }: SearchHeaderCursosProps) {
  const { updateParams } = useSearchCursos()
  const { municipios } = useMunicipios()
  const searchParams = useSearchParams()

  const defaultSelection: SearchBarSelection = {}
  const q = searchParams?.get('q')
  const ies = searchParams?.get('ies')
  const municipio = searchParams?.get('municipio')
  if (q) defaultSelection.curso = { nome: q }
  if (ies) defaultSelection.instituicao = { nome: ies }
  if (municipio)
    defaultSelection.municipio = {
      codigo: municipio,
      nome: municipioNameByCode(municipios, municipio) ?? municipio,
    }

  const handleSubmit = (selection: SearchBarSelection) => {
    updateParams({
      q: selection.curso?.nome ?? null,
      ies: selection.instituicao?.nome ?? null,
      municipio: selection.municipio?.codigo ?? null,
      page: '1',
    })
  }

  return (
    <SearchBarCursos
      module={module}
      defaultSelection={defaultSelection}
      onSubmit={handleSubmit}
    />
  )
}
