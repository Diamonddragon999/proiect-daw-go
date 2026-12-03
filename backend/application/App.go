package application

import (
	"net/http"
	"path/filepath"
	"strings"

	"backend/handlers"
	"backend/repositories"
	"backend/services"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// NewRouter wires repositories, services and handlers, and serves the built frontend from webDir.
func NewRouter(db *gorm.DB, webDir string) *gin.Engine {
	r := gin.Default()

	courses := handlers.NewCourseHandler(services.NewCourseService(repositories.NewCourseRepository(db)))

	api := r.Group("/api")
	api.GET("/health", health(db))
	api.GET("/courses", courses.List)
	api.GET("/courses/:slug", courses.Get)

	r.NoRoute(spa(webDir))
	return r
}

func health(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		conn, err := db.DB()
		if err == nil {
			err = conn.Ping()
		}
		if err != nil {
			c.JSON(http.StatusServiceUnavailable, gin.H{"status": "db down"})
			return
		}
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	}
}

// spa serves real files from webDir and falls back to index.html so React Router can handle the path.
func spa(webDir string) gin.HandlerFunc {
	dir := http.Dir(webDir)
	files := http.FileServer(dir)
	return func(c *gin.Context) {
		if strings.HasPrefix(c.Request.URL.Path, "/api/") {
			c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
			return
		}
		if f, err := dir.Open(c.Request.URL.Path); err == nil {
			info, statErr := f.Stat()
			f.Close()
			if statErr == nil && !info.IsDir() {
				files.ServeHTTP(c.Writer, c.Request)
				return
			}
		}
		c.File(filepath.Join(webDir, "index.html"))
	}
}
