import type { Metadata } from 'next'
import { EquipeProfile } from '@/components/equipe/equipe-profile'

interface MembroEquipe {
  name: string
  src: string
}

const COORDENADORIA: MembroEquipe[] = [
  {
    name: 'Profa. Dra. Soraya Soubhi Smaili',
    src: 'https://souciencia.unifesp.br/images/equipe/SorayaS.png',
  },
  {
    name: 'Profa. Dra. Maria Angélica Pedra Minhoto',
    src: 'https://souciencia.unifesp.br/images/equipe/MariaAngelicaM.png',
  },
  {
    name: 'Prof. Dr. Carlos Eduardo Bielschowsky',
    src: 'https://souciencia.unifesp.br/images/equipe/CarlosB.png',
  },
  {
    name: 'Profa. Dra. Daniela Leal Musa',
    src: 'https://souciencia.unifesp.br/images/DanielaMusa_-_Daniela_Leal_Musa.jpg',
  },
  {
    name: 'Profa. Dra. Thaís Cavalcante Martins',
    src: 'https://souciencia.unifesp.br/images/foto_pb_sou_-_Tha%C3%ADs_Cavalcante_Martins.jpg',
  },
]

const EQUIPE_TECNICA: MembroEquipe[] = [
  {
    name: 'Bruno Pires Moreira Silva',
    src: 'https://souciencia.unifesp.br/images/mnwallimages/200x250/images/bruno_pires_1_-_Bruno_Pires.png',
  },
  {
    name: 'Ecila Alves de Oliveira Migliori',
    src: 'https://souciencia.unifesp.br/images/mnwallimages/200x250/images/Bolsistas_p%C3%B3s_doc/ecila-2020-PB_-_Ecila_Oliveira.jpeg',
  },
  {
    name: 'Fabiana Yumi Sato Kayanoki',
    src: 'https://souciencia.unifesp.br/images/mnwallimages/200x250/images/foto-sou-fysk_-_Fabiana_Yumi_Sato_Kayanoki.jpg',
  },
  {
    name: 'Gabriel Almeida Rodrigues Pereira',
    src: 'https://souciencia.unifesp.br/images/mnwallimages/200x250/images/perfi2l-removebg-preview_pb_-_GABRIEL_ALMEIDA.png',
  },
  {
    name: 'Luiza de Souza Ferreira',
    src: 'https://avatars.githubusercontent.com/u/181807325?v=4',
  },
  {
    name: 'Meyrele Torres Nascimento',
    src: 'https://souciencia.unifesp.br/images/mnwallimages/200x250/images/Bolsistas_p%C3%B3s_doc/Foto_Perfil_Meyrele_PB_-_Meyrele_Nascimento.jpg',
  },
  {
    name: 'Ricardo Ireno dos Santos',
    src: 'https://avatars.githubusercontent.com/u/13210487?v=4',
  },
]

const H2 = 'font-display text-lg font-bold text-fg'

export const metadata: Metadata = {
  title: 'Equipe — SoU_Estudante',
  description:
    'Quem faz o SoU_Estudante: coordenação e equipe técnica do SoU_Ciência (Unifesp).',
}

export default function EquipePage() {
  return (
    <div className="mx-auto w-full max-w-home px-3 py-8 bg-surface-lv1 rounded-b-callout">
      <article className="mx-auto max-w-3xl">
        <header>
          <h1 className="font-sans text-display font-bold leading-[1.08] tracking-[-0.02em] text-fg">
            A equipe
          </h1>
          <p className="mt-2 font-sans text-base text-fg-muted">
            As pessoas que constroem o SoU_Estudante no SoU_Ciência (Unifesp).
          </p>
        </header>
        <hr className="border-2 border-accent/50 my-2" />

        <div className="mt-8 flex flex-col gap-10">
          <section>
            <h2 className={H2}>Coordenadoria</h2>
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {COORDENADORIA.map((membro) => (
                <EquipeProfile
                  key={membro.name}
                  name={membro.name}
                  src={membro.src}
                />
              ))}
            </div>
          </section>

          <section>
            <h2 className={H2}>Equipe de Pesquisa e Desenvolvimento</h2>
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {EQUIPE_TECNICA.map((membro) => (
                <EquipeProfile
                  key={membro.name}
                  name={membro.name}
                  src={membro.src}
                />
              ))}
            </div>
          </section>
        </div>
      </article>
    </div>
  )
}
