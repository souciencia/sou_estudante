package busca

import (
	"context"
	"fmt"
	"strings"
	"unicode/utf8"

	"api_estudante/internal/apperr"
)

const (
	minSugestoesTermoRunes = 2
	defaultSugestoesLimit  = 100
)

// Service define o contrato de negócio das sugestões facetadas da barra de busca.
type Service interface {
	Sugerir(ctx context.Context, tipo Tipo, termo string, filtros Filtros, limit int) ([]Sugestao, error)
}

// ServiceImpl implementa Service com validação e orquestração.
type ServiceImpl struct {
	Repository Repository
}

// NewService cria uma nova instância do service.
func NewService(repo Repository) Service {
	return &ServiceImpl{Repository: repo}
}

// Sugerir valida o tipo e o termo e delega a busca ao repositório.
func (s *ServiceImpl) Sugerir(ctx context.Context, tipo Tipo, termo string, filtros Filtros, limit int) ([]Sugestao, error) {
	if !validTipo(tipo) {
		return nil, fmt.Errorf("%w: tipo desconhecido %q (use curso, ies ou municipio)", apperr.ErrInvalidInput, tipo)
	}

	termo = strings.TrimSpace(termo)
	if utf8.RuneCountInString(termo) < minSugestoesTermoRunes {
		return []Sugestao{}, nil
	}

	if limit < 1 {
		limit = defaultSugestoesLimit
	}

	sugestoes, err := s.Repository.Buscar(ctx, tipo, termo, filtros, limit)
	if err != nil {
		return nil, fmt.Errorf("erro ao buscar sugestões: %w", err)
	}

	if sugestoes == nil {
		return []Sugestao{}, nil
	}
	return sugestoes, nil
}

// validTipo informa se o tipo de subcampo é conhecido.
func validTipo(tipo Tipo) bool {
	switch tipo {
	case TipoCurso, TipoIES, TipoMunicipio:
		return true
	}
	return false
}
