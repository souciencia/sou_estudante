import type { LucideIcon } from 'lucide-react'
import {
  CalendarDays,
  Clock,
  GraduationCap,
  Laptop,
  MapPin,
  TrendingDown,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { Hero } from '@/components/layout/hero/hero'
import { CourseSearchEntry } from '@/components/search/course-search-entry/course-search-entry'
import { SearchHelp } from '@/components/search/search-help/search-help'
import { SEARCH_HELP_HOME_CONTENT } from '@/components/search/search-help/search-help-content'
import { Card } from '@/components/ui/card'
import { IconTile } from '@/components/ui/icon-tile/icon-tile'
import { Route } from '@/components/ui/route/route'
import { MODULES } from '@/lib/module'
import './bussola.css'

interface SectionSubtitleProps {
  one: string
  two: string
  three: string
}

function SectionSubtitle({ one, two, three }: SectionSubtitleProps) {
  return (
    <>
      <h2 className="mb-3 text-center font-display text-[clamp(1.6rem,4.2vw,2.4rem)] font-semibold leading-[1.12] tracking-[-0.3px] text-fg">
        {one}
        <br />
        <em className="italic text-m1-deep">{two}</em>
      </h2>

      <h3 className="mx-auto mb-7.5 max-w-130 text-center text-lg leading-[1.6] text-fg-muted">
        {three}
      </h3>
    </>
  )
}

interface InfoCardProps {
  icon: LucideIcon
  title: string
  source?: string
  children: ReactNode
}

function InfoCard({ icon: Icon, title, source, children }: InfoCardProps) {
  return (
    <Card className="lg:p-8">
      <Card.Header className="items-center gap-3">
        <IconTile>
          <Icon className="size-4" />
        </IconTile>
        <h3 className="font-display font-bold text-md text-fg ">{title}</h3>
      </Card.Header>

      <div className="mt-4 flex flex-col gap-2.5 text-sm leading-[1.6] text-fg">
        {children}
      </div>

      {source && (
        <span className="mt-4 inline-flex items-center rounded-control border border-info-border bg-info-surface px-2.5 py-1 text-xs font-semibold text-info-deep">
          {source}
        </span>
      )}
    </Card>
  )
}

interface TermProps {
  term: string
  children: ReactNode
}

function Term({ term, children }: TermProps) {
  return (
    <p className="border-l-2 border-accent/40 pl-3">
      <strong className="font-semibold">{term}</strong> {children}
    </p>
  )
}

export default function Home() {
  return (
    <div className="bg-surface-lv1 rounded-b-lg mx-auto w-full min-[860px]:max-w-home shadw">
      <Hero />

      <section className="px-5 pb-8 pt-10">
        <div className="mb-5">
          <div className="mb-2.5 text-center text-xs font-bold uppercase tracking-[0.9px] text-fg-muted">
            Por onde você quer começar?
          </div>
          <p className="mx-auto mb-7.5 max-w-130 text-center text-lg leading-[1.6] text-fg-muted">
            Preencha um ou mais dos três campos na barra de pesquisa
          </p>

          <CourseSearchEntry className="z-50" />

          <SearchHelp
            sections={SEARCH_HELP_HOME_CONTENT}
            className="mx-auto mt-3 max-w-4xl"
          />
        </div>
        <div>
          <div className="mb-2.5 text-center text-xs font-bold uppercase tracking-[0.9px] text-fg-muted">
            Ou explore as
          </div>

          <SectionSubtitle
            one="Cinco rotas para"
            two="a sua decisão."
            three="Escolha a pergunta que mais interessa a você agora. Não há uma ordem
            certa para começar."
          />

          <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2.5 max-w-[820px] mx-auto">
            {MODULES.map((module) => (
              <Route key={module} module={module} />
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 pb-8 pt-10">
        <SectionSubtitle
          one="Tudo que você"
          two="precisa entender."
          three="As informações mais importantes para quem busca ingressar nos cursos superiores"
        />

        <div className="gap-4 flex flex-col md:p-4 lg:p-7">
          <InfoCard icon={GraduationCap} title="O que é o Conceito Enade?">
            <p>
              O Enade avalia o desempenho dos estudantes que estão concluindo o
              curso, comparando o que aprenderam com os conteúdos e as
              competências esperados para aquela formação. A partir dos
              resultados, o Inep calcula o Conceito Enade em uma escala de 1 a
              5: quanto maior o conceito, melhor o desempenho do curso nesse
              indicador.
            </p>
            <p>
              O Enade acontece em ciclos, então nem todos os cursos são
              avaliados no mesmo ano. Ele é um dos indicadores de qualidade — e
              não deve ser lido, sozinho, como uma medida completa dela.
            </p>
            <p>Alguns cursos não têm Conceito Enade por dois motivos:</p>
            <Term term="Sem avaliação no ciclo:">
              a área do curso não foi avaliada no ciclo mais recente, pois as
              áreas são avaliadas em anos diferentes.
            </Term>
            <Term term="Sem conceito (SC):">
              o curso participou do Enade, mas o Inep não calculou um conceito —
              por exemplo, quando não há estudantes concluintes em número
              suficiente.
            </Term>
            <p>
              No painel, essas duas situações aparecem com um selo esfumaçado.
              Isso não indica nota baixa: indica que não há Conceito Enade
              disponível.
            </p>
          </InfoCard>

          <InfoCard icon={TrendingDown} title="O que é a taxa de desistência?">
            <p>
              Mostra a proporção de estudantes que ingressaram no curso e
              deixaram de frequentá-lo ao longo de cinco anos. Por isso, o dado
              sempre informa o ano de ingresso da turma e o período em que ela
              foi acompanhada.
            </p>
            <p>
              A desistência varia muito entre áreas do conhecimento. Para
              comparar de forma justa, coloque lado a lado cursos semelhantes:
              Pedagogia com Pedagogia, Medicina com Medicina.
            </p>
          </InfoCard>

          <InfoCard
            icon={Laptop}
            title="O que muda entre presencial, semipresencial e EaD?"
          >
            <p>
              A principal diferença está em como as atividades do curso se
              dividem entre encontros presenciais e atividades a distância:
            </p>
            <Term term="Presencial:">
              a maior parte das atividades acontece na instituição.
            </Term>
            <Term term="Semipresencial:">
              combina uma parte importante de atividades presenciais com
              atividades a distância.
            </Term>
            <Term term="EaD:">
              a maior parte das atividades é a distância, mas o curso também
              pode exigir atividades presenciais, inclusive nos polos.
            </Term>
            <p>
              As regras mudaram em 2025 e estão sendo implantadas gradualmente.
              Confira no site da instituição como o curso que você considera
              está organizado.
            </p>
          </InfoCard>

          <InfoCard
            icon={Clock}
            title="Cursos EaD e semipresenciais têm horário de aula?"
          >
            <p>
              No Censo da Educação Superior, cursos EaD e semipresenciais não
              são classificados por turno (diurno, noturno etc.). Isso não
              significa que dá para fazer tudo em qualquer horário.
            </p>
            <p>
              Algumas atividades podem ser assíncronas, em horários flexíveis.
              Outras têm dia e hora definidos, como aulas ao vivo, provas e
              encontros presenciais. Antes de se inscrever, confira quais
              atividades têm horário fixo e com que frequência exigem presença.
            </p>
          </InfoCard>

          <InfoCard icon={MapPin} title="Onde o curso é oferecido?">
            <p>
              Nos cursos presenciais, o painel mostra o município onde o curso é
              ofertado, segundo o Censo da Educação Superior.
            </p>
            <p>
              Nos cursos a distância, mostramos os municípios com polo
              registrado no Censo 2024. Como o endereço exato dos polos não está
              nos dados do painel, consulte o site da instituição para confirmar
              o endereço e se o polo segue em funcionamento.
            </p>
          </InfoCard>

          <InfoCard
            icon={CalendarDays}
            title="Por que os dados são de anos diferentes?"
          >
            <p>
              Cada fonte é atualizada em um momento próprio. Por isso, você verá
              anos de referência diferentes no painel: confira sempre o ano
              indicado ao lado de cada informação.
            </p>
            <p>
              Nesta edição: Censo da Educação Superior 2024, Sisu 2026, Enade
              ciclo 2021–2023 e cadastro e-MEC 2026. O Censo é publicado com
              cerca de dois anos de defasagem — por isso, vagas, docentes e
              municípios de polo refletem 2024, não o ano corrente.
            </p>
          </InfoCard>
        </div>
      </section>
    </div>
  )
}
