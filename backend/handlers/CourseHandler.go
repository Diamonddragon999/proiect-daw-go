package handlers

import (
	"net/http"

	"backend/services"

	"github.com/gin-gonic/gin"
)

type CourseHandler struct {
	service *services.CourseService
}

func NewCourseHandler(service *services.CourseService) *CourseHandler {
	return &CourseHandler{service: service}
}

type listCoursesQuery struct {
	Search  string `form:"search" binding:"max=100"`
	Sort    string `form:"sort" binding:"omitempty,oneof=title newest"`
	Page    int    `form:"page,default=1" binding:"min=1"`
	PerPage int    `form:"per_page,default=20" binding:"min=1,max=100"`
}

// GET /api/courses?search=&sort=title|newest&page=1&per_page=20
func (h *CourseHandler) List(c *gin.Context) {
	var q listCoursesQuery
	if err := c.ShouldBindQuery(&q); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	courses, total, err := h.service.List(q.Search, q.Sort, q.Page, q.PerPage)
	if err != nil {
		writeError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"items": courses, "total": total, "page": q.Page, "per_page": q.PerPage})
}

// GET /api/courses/:slug
func (h *CourseHandler) Get(c *gin.Context) {
	course, err := h.service.Get(c.Param("slug"))
	if err != nil {
		writeError(c, err)
		return
	}
	c.JSON(http.StatusOK, course)
}
