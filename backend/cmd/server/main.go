package main

import (
	"log"
	"net/http" // în principal e nevoie de el pentru status codes

	"github.com/gin-gonic/gin" // un package care apare în go.mod poate fi importat direct
)

func main() {
	r := gin.Default()
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})
	if err := r.Run("localhost:8080"); err != nil {
		log.Fatal(err)
	}
}
