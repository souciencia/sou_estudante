package cursos

import (
	"api_estudante/internal/elasticsearch"
	"api_estudante/internal/httpx"
)

// SearchFilterParams contém parâmetros opcionais de filtragem e ordenação
type SearchFilterParams struct {
	UF         []string
	IES        []string
	Municipio  []string
	Turno      []string
	Grau       []string
	Categoria  []string
	Modalidade []string
	Enade      []string
	Ingresso   []string
	Sort       string
	Exact      bool
}

// hasFilters informa se há ao menos um filtro de busca ativo (sem contar
// ordenação e exatidão). Permite a busca sem `q` quando há filtros (ex.: listar
// os cursos de uma instituição), mas não listar tudo sem critério algum.
func (f SearchFilterParams) hasFilters() bool {
	return len(f.UF) > 0 || len(f.IES) > 0 || len(f.Municipio) > 0 ||
		len(f.Turno) > 0 || len(f.Grau) > 0 || len(f.Categoria) > 0 ||
		len(f.Modalidade) > 0 || len(f.Enade) > 0 || len(f.Ingresso) > 0
}

// AggregationBucket representa um item de contagem de uma agregação.
// Aliás do tipo compartilhado, mantido para preservar a API do pacote.
type AggregationBucket = elasticsearch.AggregationBucket

// SearchAggregations mapeia as agregações por grupo de filtro
type SearchAggregations struct {
	UFs         []AggregationBucket `json:"ufs,omitempty"`
	Municipios  []AggregationBucket `json:"municipios,omitempty"`
	Turnos      []AggregationBucket `json:"turnos,omitempty"`
	Graus       []AggregationBucket `json:"graus,omitempty"`
	Categorias  []AggregationBucket `json:"categorias,omitempty"`
	Modalidades []AggregationBucket `json:"modalidades,omitempty"`
	Enades      []AggregationBucket `json:"enades,omitempty"`
	Ingresso    []AggregationBucket `json:"ingresso,omitempty"`
}

// CursoListResponse é a resposta paginada de busca de cursos
type CursoListResponse struct {
	Total        int                 `json:"total"`
	Page         int                 `json:"page"`
	Limit        int                 `json:"limit"`
	Results      []Curso             `json:"results"`
	Links        PaginationLinks     `json:"links"`
	Aggregations *SearchAggregations `json:"aggregations,omitempty"`
}

// PaginationLinks contém URLs HATEOAS para navegação de páginas.
// Aliás do tipo compartilhado, mantido para preservar a API do pacote.
type PaginationLinks = httpx.PaginationLinks

// Curso representa um curso completo no índice de cursos
type Curso struct {
	Sequencial    *int64        `json:"sequencial,omitempty"`
	NuAnoCenso    *int          `json:"nu_ano_censo,omitempty"`
	Edicao        string        `json:"edicao,omitempty"`
	DtCarga       string        `json:"dt_carga,omitempty"`
	Instituicao   Instituicao   `json:"instituicao"`
	Curso         DadosCurso    `json:"curso"`
	Localizacao   Localizacao   `json:"localizacao"`
	CensoMetricas CensoMetricas `json:"censo_metricas"`
	Enade         Enade         `json:"enade"`
	Tda           Tda           `json:"tda"`
	Sisu          Sisu          `json:"sisu"`
}

// Instituicao representa a IES à qual o curso pertence
type Instituicao struct {
	CoIES                   string `json:"co_ies,omitempty"`
	NoIES                   string `json:"no_ies,omitempty"`
	SgIES                   string `json:"sg_ies,omitempty"`
	CategoriaAdministrativa string `json:"categoria_administrativa,omitempty"`
	OrganizacaoAcademica    string `json:"organizacao_academica,omitempty"`
}

// DadosCurso representa os dados do curso
type DadosCurso struct {
	CoCurso            string `json:"co_curso,omitempty"`
	NoCurso            string `json:"no_curso,omitempty"`
	TpDimensao         *int   `json:"tp_dimensao,omitempty"`
	TpGrauAcademico    string `json:"tp_grau_academico,omitempty"`
	NoGrauAcademico    string `json:"no_grau_academico,omitempty"`
	InGratuito         bool   `json:"in_gratuito"`
	TpModalidadeEnsino string `json:"tp_modalidade_ensino,omitempty"`
	NoModalidadeEnsino string `json:"no_modalidade_ensino,omitempty"`
	TpNivelAcademico   string `json:"tp_nivel_academico,omitempty"`
	NoNivelAcademico   string `json:"no_nivel_academico,omitempty"`
	Cine               Cine   `json:"cine"`
}

