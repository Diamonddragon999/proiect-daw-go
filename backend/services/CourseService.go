package services

import (
	"errors"

	"backend/models"
	"backend/repositories"

	"gorm.io/gorm"
)

var ErrNotFound = errors.New("not found")

// Sort keys accepted from the API, mapped to SQL so user input never reaches ORDER BY.
var courseOrder = map[string]string{
	"title":  "title ASC",
	"newest": "created_at DESC",
}

type CourseService struct {
	repo *repositories.CourseRepository
}

func NewCourseService(repo *repositories.CourseRepository) *CourseService {
	return &CourseService{repo: repo}
}

func (s *CourseService) List(search, sort string, page, perPage int) ([]models.Course, int64, error) {
	orderBy, ok := courseOrder[sort]
	if !ok {
		orderBy = courseOrder["title"]
	}
	return s.repo.List(search, orderBy, perPage, (page-1)*perPage)
}

func (s *CourseService) Get(slug string) (*models.Course, error) {
	course, err := s.repo.FindBySlug(slug)
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, ErrNotFound
	}
	return course, err
}
