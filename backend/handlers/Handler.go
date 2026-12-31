package handlers

import (
	. "backend/database"
	"backend/services"
	"database/sql"
	"errors"
	"net/http"
	"path/filepath"
	"strings"

	"github.com/gin-gonic/gin"
)

type Route struct {
	Method  string
	Path    string
	Handler gin.HandlerFunc
}

type NetworkHandler struct {
	routes  []Route
	router  *gin.Engine
	service services.ServiceHandlerInterface
	webDir  string
}

type listCoursesQuery struct {
	Search  string `form:"search" binding:"max=100"`
	Sort    string `form:"sort" binding:"omitempty,oneof=title newest"`
	Page    int    `form:"page,default=1" binding:"min=1"`
	PerPage int    `form:"per_page,default=20" binding:"min=1,max=100"`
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

func GetNetworkHandlerInstance(service services.ServiceHandlerInterface, webDir string) *NetworkHandler {
	return &NetworkHandler{service: service, webDir: webDir}
}

func (networkHandler *NetworkHandler) AddRoute(method string, path string, handler gin.HandlerFunc) {
	networkHandler.routes = append(networkHandler.routes, Route{Method: method, Path: path, Handler: handler})
}

func (networkHandler *NetworkHandler) RunServer(ip string) error {
	networkHandler.routes = []Route{
		{"GET", "/api/health", networkHandler.health},
		{"GET", "/api/courses/description", networkHandler.getCourseDescription},
		{"GET", "/api/courses", networkHandler.listCourses},
		{"GET", "/api/courses/:slug", networkHandler.getCourse},
		{"GET", "/api/lessons", networkHandler.listLessons},
		{"POST", "/api/lessons", networkHandler.createLesson},
		{"GET", "/api/lessons/:slug", networkHandler.getLesson},
		{"PUT", "/api/lessons/:slug", networkHandler.updateLesson},
		{"POST", "/api/register", networkHandler.register},
		{"GET", "/api/users", networkHandler.listUsers},
		{"POST", "/api/login", networkHandler.login},
	}

	networkHandler.configureRouter()
	networkHandler.configureRoutes()
	return networkHandler.router.Run(ip)
}

func (networkHandler *NetworkHandler) Close() error {
	return networkHandler.service.Close()
}

func (networkHandler *NetworkHandler) configureRouter() {
	networkHandler.router = gin.Default()
	networkHandler.router.NoRoute(networkHandler.spa)
}

func (networkHandler *NetworkHandler) configureRoutes() {
	for _, route := range networkHandler.routes {
		switch route.Method {
		case "GET":
			networkHandler.router.GET(route.Path, route.Handler)
		case "POST":
			networkHandler.router.POST(route.Path, route.Handler)
		case "PUT":
			networkHandler.router.PUT(route.Path, route.Handler)
		case "DELETE":
			networkHandler.router.DELETE(route.Path, route.Handler)
		}
	}
}


func (networkHandler *NetworkHandler) health(c *gin.Context) {
	if err := networkHandler.service.Ping(); err != nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"status": "db down"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "ok"})
}

