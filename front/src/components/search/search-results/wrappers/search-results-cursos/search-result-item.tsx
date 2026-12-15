import { MapPin } from 'lucide-react'
import Link from 'next/link'
import type { ReactElement } from 'react'
import { CompareCourseLink } from '@/components/compare/compare-course-link'
import { MaskEnade } from '@/components/enade/mask-enade/mask-enade'
import { SeloEnade } from '@/components/enade/selo-enade/selo-enade'
import { Card, type CardTag } from '@/components/ui/card'
import { TagEnade } from '@/components/ui/tag/wrappers/tag-enade/tag-enade'
import { parseEnadeLevel } from '@/lib/enade'
import type { Module } from '@/lib/module'
import type { Curso } from '@/services/api/types'
import { cn } from '@/utils/cn'
import { getValidSigla } from '@/utils/siglas'
import { buildTurno } from '@/utils/turno'

interface SearchResultItemProps {
  curso: Curso
  module?: Module
  /** Origem da busca (ex.: `ingresso`), que define o perfil para onde o card aponta. */
  to?: string
}

export function SearchResultItem({ curso, module, to }: SearchResultItemProps) {
  // Extrair dados da estrutura completa
  const nomeCurso = curso.curso?.no_curso || 'Curso não especificado'
  const instituicao = curso.instituicao?.no_ies || ''
  const siglaInstituicao = getValidSigla(curso.instituicao.sg_ies)
  const modalidade = curso.curso?.no_modalidade_ensino || ''
  const municipio = curso.localizacao?.no_municipio || ''
  const uf = curso.localizacao?.sg_uf || ''
  const grauAcademico = curso.curso.no_grau_academico || ''

  // Dados de qualidade
  const conceitoEnade = parseEnadeLevel(curso.enade?.conceito_faixa_enade)
  const taxaDesistencia = curso.tda?.tda

  // Dados do SISU
  const temSisu = curso.sisu?.tem_sisu ?? false
  const turnos = buildTurno(curso)
  const turno = turnos.value === 'Não informado' ? '' : turnos.value
  const gratuito = curso.curso?.in_gratuito

  // Localização
  const localizacaoItens = [municipio, uf].filter(Boolean)
  const localizacaoTag = localizacaoItens.join(', ')

  // Vagas (Censo)
  const totalVagas = curso.censo_metricas?.qt_vg_total
  const vagasTag =
    typeof totalVagas === 'number'
      ? `${totalVagas} ${totalVagas === 1 ? 'vaga' : 'vagas'}`
      : undefined

  // Montar tags dinâmicas
  const tags: Array<string | CardTag | ReactElement> = []

  tags.push(<TagEnade key="enade" level={conceitoEnade} />)
  if (gratuito) tags.push({ label: 'Gratuito', tone: 'destak' })
  if (temSisu) tags.push({ label: 'Com vagas no Sisu', tone: 'destak' })
  if (grauAcademico) tags.push(grauAcademico)
  if (vagasTag) {
    tags.push({ label: vagasTag })
  }
  if (modalidade) tags.push(modalidade)
  if (turno && turno.toLowerCase() !== modalidade.toLowerCase()) {
    tags.push(turno)
  }
  if (localizacaoTag && uf !== '7') {
    tags.push({
      label: localizacaoTag,
      icon: <MapPin aria-hidden className="size-3" />,
      tone: 'curso',
    })
  }

  const cardContent = (
    <div className="flex flex-col items-start gap-2">
      <Card.Backdrop>
        <MaskEnade level={conceitoEnade} className="translate-x-6 opacity-80" />
      </Card.Backdrop>
      <Card.Header className="gap-3">
        <SeloEnade level={conceitoEnade} size="md" />
        <div>
          <h4 className="font-display font-bold text-base">{nomeCurso}</h4>
          <h5 className="font-sans text-fg-muted text-sm">
            {siglaInstituicao
              ? `${siglaInstituicao} • ${instituicao}`
              : instituicao}
          </h5>
        </div>
      </Card.Header>

      {tags.length > 0 && <Card.Tags source={tags} className="pb-3" />}

      <Card.ProgressBar
        title="Taxa de desistência acumulada (5 anos)"
        percentage={
          typeof taxaDesistencia === 'number'
            ? `${Math.round(taxaDesistencia)}%`
            : undefined
        }
        emptyHint="sem dados"
      />
    </div>
  )

  const id = curso.sequencial
  if (id === undefined) {
    return <Card module={module}>{cardContent}</Card>
  }

  const detailHref =
    to === 'ingresso'
      ? `/ingresso/${id}`
      : to === 'permanencia'
        ? `/permanencia/${id}`
        : `/cursos/${id}`

  return (
    <Card module={module}>
      <Link
        href={detailHref}
        aria-label={`Ver detalhes do curso ${nomeCurso}`}
        className="block w-full flex-1 rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-deep"
      >
        {cardContent}
      </Link>
      <footer
        className={cn(
          'flex mt-4 pt-3 -z-10',
          'bg-no-repeat bg-[length:77%_1px] bg-left-top bg-gradient-to-r from-border-primary to-border-primary',
        )}
      >
        <CompareCourseLink courseId={id} module={module} />
      </footer>
    </Card>
  )
}
