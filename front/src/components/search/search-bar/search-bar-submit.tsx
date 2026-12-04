'use client'

import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { useSearchBarContext } from './search-bar-context'

export interface SearchBarSubmitProps {
  children?: ReactNode
  className?: string
}

export function SearchBarSubmit({
  children = 'Buscar',
  className,
}: SearchBarSubmitProps) {
  const { registerSubmit } = useSearchBarContext('SearchBar.Submit')

  return (
    <button
      type="submit"
      ref={registerSubmit}
      className={cn(
        'rounded-control bg-navy-900 px-6 py-3 font-sans text-xs font-semibold text-on-dark',
        'transition-colors duration-200 hover:bg-navy-950',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-deep',
        'sm:shrink-0 sm:rounded-full sm:py-2',
        className,
      )}
    >
      {children}
    </button>
  )
}