// Cine representa a classificação CINE do curso
type Cine struct {
	CoCineRotulo         string `json:"co_cine_rotulo,omitempty"`
	NoCineRotulo         string `json:"no_cine_rotulo,omitempty"`
	CoCineAreaGeral      string `json:"co_cine_area_geral,omitempty"`
	NoCineAreaGeral      string `json:"no_cine_area_geral,omitempty"`
	CoCineAreaEspecifica string `json:"co_cine_area_especifica,omitempty"`
	NoCineAreaEspecifica string `json:"no_cine_area_especifica,omitempty"`
	CoCineAreaDetalhada  string `json:"co_cine_area_detalhada,omitempty"`
	NoCineAreaDetalhada  string `json:"no_cine_area_detalhada,omitempty"`
}

// Localizacao representa a localização do curso
type Localizacao struct {
	CoRegiao    string `json:"co_regiao,omitempty"`
	NoRegiao    string `json:"no_regiao,omitempty"`
	CoUF        string `json:"co_uf,omitempty"`
	NoUF        string `json:"no_uf,omitempty"`
	SgUF        string `json:"sg_uf,omitempty"`
	CoMunicipio string `json:"co_municipio,omitempty"`
	NoMunicipio string `json:"no_municipio,omitempty"`
	InCapital   bool   `json:"in_capital"`
}

// CensoMetricas representa métricas do Censo da Educação Superior
type CensoMetricas struct {
	QtVgTotal                *int `json:"qt_vg_total,omitempty"`
	QtVgTotalDiurno          *int `json:"qt_vg_total_diurno,omitempty"`
	QtVgTotalNoturno         *int `json:"qt_vg_total_noturno,omitempty"`
	QtVgTotalEAD             *int `json:"qt_vg_total_ead,omitempty"`
	QtIng                    *int `json:"qt_ing,omitempty"`
	QtIngProuniI             *int `json:"qt_ing_prounii,omitempty"`
	QtIngProuniP             *int `json:"qt_ing_prounip,omitempty"`
	QtIngFies                *int `json:"qt_ing_fies,omitempty"`
	QtIngRPFies              *int `json:"qt_ing_rpfies,omitempty"`
	QtIngNRPFies             *int `json:"qt_ing_nrpfies,omitempty"`
	QtIngReservaVaga         *int `json:"qt_ing_reserva_vaga,omitempty"`
	QtMat                    *int `json:"qt_mat,omitempty"`
	QtApoioSocial            *int `json:"qt_apoio_social,omitempty"`
	QtMatApoioSocial         *int `json:"qt_mat_apoio_social,omitempty"`
	QtAtivExtracurricular    *int `json:"qt_ativ_extracurricular,omitempty"`
	QtMatAtivExtracurricular *int `json:"qt_mat_ativ_extracurricular,omitempty"`
}

// Enade representa os resultados do curso no ENADE
type Enade struct {
	AnoEnade              *int     `json:"ano_enade,omitempty"`
	ConceitoContinuoEnade *float64 `json:"conceito_continuo_enade,omitempty"`
	ConceitoFaixaEnade    string   `json:"conceito_faixa_enade,omitempty"`
}

// Tda representa as taxas de transição do curso
type Tda struct {
	NuAnoIngressoTda   *int     `json:"nu_ano_ingresso_tda,omitempty"`
	NuAnoReferenciaTda *int     `json:"nu_ano_referencia_tda,omitempty"`
	TAP                *float64 `json:"tap,omitempty"`
	TCA                *float64 `json:"tca,omitempty"`
	TDA                *float64 `json:"tda,omitempty"`
}

// Sisu representa as informações e ofertas do curso no SISU
type Sisu struct {
	TemSisu bool     `json:"tem_sisu"`
	Ofertas []Oferta `json:"ofertas"`
}

// Oferta representa uma oferta do SISU para o curso
type Oferta struct {
	Municipio       string   `json:"municipio,omitempty"`
	NomeMunicipio   string   `json:"nome_municipio,omitempty"`
	Turno           string   `json:"turno,omitempty"`
	Modalidade      string   `json:"modalidade,omitempty"`
	OrdemModalidade *int     `json:"ordem_modalidade,omitempty"`
	Grupo           string   `json:"grupo,omitempty"`
	Descricao       string   `json:"descricao,omitempty"`
	Vagas           *int     `json:"vagas,omitempty"`
	NotaCorte       *float64 `json:"nota_corte,omitempty"`
	Inscricoes      *int     `json:"inscricoes,omitempty"`
}
