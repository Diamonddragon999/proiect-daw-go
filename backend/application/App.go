package App

import (
	. "backend/database"
	"backend/utils"
	"database/sql"
	"errors"
	"net/http"
	"path/filepath"
	"strings"

	"github.com/gin-gonic/gin"
)

// Class definition

type App struct {
	database_manager DatabaseManager
	web_dir          string
	router           *gin.Engine
}

type listCoursesQuery struct {
	Search  string `form:"search" binding:"max=100"`
	Sort    string `form:"sort" binding:"omitempty,oneof=title newest"`
	Page    int    `form:"page,default=1" binding:"min=1"`
	PerPage int    `form:"per_page,default=20" binding:"min=1,max=100"`
}

// Sort keys accepted from the API, mapped to SQL so user input never reaches ORDER BY.
var course_order = map[string]string{
	"title":  "title ASC",
	"newest": "created_at DESC",
}

// Public interface

func Get_app_instance(data_dir string, web_dir string) (*App, error) {
	app := &App{web_dir: web_dir, router: gin.Default()}
	err := app.init(data_dir)
	if err != nil {
		return nil, err
	}
	return app, nil
}

func (app *App) Run(ip string) error {
	return app.run_server(ip)
}

func (app *App) Close() error {
	return app.database_manager.Close()
}

// Private methods
func (app *App) init(data_dir string) error {
	app.database_manager = *Get_database_manager_instance()
	err := app.database_manager.Open(data_dir)
	if err != nil {
		return err
	}
	return nil
}

func (app *App) run_server(ip string) error {
	app.configure_router()
	app.configure_routes()
	app.start_server(ip)
	return nil
}

func (app *App) configure_router() {
	app.router = gin.Default()
	app.router.NoRoute(app.spa)
}

func (app *App) configure_routes() {
	api := app.router.Group("/api")
	api.GET("/health", app.health)
	api.GET("/courses", app.list_courses)
	api.GET("/courses/:slug", app.get_course)
	api.GET("/courses/description", app.get_course_description)
	api.GET("/lessons", app.list_lessons)
	api.POST("/lessons", app.create_lesson)
	api.GET("/lessons/:slug", app.get_lesson)
	api.PUT("/lessons/:slug", app.update_lesson)
}

func (app *App) start_server(ip string) {
	utils.Check_error(app.router.Run(ip), "Failed to start server")
}

func (app *App) health(c *gin.Context) {
	if err := app.database_manager.Ping(); err != nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"status": "db down"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "ok"})
}

// GET /api/courses?search=&sort=title|newest&page=1&per_page=20
func (app *App) list_courses(c *gin.Context) {
	var q listCoursesQuery
	if err := c.ShouldBindQuery(&q); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	order_by, ok := course_order[q.Sort]
	if !ok {
		order_by = course_order["title"]
	}
	courses, total, err := app.database_manager.List_courses(q.Search, order_by, q.PerPage, (q.Page-1)*q.PerPage)
	if err != nil {
		utils.Check_error(err, "Failed to list courses")
		return
	}
	c.JSON(http.StatusOK, gin.H{"items": courses, "total": total, "page": q.Page, "per_page": q.PerPage})
}

// GET /api/courses/:slug
func (app *App) get_course(c *gin.Context) {
	course, err := app.database_manager.Find_course_by_slug(c.Param("slug"))
	if err != nil {
		utils.Check_error(err, "Failed to get course")
		return
	}
	c.JSON(http.StatusOK, course)
}

// GET /api/courses/description?slug=
func (app *App) get_course_description(c *gin.Context) {
	slug := c.Query("slug")
	if slug == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "slug is required"})
		return
	}
	description, err := app.database_manager.Get_course_description_by_slug(slug)
	if errors.Is(err, sql.ErrNoRows) {
		c.JSON(http.StatusNotFound, gin.H{"error": "description not found"})
		return
	}
	if err != nil {
		utils.Check_error(err, "Failed to get course description")
		return
	}
	c.JSON(http.StatusOK, gin.H{"description": description})
}

type lessonInput struct {
	CourseSlug  string `json:"course_slug" binding:"required,max=200"`
	Title       string `json:"title" binding:"required,max=200"`
	Language    string `json:"language" binding:"required,oneof=en ro"`
	Category    string `json:"category" binding:"max=100"`
	Description string `json:"description" binding:"max=500"`
}

type lessonUpdateInput struct {
	Title       string `json:"title" binding:"required,max=200"`
	Category    string `json:"category" binding:"max=100"`
	Description string `json:"description" binding:"max=500"`
	Content     string `json:"content"`
}

