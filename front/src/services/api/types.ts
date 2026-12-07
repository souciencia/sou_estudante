import { API_CONFIG } from './config'

/**
 * Response genérico da API do backend Go
 */
export type ApiResponse<T> = {
  results?: T[]
  // Pode ter outros campos no futuro: pagination, total, etc.
}

// Sugestão de autocomplete: nome, sigla opcional do domínio (ex.: "USP" para
// IES) e a contagem de resultados com aquele nome (ex.: número de cursos). IES
// não armazena contagem, então `count` vem 0.
export interface Sugestao {
  nome: string
  sigla?: string
  count: number
}

// Resposta dos endpoints de sugestões (autocomplete de cursos e IES)
export interface SugestoesResponse {
  results: Sugestao[]
}

// Subcampo da barra de busca facetada (autocomplete `/busca/sugestoes`).
export type TipoBusca = 'curso' | 'ies' | 'municipio'

// Filtros cruzados enviados ao autocomplete facetado.
export interface BuscaFiltros {
  curso?: string
  ies?: string
  municipio?: string
}

// Sugestão do autocomplete facetado (nome + código IBGE opcional + contagem).
export interface BuscaSugestao {
  nome: string
  sigla?: string
  codigo?: string
  count: number
}

export interface BuscaSugestoesResponse {
  results: BuscaSugestao[]
}

/**
 * Município (código IBGE + nome), item do filtro de município por estado.
 */
export interface Municipio {
  codigo: string
  nome: string
}

/**
 * Municípios agrupados por sigla de UF, retornados por `GET /municipios`.
 */
export type MunicipiosMap = Record<string, Municipio[]>

export type Result<T> =
  | { success: true; data: T }
  | { success: false; error: ApiError }

export type ApiErrorType =
  | 'network' // Sem internet, timeout, DNS failure
  | 'server' // 5xx errors (Internal Server Error, etc.)
  | 'client' // 4xx errors (404, 400, 401, etc.)
  | 'parse' // JSON inválido ou malformado
  | 'validation' // Response não tem formato esperado

export type ApiError = {
  type: ApiErrorType
  message: string
  statusCode?: number
  originalError?: unknown
}

export const ERROR_MESSAGES: Record<ApiErrorType, string> = {
  network: 'Sem conexão com a internet 📡',
  server:
    'Serviço temporariamente indisponível. Tente novamente em alguns instantes.',
  client: `Busca inválida. Digite pelo menos ${API_CONFIG.SEARCH_MIN_CHARS} caracteres 🔍`,
  parse: 'Erro ao processar resposta do servidor 🔧',
  validation: 'Nenhum resultado encontrado 🤷',
}

/**
 * Type guard para verificar se um resultado é um erro
 */
export function isApiError(
  result: Result<unknown>,
): result is { success: false; error: ApiError } {
  return !result.success
}

export interface PaginationLinks {
  self: string
  first: string
  prev?: string
  next?: string
  last: string
}

export interface AggregationBucket {
  key: string
  count: number
}

/**
 * Mapa aberto de agregações, usado por componentes genéricos de filtro que não
 * conhecem os nomes dos grupos de cada módulo.
 */
export type AggregationsMap = Record<string, AggregationBucket[] | undefined>

export interface SearchAggregations {
  ufs?: AggregationBucket[]
  municipios?: AggregationBucket[]
  turnos?: AggregationBucket[]
  graus?: AggregationBucket[]
  categorias?: AggregationBucket[]
  modalidades?: AggregationBucket[]
  enades?: AggregationBucket[]
  ingresso?: AggregationBucket[]
  [key: string]: AggregationBucket[] | undefined
}

/**
 * Envelope genérico de uma busca paginada retornada pela API.
 * Reutilizado pelos módulos de cursos e de IES.
 */
export interface SearchListResponse<TItem, TAgg> {
  total: number
  page: number
  limit: number
  results: TItem[]
  links: PaginationLinks
  aggregations?: TAgg
}

export type CursoListResponse = SearchListResponse<Curso, SearchAggregations>

// Tipos da estrutura do índice de cursos

export interface Curso {
  sequencial?: number
  nu_ano_censo?: number
  edicao?: string
  dt_carga?: string
  instituicao: Instituicao
  curso: DadosCurso
  localizacao: Localizacao
  censo_metricas: CensoMetricas
  enade: Enade
  tda: Tda
  sisu: Sisu
}

export interface Instituicao {
  co_ies?: string
  no_ies?: string
  sg_ies?: string
  categoria_administrativa?: string
  organizacao_academica?: string
}

export interface DadosCurso {
  co_curso?: string
  no_curso?: string
  tp_dimensao?: number
  tp_grau_academico?: string
  no_grau_academico?: string
  in_gratuito: boolean
  tp_modalidade_ensino?: string
  no_modalidade_ensino?: string
  tp_nivel_academico?: string
  no_nivel_academico?: string
  cine: Cine
}

