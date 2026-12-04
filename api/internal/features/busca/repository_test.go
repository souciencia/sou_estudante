package busca

import (
	"context"
	"encoding/json"
	"net/http"
	"reflect"
	"testing"

	"api_estudante/internal/testutil"
)

func TestBuildQueryCursoUsaMatchPhrasePrefixNoNome(t *testing.T) {
	body := buildQuery(TipoCurso, "terapia", Filtros{}, 10)

	query := body["query"].(map[string]any)
	boolQuery := query["bool"].(map[string]any)
	must := boolQuery["must"].([]map[string]any)
	match, ok := must[0]["match_phrase_prefix"].(map[string]any)
	if !ok {
		t.Fatalf("esperado match_phrase_prefix, obtido %v", must[0])
	}
	if got := match[noCursoField].(map[string]any)["query"]; got != "terapia" {
		t.Errorf("match curso = %v, esperado terapia", got)
	}
}

func TestBuildQueryIESConsultaNomeESigla(t *testing.T) {
	body := buildQuery(TipoIES, "unif", Filtros{}, 10)

	must := body["query"].(map[string]any)["bool"].(map[string]any)["must"].([]map[string]any)
	inner := must[0]["bool"].(map[string]any)
	should := inner["should"].([]map[string]any)

	if _, ok := should[0]["match_phrase_prefix"].(map[string]any)[noIESField]; !ok {
		t.Errorf("esperado match_phrase_prefix em no_ies, obtido %v", should[0])
	}
	prefix, ok := should[1]["prefix"].(map[string]any)[sgIESField].(map[string]any)
	if !ok {
		t.Fatalf("esperado prefix em sg_ies, obtido %v", should[1])
	}
	if prefix["case_insensitive"] != true {
		t.Errorf("prefix de sigla deveria ser case-insensitive, obtido %v", prefix)
	}
}

func TestBuildQueryMunicipioUsaSubcampoAutocomplete(t *testing.T) {
	body := buildQuery(TipoMunicipio, "sao", Filtros{}, 10)

	must := body["query"].(map[string]any)["bool"].(map[string]any)["must"].([]map[string]any)
	match := must[0]["match_phrase_prefix"].(map[string]any)
	if got := match[noMunicipioAuto].(map[string]any)["query"]; got != "sao" {
		t.Errorf("match município = %v, esperado sao", got)
	}
}

func TestCrossFilterClausesIgnoraSubcampoEmFoco(t *testing.T) {
	filtros := Filtros{Curso: "Medicina", IES: "Unifesp", Municipio: "3548500"}

	curso := crossFilterClauses(TipoCurso, filtros)
	if len(curso) != 2 {
		t.Fatalf("curso: esperado 2 cláusulas (ies + municipio), obtido %d", len(curso))
	}

	ies := crossFilterClauses(TipoIES, filtros)
	if len(ies) != 2 {
		t.Fatalf("ies: esperado 2 cláusulas (curso + municipio), obtido %d", len(ies))
	}

	municipio := crossFilterClauses(TipoMunicipio, filtros)
	if len(municipio) != 2 {
		t.Fatalf("municipio: esperado 2 cláusulas (curso + ies), obtido %d", len(municipio))
	}
}

func TestCrossFilterClausesMontaCamposExatos(t *testing.T) {
	filtros := Filtros{Curso: "Medicina", IES: "Unifesp", Municipio: "3548500"}
	clauses := crossFilterClauses(TipoMunicipio, filtros)

	byField := map[string]bool{}
	for _, clause := range clauses {
		for field := range clause["terms"].(map[string]any) {
			byField[field] = true
		}
	}
	if !byField[noCursoExato] || !byField[noIESExato] {
		t.Errorf("esperado filtros em %q e %q, obtido %v", noCursoExato, noIESExato, byField)
	}
}

func TestParseSugestoesCursoExtraiNomeECount(t *testing.T) {
	raw := json.RawMessage(`{
		"buckets": [
			{"key": "MEDICINA", "doc_count": 40, "count": {"value": 12}},
			{"key": "MEDICINA VETERINÁRIA", "doc_count": 30, "count": {"value": 5}}
		]
	}`)

	got := parseSugestoes(raw, TipoCurso)
	want := []Sugestao{{Nome: "MEDICINA", Count: 12}, {Nome: "MEDICINA VETERINÁRIA", Count: 5}}
	if !reflect.DeepEqual(got, want) {
		t.Errorf("sugestões = %v, esperado %v", got, want)
	}
}

func TestParseSugestoesIESExtraiSigla(t *testing.T) {
	raw := json.RawMessage(`{
		"buckets": [
			{
				"key": "Universidade Federal de São Paulo",
				"doc_count": 40,
				"count": {"value": 30},
				"sigla": {"buckets": [{"key": "UNIFESP"}]}
			}
		]
	}`)

	got := parseSugestoes(raw, TipoIES)
	want := []Sugestao{{Nome: "Universidade Federal de São Paulo", Sigla: "UNIFESP", Count: 30}}
	if !reflect.DeepEqual(got, want) {
		t.Errorf("sugestões = %v, esperado %v", got, want)
	}
}

func TestParseSugestoesMunicipioExtraiCodigoENome(t *testing.T) {
	raw := json.RawMessage(`{
		"buckets": [
			{
				"key": "3548500",
				"doc_count": 40,
				"count": {"value": 30},
				"nome": {"buckets": [{"key": "Santos"}]}
			}
		]
	}`)

	got := parseSugestoes(raw, TipoMunicipio)
	want := []Sugestao{{Nome: "Santos", Codigo: "3548500", Count: 30}}
	if !reflect.DeepEqual(got, want) {
		t.Errorf("sugestões = %v, esperado %v", got, want)
	}
}

func TestBuscarConsultaAgregacaoERetornaSugestoes(t *testing.T) {
	var capturedBody string
	client := testutil.NewESClient(t, func(w http.ResponseWriter, r *http.Request) {
		buf := make([]byte, r.ContentLength)
		_, _ = r.Body.Read(buf)
		capturedBody = string(buf)

		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{
			"hits": {"total": {"value": 0}, "hits": []},
			"aggregations": {
				"termos": {
					"buckets": [
						{"key": "MEDICINA", "doc_count": 10, "count": {"value": 3}}
					]
				}
			}
		}`))
	})

	repo := NewElasticsearchRepository(client, "cursos")
	got, err := repo.Buscar(context.Background(), TipoCurso, "med", Filtros{IES: "Unifesp"}, 10)
	if err != nil {
		t.Fatalf("erro inesperado: %v", err)
	}
	want := []Sugestao{{Nome: "MEDICINA", Count: 3}}
	if !reflect.DeepEqual(got, want) {
		t.Errorf("sugestões = %v, esperado %v", got, want)
	}

	body := testutil.DecodeJSONObject(t, capturedBody)
	if size := body["size"]; size != float64(0) {
		t.Errorf("size = %v, esperado 0 (apenas agregações)", size)
	}
	if _, ok := body["aggs"].(map[string]any)["termos"]; !ok {
		t.Errorf("esperado agregação termos, obtido %v", body["aggs"])
	}
}

func TestBuscarRetornaErroEmFalha(t *testing.T) {
	client := testutil.NewESClient(t, func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusInternalServerError)
		_, _ = w.Write([]byte(`{"error": "boom"}`))
	})

	repo := NewElasticsearchRepository(client, "cursos")
	if _, err := repo.Buscar(context.Background(), TipoCurso, "med", Filtros{}, 10); err == nil {
		t.Fatal("esperado erro para status 500")
	}
}
