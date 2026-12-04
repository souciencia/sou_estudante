import Image from 'next/image'
import { cn } from '@/utils/cn'

interface EquipeProfileProps {
  name: string
  cargo?: string
  src: string
  className?: string
}

/**
 * Cartão de pessoa da equipe: retrato em escala de cinza (`grayscale`, que
 * some no hover) + nome e cargo. Usado na página /equipe.
 */
export const EquipeProfile = ({
  name,
  cargo,
  src,
  className,
}: EquipeProfileProps) => {
  return (
    <figure
      className={cn(
        'flex flex-col items-center gap-3 rounded-card border border-border-primary bg-surface-lv2 p-4 text-center',
        className,
      )}
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-panel bg-surface-lv1">
        <Image
          src={src}
          alt={name}
          fill
          sizes="(min-width: 48rem) 33vw, 50vw"
          referrerPolicy="no-referrer"
          className="object-cover object-top grayscale transition-[filter] duration-cruise"
        />
      </div>

      <figcaption className="flex flex-col items-center gap-0.5">
        <span className="font-display text-base font-semibold leading-snug text-fg">
          {name}
        </span>
        {cargo && <span className="text-sm text-fg-muted">{cargo}</span>}
      </figcaption>
    </figure>
  )
}