func (networkHandler *NetworkHandler) listCourses(c *gin.Context) {
	var query listCoursesQuery
	if err := c.ShouldBindQuery(&query); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	courses, total, page, perPage, err := networkHandler.service.ListCourses(services.ListCoursesQuery{
		Search: query.Search, Sort: query.Sort, Page: query.Page, PerPage: query.PerPage,
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to list courses"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"items": courses, "total": total, "page": page, "per_page": perPage})
}

func (networkHandler *NetworkHandler) getCourse(c *gin.Context) {
	course, err := networkHandler.service.GetCourse(c.Param("slug"))
	if errors.Is(err, sql.ErrNoRows) {
		c.JSON(http.StatusNotFound, gin.H{"error": "course not found"})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get course"})
		return
	}
	c.JSON(http.StatusOK, course)
}

func (networkHandler *NetworkHandler) getCourseDescription(c *gin.Context) {
	slug := c.Query("slug")
	description, err := networkHandler.service.GetCourseDescription(slug)
	if errors.Is(err, services.ErrSlugRequired) {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if errors.Is(err, sql.ErrNoRows) {
		c.JSON(http.StatusNotFound, gin.H{"error": "description not found"})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get course description"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"description": description})
}

func (networkHandler *NetworkHandler) listLessons(c *gin.Context) {
	var query listLessonsQuery
	if err := c.ShouldBindQuery(&query); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	lessons, err := networkHandler.service.ListLessons(query.Course, query.Lang)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to list lessons"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"items": lessons})
}

func (networkHandler *NetworkHandler) createLesson(c *gin.Context) {
	var input lessonInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	created, err := networkHandler.service.CreateLesson(services.LessonInput{
		CourseSlug:  input.CourseSlug,
		Title:       input.Title,
		Language:    input.Language,
		Category:    input.Category,
		Description: input.Description,
	})
	if errors.Is(err, services.ErrTitleRequired) {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if errors.Is(err, sql.ErrNoRows) {
		c.JSON(http.StatusNotFound, gin.H{"error": "course not found"})
		return
	}
	if errors.Is(err, ErrLessonSlugTaken) {
		c.JSON(http.StatusConflict, gin.H{"error": "a lesson with this title already exists for this course and language"})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create lesson"})
		return
	}
	c.JSON(http.StatusCreated, created)
}

func (networkHandler *NetworkHandler) getLesson(c *gin.Context) {
	lesson, err := networkHandler.service.GetLesson(c.Param("slug"))
	if err == nil {
		c.JSON(http.StatusOK, lesson)
		return
	}
	if errors.Is(err, sql.ErrNoRows) {
		c.JSON(http.StatusNotFound, gin.H{"error": "lesson not found"})
		return
	}
	c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get lesson"})
}

func (networkHandler *NetworkHandler) updateLesson(c *gin.Context) {
	var input lessonUpdateInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	updated, err := networkHandler.service.UpdateLesson(c.Param("slug"), services.LessonUpdateInput{
		Title:       input.Title,
		Category:    input.Category,
		Description: input.Description,
		Content:     input.Content,
	})
	if errors.Is(err, services.ErrTitleRequired) {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if errors.Is(err, sql.ErrNoRows) {
		c.JSON(http.StatusNotFound, gin.H{"error": "lesson not found"})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update lesson"})
		return
	}
	c.JSON(http.StatusOK, updated)
}

func (networkHandler *NetworkHandler) spa(c *gin.Context) {
	if strings.HasPrefix(c.Request.URL.Path, "/api/") {
		c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
		return
	}
	dir := http.Dir(networkHandler.webDir)
	if file, err := dir.Open(c.Request.URL.Path); err == nil {
		info, statErr := file.Stat()
		file.Close()
		if statErr == nil && !info.IsDir() {
			http.FileServer(dir).ServeHTTP(c.Writer, c.Request)
			return
		}
	}
	if filepath.Ext(c.Request.URL.Path) != "" {
		c.String(http.StatusNotFound, "not found")
		return
	}
	c.Header("Cache-Control", "no-cache")
	c.File(filepath.Join(networkHandler.webDir, "index.html"))
}

type RegisterInput struct {
	Name     string `json:"name" binding:"required,max=72"`
	Email    string `json:"email" binding:"required,email,max=72"`
	Password string `json:"password" binding:"required"`
}

func (networkHandler *NetworkHandler) register(c *gin.Context) {
	var in RegisterInput
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	err := networkHandler.service.Register(in.Name, in.Email, in.Password)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to register"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "registration successful"})
}

type LoginInput struct {
	Email    string `json:"email" binding:"required,email,max=72"`
	Password string `json:"password" binding:"required"`
}

func (networkHandler *NetworkHandler) login(c *gin.Context) {
	var in LoginInput
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	err := networkHandler.service.Login(in.Email, in.Password)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid email or password"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "login successful"})
}

func (networkHandler *NetworkHandler) listUsers(c *gin.Context) {
	users, err := networkHandler.service.ListUsers()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to list users"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"items": users})
}
