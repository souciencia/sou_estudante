package busca

import (
	"context"
	"encoding/json"
	"fmt"

	es "github.com/elastic/go-elasticsearch/v8"

	"api_estudante/internal/elasticsearch"
)

// Campos do índice de cursos usados pelas sugestões facetadas. Os nomes e o
// município são text/brazilian_search (match por prefixo sem caixa/acento) e os
// códigos são keyword.
const (
	noCursoField     = "curso.no_curso"
	noCursoKeyword   = "curso.no_curso.keyword"
	noCursoExato     = "curso.no_curso.exato"
	noIESField       = "instituicao.no_ies"
	noIESKeyword     = "instituicao.no_ies.keyword"
	noIESExato       = "instituicao.no_ies.exato"
	sgIESField       = "instituicao.sg_ies"
	coIESField       = "instituicao.co_ies"
	coCursoField     = "curso.co_curso"
	noMunicipioField = "localizacao.no_municipio"
	noMunicipioAuto  = "localizacao.no_municipio.autocomplete"
	coMunicipioField = "localizacao.co_municipio"
)

// Repository define o contrato de acesso às sugestões facetadas.
type Repository interface {
	Buscar(ctx context.Context, tipo Tipo, termo string, filtros Filtros, limit int) ([]Sugestao, error)
}

// ElasticsearchRepository implementa Repository agregando sobre o índice de
// cursos, que já desnormaliza curso, instituição e município num único
// documento. Isso permite o cross-filter (ex.: cursos de uma IES em certo
// município) sem índices derivados.
type ElasticsearchRepository struct {
	client *es.Client
	index  string
}

// NewElasticsearchRepository cria nova instância sobre o índice informado.
func NewElasticsearchRepository(client *es.Client, index string) Repository {
	return &ElasticsearchRepository{client: client, index: index}
}

// Buscar monta a query de agregação por tipo e devolve as sugestões.
func (r *ElasticsearchRepository) Buscar(ctx context.Context, tipo Tipo, termo string, filtros Filtros, limit int) ([]Sugestao, error) {
	query := buildQuery(tipo, termo, filtros, limit)

	resp, err := elasticsearch.ExecuteSearch[map[string]any](ctx, r.client, r.index, query)
	if err != nil {
		return nil, fmt.Errorf("erro ao consultar sugestões no elasticsearch: %w", err)
	}

	raw, ok := resp.Aggregations["termos"]
	if !ok {
		return []Sugestao{}, nil
	}
	return parseSugestoes(raw, tipo), nil
}

// buildQuery monta a query de agregação: uma cláusula de match por prefixo no
// subcampo em foco, filtros de contexto dos demais subcampos e uma agregação
// de termos (com subagregações de contagem e, para município, do nome/código).
func buildQuery(tipo Tipo, termo string, filtros Filtros, limit int) map[string]any {
	boolQuery := map[string]any{
		"must": []map[string]any{matchClause(tipo, termo)},
	}
	if filters := crossFilterClauses(tipo, filtros); len(filters) > 0 {
		boolQuery["filter"] = filters
	}

	return map[string]any{
		"size": 0,
		"query": map[string]any{
			"bool": boolQuery,
		},
		"aggs": map[string]any{
			"termos": aggsFor(tipo, limit),
		},
	}
}

// matchClause monta o match por prefixo conforme o tipo do subcampo.
func matchClause(tipo Tipo, termo string) map[string]any {
	switch tipo {
	case TipoCurso:
		return matchPhrasePrefix(noCursoField, termo)
	case TipoIES:
		return map[string]any{
			"bool": map[string]any{
				"should": []map[string]any{
					matchPhrasePrefix(noIESField, termo),
					prefixCaseInsensitive(sgIESField, termo),
				},
				"minimum_should_match": 1,
			},
		}
	case TipoMunicipio:
		return matchPhrasePrefix(noMunicipioAuto, termo)
	}
	return nil
}

