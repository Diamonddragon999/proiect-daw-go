package handlers

import (
	"errors"
	"log"
	"net/http"

	"backend/services"

	"github.com/gin-gonic/gin"
)

// writeError turns a service error into a JSON response. Unknown errors are logged and hidden.
func writeError(c *gin.Context, err error) {
	switch {
	case errors.Is(err, services.ErrNotFound):
		c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
	default:
		log.Printf("%s %s: %v", c.Request.Method, c.Request.URL.Path, err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "internal error"})
	}
}
