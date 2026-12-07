package busca

// Tipo identifica qual subcampo da barra de busca está sendo autocompletado.
type Tipo string

const (
	// TipoCurso sugere nomes de curso.
	TipoCurso Tipo = "curso"
	// TipoIES sugere nomes de instituição.
	TipoIES Tipo = "ies"
	// TipoMunicipio sugere municípios.
	TipoMunicipio Tipo = "municipio"
)

// Filtros reúne as escolhas já feitas nos demais subcampos da barra, usadas
// para restringir as sugestões (cross-filter). Vazias quando não preenchidas.
type Filtros struct {
	Curso     string // nome exato do curso
	IES       string // nome exato da instituição
	Municipio string // código IBGE do município
}

// Sugestao é uma sugestão de autocomplete facetado, com o nome exibido, o
// código IBGE (apenas município) e a contagem de documentos de origem que a
// possuem (ex.: número de IES que oferecem o curso).
type Sugestao struct {
	Nome   string `json:"nome"`
	Sigla  string `json:"sigla,omitempty"`
	Codigo string `json:"codigo,omitempty"`
	Count  int    `json:"count"`
}

// SugestoesResponse é a resposta do endpoint de sugestões facetadas.
type SugestoesResponse struct {
	Results []Sugestao `json:"results"`
}
