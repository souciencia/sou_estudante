package busca

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"strconv"
	"strings"

	"api_estudante/internal/apperr"
	"api_estudante/internal/httpx"
)

// Handler gerencia as requisições de sugestões facetadas da barra de busca.
type Handler struct {
	Service Service
}

// ServeHTTP implementa http.Handler.
// GET /busca/sugestoes?tipo={curso|ies|municipio}&q={termo}&curso={nome}&ies={nome}&municipio={codigo}&limit={limit}
func (h *Handler) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	tipo := Tipo(strings.TrimSpace(r.URL.Query().Get("tipo")))
	termo := strings.TrimSpace(r.URL.Query().Get("q"))
	if termo == "" {
		httpx.WriteError(w, http.StatusBadRequest, "Parâmetro 'q' é obrigatório")
		return
	}

	limit, _ := strconv.Atoi(r.URL.Query().Get("limit"))

	filtros := Filtros{
		Curso:     strings.TrimSpace(r.URL.Query().Get("curso")),
		IES:       strings.TrimSpace(r.URL.Query().Get("ies")),
		Municipio: strings.TrimSpace(r.URL.Query().Get("municipio")),
	}

	ctx, cancel := context.WithTimeout(r.Context(), httpx.RequestTimeout)
	defer cancel()

	sugestoes, err := h.Service.Sugerir(ctx, tipo, termo, filtros, limit)
	if errors.Is(err, apperr.ErrInvalidInput) {
		httpx.WriteError(w, http.StatusBadRequest, err.Error())
		return
	}
	if err != nil {
		slog.Error("Erro ao buscar sugestões facetadas", "error", err, "tipo", tipo, "termo", termo)
		httpx.WriteError(w, http.StatusInternalServerError, "Erro interno ao buscar sugestões")
		return
	}

	httpx.WriteJSON(w, http.StatusOK, SugestoesResponse{Results: sugestoes})
}