type listLessonsQuery struct {
	Course string `form:"course" binding:"required,max=200"`
	Lang   string `form:"lang" binding:"omitempty,oneof=en ro"`
}

// GET /api/lessons?course=&lang=en|ro
func (app *App) list_lessons(c *gin.Context) {
	var q listLessonsQuery
	if err := c.ShouldBindQuery(&q); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	lessons, err := app.database_manager.List_lessons(q.Course, q.Lang)
	if err != nil {
		utils.Check_error(err, "Failed to list lessons")
		return
	}
	c.JSON(http.StatusOK, gin.H{"items": lessons})
}

// POST /api/lessons
func (app *App) create_lesson(c *gin.Context) {
	var input lessonInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	title := strings.TrimSpace(input.Title)
	if title == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "title is required"})
		return
	}
	category := strings.TrimSpace(input.Category)
	if category == "" {
		category = "General"
	}
	// The course slug keeps slugs unique across courses; the language keeps translations apart.
	title_slug := utils.Slugify(title)
	if title_slug == "" {
		title_slug = "lesson"
	}
	lesson := Lesson{
		CourseSlug:  input.CourseSlug,
		Slug:        input.CourseSlug + "-" + title_slug + "-" + input.Language,
		Title:       title,
		Language:    input.Language,
		Category:    category,
		Description: strings.TrimSpace(input.Description),
	}

	created, err := app.database_manager.Create_lesson(lesson)
	if errors.Is(err, sql.ErrNoRows) {
		c.JSON(http.StatusNotFound, gin.H{"error": "course not found"})
		return
	}
	if errors.Is(err, ErrLessonSlugTaken) {
		c.JSON(http.StatusConflict, gin.H{"error": "a lesson with this title already exists for this course and language"})
		return
	}
	if err != nil {
		utils.Check_error(err, "Failed to create lesson")
		return
	}
	c.JSON(http.StatusCreated, created)
}

// GET /api/lessons/:slug
func (app *App) get_lesson(c *gin.Context) {
	lesson, err := app.database_manager.Find_lesson_by_slug(c.Param("slug"))
	if errors.Is(err, sql.ErrNoRows) {
		c.JSON(http.StatusNotFound, gin.H{"error": "lesson not found"})
		return
	}
	if err != nil {
		utils.Check_error(err, "Failed to get lesson")
		return
	}
	c.JSON(http.StatusOK, lesson)
}

// GET /api/user/:id
func (app *App) get_user(c *gin.Context) {
	//TODO: Implement get_user handler
}

// GET /api/user/detailed/:id
func (app *App) get_user_detailed(c *gin.Context) {
	//TODO: Implement get_user_detailed handler
}

// GET /api/user/friends/:id
func (app *App) get_user_friends(c *gin.Context) {
	//TODO: Implement get_user_friends handler
}

// 

// PUT /api/lessons/:slug
func (app *App) update_lesson(c *gin.Context) {
	var input lessonUpdateInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	title := strings.TrimSpace(input.Title)
	if title == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "title is required"})
		return
	}
	category := strings.TrimSpace(input.Category)
	if category == "" {
		category = "General"
	}
	updated, err := app.database_manager.Update_lesson(c.Param("slug"), Lesson{
		Title:       title,
		Category:    category,
		Description: strings.TrimSpace(input.Description),
		Content:     input.Content,
	})
	if errors.Is(err, sql.ErrNoRows) {
		c.JSON(http.StatusNotFound, gin.H{"error": "lesson not found"})
		return
	}
	if err != nil {
		utils.Check_error(err, "Failed to update lesson")
		return
	}
	c.JSON(http.StatusOK, updated)
}

// spa serves real files from web_dir and falls back to index.html so React Router can handle the path.
func (app *App) spa(c *gin.Context) {
	if strings.HasPrefix(c.Request.URL.Path, "/api/") {
		c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
		return
	}
	dir := http.Dir(app.web_dir)
	if f, err := dir.Open(c.Request.URL.Path); err == nil {
		info, statErr := f.Stat()
		f.Close()
		if statErr == nil && !info.IsDir() {
			http.FileServer(dir).ServeHTTP(c.Writer, c.Request)
			return
		}
	}
	// A missing file (e.g. an old build's CSS after a deploy) must be a real 404: served as
	// index.html with 200, Cloudflare caches the HTML as that CSS for hours and the site loses its styles.
	if filepath.Ext(c.Request.URL.Path) != "" {
		c.String(http.StatusNotFound, "not found")
		return
	}
	// index.html names the current asset hashes, so browsers must not reuse an old copy.
	c.Header("Cache-Control", "no-cache")
	c.File(filepath.Join(app.web_dir, "index.html"))
}