// crossFilterClauses monta os filtros dos demais subcampos já preenchidos,
// excluindo o subcampo em foco.
func crossFilterClauses(tipo Tipo, filtros Filtros) []map[string]any {
	var clauses []map[string]any
	if tipo != TipoCurso && filtros.Curso != "" {
		clauses = append(clauses, elasticsearch.TermsFilter(noCursoExato, []string{filtros.Curso}))
	}
	if tipo != TipoIES && filtros.IES != "" {
		clauses = append(clauses, elasticsearch.TermsFilter(noIESExato, []string{filtros.IES}))
	}
	if tipo != TipoMunicipio && filtros.Municipio != "" {
		clauses = append(clauses, elasticsearch.TermsFilter(coMunicipioField, []string{filtros.Municipio}))
	}
	return clauses
}

// aggsFor monta a agregação de termos e as subagregações conforme o tipo.
func aggsFor(tipo Tipo, limit int) map[string]any {
	switch tipo {
	case TipoCurso:
		return termsWithCardinality(noCursoKeyword, coIESField, limit)
	case TipoIES:
		return map[string]any{
			"terms": map[string]any{"field": noIESKeyword, "size": limit},
			"aggs": map[string]any{
				"sigla": map[string]any{"terms": map[string]any{"field": sgIESField, "size": 1}},
				"count": cardinality(coCursoField),
			},
		}
	case TipoMunicipio:
		return map[string]any{
			"terms": map[string]any{
				"field": coMunicipioField,
				"size":  limit,
			},
			"aggs": map[string]any{
				"nome":  map[string]any{"terms": map[string]any{"field": noMunicipioField, "size": 1}},
				"count": cardinality(coCursoField),
			},
		}
	}
	return nil
}

func termsWithCardinality(field, cardinalityField string, limit int) map[string]any {
	return map[string]any{
		"terms": map[string]any{"field": field, "size": limit},
		"aggs":  map[string]any{"count": cardinality(cardinalityField)},
	}
}

func cardinality(field string) map[string]any {
	return map[string]any{"cardinality": map[string]any{"field": field}}
}

func matchPhrasePrefix(field, termo string) map[string]any {
	return map[string]any{
		"match_phrase_prefix": map[string]any{
			field: map[string]any{"query": termo},
		},
	}
}

func prefixCaseInsensitive(field, termo string) map[string]any {
	return map[string]any{
		"prefix": map[string]any{
			field: map[string]any{
				"value":            termo,
				"case_insensitive": true,
			},
		},
	}
}

// parseSugestoes converte o JSON cru da agregação "termos" em sugestões.
func parseSugestoes(raw json.RawMessage, tipo Tipo) []Sugestao {
	var aggs struct {
		Buckets []struct {
			Key   string `json:"key"`
			Count struct {
				Value float64 `json:"value"`
			} `json:"count"`
			Nome struct {
				Buckets []struct {
					Key string `json:"key"`
				} `json:"buckets"`
			} `json:"nome"`
			Sigla struct {
				Buckets []struct {
					Key string `json:"key"`
				} `json:"buckets"`
			} `json:"sigla"`
		} `json:"buckets"`
	}
	if err := json.Unmarshal(raw, &aggs); err != nil {
		return []Sugestao{}
	}

	sugestoes := make([]Sugestao, 0, len(aggs.Buckets))
	for _, bucket := range aggs.Buckets {
		sugestao := Sugestao{Nome: bucket.Key, Count: int(bucket.Count.Value)}
		if tipo == TipoIES && len(bucket.Sigla.Buckets) > 0 {
			sugestao.Sigla = bucket.Sigla.Buckets[0].Key
		}
		if tipo == TipoMunicipio {
			sugestao.Codigo = bucket.Key
			if len(bucket.Nome.Buckets) > 0 {
				sugestao.Nome = bucket.Nome.Buckets[0].Key
			}
		}
		if sugestao.Nome == "" {
			continue
		}
		sugestoes = append(sugestoes, sugestao)
	}
	return sugestoes
}