export interface Cine {
  co_cine_rotulo?: string
  no_cine_rotulo?: string
  co_cine_area_geral?: string
  no_cine_area_geral?: string
  co_cine_area_especifica?: string
  no_cine_area_especifica?: string
  co_cine_area_detalhada?: string
  no_cine_area_detalhada?: string
}

export interface Localizacao {
  co_regiao?: string
  no_regiao?: string
  co_uf?: string
  no_uf?: string
  sg_uf?: string
  co_municipio?: string
  no_municipio?: string
  in_capital: boolean
}

export interface CensoMetricas {
  qt_vg_total?: number
  qt_vg_total_diurno?: number
  qt_vg_total_noturno?: number
  qt_vg_total_ead?: number
  qt_ing?: number
  qt_ing_prounii?: number
  qt_ing_prounip?: number
  qt_ing_fies?: number
  qt_ing_rpfies?: number
  qt_ing_nrpfies?: number
  qt_ing_reserva_vaga?: number
  qt_mat?: number
  qt_apoio_social?: number
  qt_mat_apoio_social?: number
  qt_ativ_extracurricular?: number
  qt_mat_ativ_extracurricular?: number
}

export interface Enade {
  ano_enade?: number
  conceito_continuo_enade?: number
  conceito_faixa_enade?: string
}

export interface Tda {
  nu_ano_ingresso_tda?: number
  nu_ano_referencia_tda?: number
  tap?: number
  tca?: number
  tda?: number
}

export interface Sisu {
  tem_sisu: boolean
  ofertas: Oferta[]
}

export interface Oferta {
  municipio?: string
  nome_municipio?: string
  turno?: string
  modalidade?: string
  ordem_modalidade?: number
  grupo?: string
  descricao?: string
  vagas?: number
  nota_corte?: number
  inscricoes?: number
}

// ---------------------------------------------------------------------------
// IES (Instituições de Educação Superior)
// ---------------------------------------------------------------------------

export interface IES {
  nu_ano_censo?: number
  dt_carga?: string
  co_ies?: string
  no_ies?: string
  sg_ies?: string
  mantenedora?: IesMantenedora
  categoria_administrativa?: IesCategoriaAdministrativa
  organizacao_academica?: IesOrganizacaoAcademica
  rede?: IesRede
  localizacao?: IesLocalizacao
  docentes?: IesDocentes
  vagas_matriculas?: IesVagasMatriculas
}

export interface IesMantenedora {
  co_mantenedora?: string
  no_mantenedora?: string
}

export interface IesCategoriaAdministrativa {
  tp_categoria_administrativa?: string
  no_categoria_administrativa?: string
}

export interface IesOrganizacaoAcademica {
  tp_organizacao_academica?: string
  no_organizacao_academica?: string
}

export interface IesRede {
  tp_rede?: string
  in_comunitaria: boolean
  in_confessional: boolean
}

export interface IesLocalizacao {
  co_regiao?: string
  no_regiao?: string
  co_uf?: string
  no_uf?: string
  sg_uf?: string
  co_municipio?: string
  no_municipio?: string
  in_capital: boolean
  co_mesorregiao?: string
  no_mesorregiao?: string
  co_microrregiao?: string
  no_microrregiao?: string
  endereco?: IesEndereco
}

export interface IesEndereco {
  ds_endereco?: string
  ds_numero_endereco?: string
  ds_complemento_endereco?: string
  no_bairro?: string
  nu_cep?: string
}

export interface IesDocentes {
  qt_doc_total?: number
  qt_doc_exe?: number
  qt_cursos?: number
  doc_por_curso?: number
  qt_doc_ex_sem_grad?: number
  media_sem_grad_por_curso?: number
  perc_sem_grad?: number
  qt_doc_ex_grad?: number
  media_grad_por_curso?: number
  perc_grad?: number
  qt_doc_ex_esp?: number
  media_esp_por_curso?: number
  perc_esp?: number
  qt_doc_ex_mest?: number
  media_mest_por_curso?: number
  perc_mestres?: number
  qt_doc_ex_dout?: number
  media_dout_por_curso?: number
  perc_doutores?: number
}

export interface IesVagasMatriculas {
  qt_vg?: number
  qt_ing?: number
  qt_mat?: number
  media_ing_por_curso?: number
  media_mat_por_curso?: number
  media_vg_por_curso?: number
}

export interface IesSearchAggregations {
  ufs?: AggregationBucket[]
  municipios?: AggregationBucket[]
  regioes?: AggregationBucket[]
  categorias?: AggregationBucket[]
  organizacoes?: AggregationBucket[]
  [key: string]: AggregationBucket[] | undefined
}

export type IesListResponse = SearchListResponse<IES, IesSearchAggregations>
