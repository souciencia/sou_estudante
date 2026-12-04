import { apiClient } from './client'
import { API_CONFIG } from './config'
import type {
  BuscaFiltros,
  BuscaSugestao,
  BuscaSugestoesResponse,
  TipoBusca,
} from './types'

/**
 * Serviço de sugestões facetadas da barra de busca (`/busca/sugestoes`).
 */
export const buscaService = {
  /**
   * @param tipo - Subcampo em foco (`curso`, `ies` ou `municipio`)
   * @param termo - Trecho digitado
   * @param filtros - Escolhas já feitas nos demais subcampos (cross-filter)
   * @returns Lista de sugestões (nome, código IBGE opcional e contagem)
   */
  async sugerir(
    tipo: TipoBusca,
    termo: string,
    filtros: BuscaFiltros = {},
  ): Promise<BuscaSugestao[]> {
    const normalized = termo.trim()

    if (normalized.length < API_CONFIG.SUGGEST_MIN_CHARS) {
      return []
    }

    const params = new URLSearchParams()
    params.set('tipo', tipo)
    params.set('q', normalized)
    params.set('limit', String(API_CONFIG.SUGGEST_LIMIT))
    if (filtros.curso) params.set('curso', filtros.curso)
    if (filtros.ies) params.set('ies', filtros.ies)
    if (filtros.municipio) params.set('municipio', filtros.municipio)

    const result = await apiClient<BuscaSugestoesResponse>(
      `${API_CONFIG.ENDPOINTS.SUGESTOES_BUSCA}?${params.toString()}`,
    )

    return result.success ? result.data.results : []
  },
}
