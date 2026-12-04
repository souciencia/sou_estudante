'use client'

import { SearchBarCursos } from '@/components/search/search-bar/wrappers/search-bar-cursos/search-bar-cursos'
import type { Module } from '@/lib/module'
import { cn } from '@/utils/cn'

export interface CourseSearchEntryProps {
  module?: Module
  className?: string
}

/**
 * Barra de busca geral de cursos: redireciona para a busca de cursos
 * (`/cursos?...`) com os três subcampos (curso, instituição e município),
 * usada na home.
 */
export function CourseSearchEntry({
  module,
  className,
}: CourseSearchEntryProps) {
  return (
    <SearchBarCursos
      module={module}
      className={cn('w-full max-w-4xl mx-auto drop-shadow-lg', className)}
    />
  )
}
