'use client'

import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button/button'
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
    <Button
      v="dark"
      type="submit"
      ref={registerSubmit}
      className={cn(
        'rounded-control px-6 py-3 text-xs tracking-normal',
        'sm:shrink-0 sm:rounded-full sm:py-2',
        className,
      )}
    >
      {children}
    </Button>
  )
}
