package services

import (
	. "backend/database"
	"backend/utils"
	"errors"
	"fmt"
	"strings"

	"golang.org/x/crypto/bcrypt"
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
	Register(name, email, password string) error
	Login(email, password string) error
	ListUsers() ([]User, error)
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

func (serviceHandler *ServiceHandler) Register(name, email, password string) error {
	fmt.Println(name, email, password)
	if password == "" {
		var ErrPasswordRequired = errors.New("password is required")
		return ErrPasswordRequired
	}
	if len(password) < 8 {
		var ErrPasswordTooShort = errors.New("password is too short")
		return ErrPasswordTooShort
	}
	if len(password) > 72 {
		var ErrPasswordTooLong = errors.New("password is too long")
		return ErrPasswordTooLong
	}

	passwordHash, hashError := utils.HashPassword(password)

	if hashError != nil {
		return hashError
	}

	_, createError := serviceHandler.database.Create_user(name, email, passwordHash)
	if createError != nil {
		return createError
	}
	fmt.Println("User created successfully")
	fmt.Println("Name:", name, "Email:", email, "PasswordHash:", passwordHash)

	//print all users
	users, err := serviceHandler.database.List_users()
	if err != nil {
		return err
	}
	for _, user := range users {
		fmt.Println("User:", user)
	}

	return nil
}

func (serviceHandler *ServiceHandler) Login(email, password string) error {
	hash, found := serviceHandler.database.GetPasswordHashByEmail(email)
	if bcrypt.CompareHashAndPassword([]byte(hash), []byte(password)) != nil || !found {
		fmt.Println("Invalid login attempt for email:", email)
		return errors.New("invalid email or password")
	}
	fmt.Println("Successful login for email:", email)
	return nil
}

func (serviceHandler *ServiceHandler) ListUsers() ([]User, error) {
	return serviceHandler.database.List_users()
}

func (serviceHHandler *ServiceHandler) Authenticate() {

} 