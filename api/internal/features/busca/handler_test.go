package busca

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"

	"api_estudante/internal/apperr"
)

// MockService implementa Service para teste do handler.
type MockService struct {
	CapturedTipo    Tipo
	CapturedTermo   string
	CapturedFiltros Filtros
	CapturedLimit   int
	ReturnSugestoes []Sugestao
	ReturnErr       error
}

func (m *MockService) Sugerir(_ context.Context, tipo Tipo, termo string, filtros Filtros, limit int) ([]Sugestao, error) {
	m.CapturedTipo = tipo
	m.CapturedTermo = termo
	m.CapturedFiltros = filtros
	m.CapturedLimit = limit
	return m.ReturnSugestoes, m.ReturnErr
}

func TestHandlerExtraiParametrosEFiltrosCruzados(t *testing.T) {
	mockService := &MockService{ReturnSugestoes: []Sugestao{{Nome: "MEDICINA", Count: 3}}}
	handler := &Handler{Service: mockService}

	req := httptest.NewRequest(http.MethodGet, "/busca/sugestoes?tipo=curso&q=medicina&ies=Unifesp&municipio=3548500&limit=5", nil)
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("esperado 200, recebido %d", rec.Code)
	}
	if mockService.CapturedTipo != TipoCurso {
		t.Errorf("tipo = %q, esperado curso", mockService.CapturedTipo)
	}
	if mockService.CapturedTermo != "medicina" {
		t.Errorf("termo = %q, esperado medicina", mockService.CapturedTermo)
	}
	if mockService.CapturedFiltros != (Filtros{IES: "Unifesp", Municipio: "3548500"}) {
		t.Errorf("filtros = %+v, esperado Unifesp/3548500", mockService.CapturedFiltros)
	}
	if mockService.CapturedLimit != 5 {
		t.Errorf("limit = %d, esperado 5", mockService.CapturedLimit)
	}

	decoded := SugestoesResponse{}
	if err := json.NewDecoder(rec.Body).Decode(&decoded); err != nil {
		t.Fatalf("resposta não é JSON válido: %v", err)
	}
	if len(decoded.Results) != 1 || decoded.Results[0].Nome != "MEDICINA" {
		t.Errorf("results = %v, esperado [MEDICINA]", decoded.Results)
	}
}

func TestHandlerRequerParametroQ(t *testing.T) {
	handler := &Handler{Service: &MockService{}}

	req := httptest.NewRequest(http.MethodGet, "/busca/sugestoes?tipo=curso", nil)
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("esperado 400 sem q, recebido %d", rec.Code)
	}
}

func TestHandlerRetorna400ParaTipoInvalido(t *testing.T) {
	handler := &Handler{Service: &MockService{ReturnErr: fmt.Errorf("%w: tipo desconhecido", apperr.ErrInvalidInput)}}

	req := httptest.NewRequest(http.MethodGet, "/busca/sugestoes?tipo=uf&q=sao", nil)
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("esperado 400 para tipo inválido, recebido %d", rec.Code)
	}
}

func TestHandlerRetorna500QuandoServiceFalha(t *testing.T) {
	handler := &Handler{Service: &MockService{ReturnErr: context.DeadlineExceeded}}

	req := httptest.NewRequest(http.MethodGet, "/busca/sugestoes?tipo=curso&q=medicina", nil)
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, req)

	if rec.Code != http.StatusInternalServerError {
		t.Fatalf("esperado 500, recebido %d", rec.Code)
	}
}
