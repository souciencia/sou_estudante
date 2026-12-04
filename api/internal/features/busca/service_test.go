package busca

import (
	"context"
	"errors"
	"testing"

	"api_estudante/internal/apperr"
)

// MockRepository implementa Repository para testes do service.
type MockRepository struct {
	CapturedTipo    Tipo
	CapturedTermo   string
	CapturedFiltros Filtros
	CapturedLimit   int
	Called          bool
	ReturnSugestoes []Sugestao
	ReturnErr       error
}

func (m *MockRepository) Buscar(_ context.Context, tipo Tipo, termo string, filtros Filtros, limit int) ([]Sugestao, error) {
	m.Called = true
	m.CapturedTipo = tipo
	m.CapturedTermo = termo
	m.CapturedFiltros = filtros
	m.CapturedLimit = limit
	return m.ReturnSugestoes, m.ReturnErr
}

func TestSugerirRepassaTipoTermoEFiltros(t *testing.T) {
	mockRepo := &MockRepository{ReturnSugestoes: []Sugestao{{Nome: "MEDICINA", Count: 12}}}
	service := NewService(mockRepo)

	filtros := Filtros{IES: "Unifesp", Municipio: "3548500"}
	result, err := service.Sugerir(context.Background(), TipoCurso, "  medicina  ", filtros, 0)
	if err != nil {
		t.Fatalf("erro inesperado: %v", err)
	}

	if !mockRepo.Called {
		t.Fatal("esperado repositório chamado")
	}
	if mockRepo.CapturedTipo != TipoCurso {
		t.Errorf("tipo = %q, esperado curso", mockRepo.CapturedTipo)
	}
	if mockRepo.CapturedTermo != "medicina" {
		t.Errorf("termo = %q, esperado medicina (sem espaços)", mockRepo.CapturedTermo)
	}
	if mockRepo.CapturedFiltros != filtros {
		t.Errorf("filtros = %+v, esperado %+v", mockRepo.CapturedFiltros, filtros)
	}
	if mockRepo.CapturedLimit != defaultSugestoesLimit {
		t.Errorf("limit = %d, esperado padrão %d", mockRepo.CapturedLimit, defaultSugestoesLimit)
	}
	if len(result) != 1 || result[0].Nome != "MEDICINA" {
		t.Errorf("resultado = %v, esperado [MEDICINA]", result)
	}
}

func TestSugerirRejeitaTipoDesconhecido(t *testing.T) {
	service := NewService(&MockRepository{})

	_, err := service.Sugerir(context.Background(), Tipo("uf"), "sao", Filtros{}, 10)
	if !errors.Is(err, apperr.ErrInvalidInput) {
		t.Fatalf("esperado ErrInvalidInput, recebido %v", err)
	}
}

func TestSugerirAceitaTiposConhecidos(t *testing.T) {
	for _, tipo := range []Tipo{TipoCurso, TipoIES, TipoMunicipio} {
		service := NewService(&MockRepository{ReturnSugestoes: []Sugestao{}})
		if _, err := service.Sugerir(context.Background(), tipo, "abc", Filtros{}, 10); err != nil {
			t.Fatalf("tipo %q deveria ser aceito: %v", tipo, err)
		}
	}
}

func TestSugerirRetornaVazioParaTermoCurto(t *testing.T) {
	mockRepo := &MockRepository{}
	service := NewService(mockRepo)

	result, err := service.Sugerir(context.Background(), TipoCurso, "a", Filtros{}, 8)
	if err != nil {
		t.Fatalf("erro inesperado: %v", err)
	}
	if mockRepo.Called {
		t.Error("repositório não deveria ser chamado para termo curto")
	}
	if len(result) != 0 {
		t.Errorf("esperado lista vazia, recebido %v", result)
	}
}

func TestSugerirAplicaLimites(t *testing.T) {
	casos := []struct {
		limit int
		want  int
	}{
		{0, defaultSugestoesLimit},
		{-5, defaultSugestoesLimit},
		{5, 5},
	}
	for _, caso := range casos {
		mockRepo := &MockRepository{ReturnSugestoes: []Sugestao{}}
		service := NewService(mockRepo)

		if _, err := service.Sugerir(context.Background(), TipoIES, "usp", Filtros{}, caso.limit); err != nil {
			t.Fatalf("erro inesperado: %v", err)
		}
		if mockRepo.CapturedLimit != caso.want {
			t.Errorf("limit %d: repositório recebeu %d, esperado %d", caso.limit, mockRepo.CapturedLimit, caso.want)
		}
	}
}

func TestSugerirConverteNilEmSliceVazio(t *testing.T) {
	service := NewService(&MockRepository{ReturnSugestoes: nil})

	result, err := service.Sugerir(context.Background(), TipoCurso, "medicina", Filtros{}, 8)
	if err != nil {
		t.Fatalf("erro inesperado: %v", err)
	}
	if result == nil {
		t.Fatal("resultado deveria ser slice vazio, não nil (evita 'null' no JSON)")
	}
}

func TestSugerirPropagaErroDoRepository(t *testing.T) {
	origem := errors.New("indisponível")
	service := NewService(&MockRepository{ReturnErr: origem})

	_, err := service.Sugerir(context.Background(), TipoCurso, "medicina", Filtros{}, 8)
	if err == nil || !errors.Is(err, origem) {
		t.Fatalf("esperado erro embrulhado, obtido %v", err)
	}
}
