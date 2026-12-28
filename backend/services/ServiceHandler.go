package services

import (
	. "backend/database"
	"backend/utils"
	"errors"
	"strings"
)

type ServiceHandler struct {
	database DatabaseManagerInterface
}

type ListCoursesQuery struct {
	Search  string
	Sort    string
	Page    int
	PerPage int
}

type LessonInput struct {
	CourseSlug  string
	Title       string
	Language    string
	Category    string
	Description string
}

type LessonUpdateInput struct {
	Title       string
	Category    string
	Description string
	Content     string
}

var (
	ErrSlugRequired  = errors.New("slug is required")
	ErrTitleRequired = errors.New("title is required")
)

type ServiceHandlerInterface interface {
	Init(dataDir string) error
	Close() error
	Ping() error
	ListCourses(query ListCoursesQuery) ([]Course, int64, int, int, error)
	GetCourse(slug string) (*Course, error)
	GetCourseDescription(slug string) (string, error)
	ListLessons(course, language string) ([]Lesson, error)
	GetLesson(slug string) (*Lesson, error)
	CreateLesson(input LessonInput) (*Lesson, error)
	UpdateLesson(slug string, input LessonUpdateInput) (*Lesson, error)
}

var courseOrder = map[string]string{
	"title":  "title ASC",
	"newest": "created_at DESC",
}

func GetServiceHandlerInstance(databaseManager DatabaseManagerInterface) *ServiceHandler {
	return &ServiceHandler{database: databaseManager}
}

func (serviceHandler *ServiceHandler) Init(dataDir string) error {
	return serviceHandler.database.Open(dataDir)
}

func (serviceHandler *ServiceHandler) Close() error {
	return serviceHandler.database.Close()
}

func (serviceHandler *ServiceHandler) Ping() error {
	return serviceHandler.database.Ping()
}

func (serviceHandler *ServiceHandler) ListCourses(query ListCoursesQuery) ([]Course, int64, int, int, error) {
	page := query.Page
	if page < 1 {
		page = 1
	}
	perPage := query.PerPage
	if perPage < 1 {
		perPage = 20
	}
	if perPage > 100 {
		perPage = 100
	}
	orderBy, ok := courseOrder[query.Sort]
	if !ok {
		orderBy = courseOrder["title"]
	}
	search := strings.TrimSpace(query.Search)
	courses, total, err := serviceHandler.database.List_courses(search, orderBy, perPage, (page-1)*perPage)
	return courses, total, page, perPage, err
}

func (serviceHandler *ServiceHandler) GetCourse(slug string) (*Course, error) {
	return serviceHandler.database.Find_course_by_slug(slug)
}

func (serviceHandler *ServiceHandler) GetCourseDescription(slug string) (string, error) {
	if strings.TrimSpace(slug) == "" {
		return "", ErrSlugRequired
	}
	return serviceHandler.database.Get_course_description_by_slug(strings.TrimSpace(slug))
}

func (serviceHandler *ServiceHandler) ListLessons(course, language string) ([]Lesson, error) {
	return serviceHandler.database.List_lessons(strings.TrimSpace(course), strings.TrimSpace(language))
}

func (serviceHandler *ServiceHandler) GetLesson(slug string) (*Lesson, error) {
	return serviceHandler.database.Find_lesson_by_slug(slug)
}

func (serviceHandler *ServiceHandler) CreateLesson(input LessonInput) (*Lesson, error) {
	title := strings.TrimSpace(input.Title)
	if title == "" {
		return nil, ErrTitleRequired
	}
	category := strings.TrimSpace(input.Category)
	if category == "" {
		category = "General"
	}
	titleSlug := utils.Slugify(title)
	if titleSlug == "" {
		titleSlug = "lesson"
	}
	lesson := Lesson{
		CourseSlug:  strings.TrimSpace(input.CourseSlug),
		Slug:        strings.TrimSpace(input.CourseSlug) + "-" + titleSlug + "-" + input.Language,
		Title:       title,
		Language:    input.Language,
		Category:    category,
		Description: strings.TrimSpace(input.Description),
	}
	return serviceHandler.database.Create_lesson(lesson)
}

func (serviceHandler *ServiceHandler) UpdateLesson(slug string, input LessonUpdateInput) (*Lesson, error) {
	title := strings.TrimSpace(input.Title)
	if title == "" {
		return nil, ErrTitleRequired
	}
	category := strings.TrimSpace(input.Category)
	if category == "" {
		category = "General"
	}
	return serviceHandler.database.Update_lesson(slug, Lesson{
		Title:       title,
		Category:    category,
		Description: strings.TrimSpace(input.Description),
		Content:     input.Content,
	})
}
