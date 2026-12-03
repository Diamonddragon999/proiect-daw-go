package repositories

import (
	"backend/models"

	"gorm.io/gorm"
)

type CourseRepository struct {
	db *gorm.DB
}

func NewCourseRepository(db *gorm.DB) *CourseRepository {
	return &CourseRepository{db: db}
}

// List returns one page of courses whose title contains search, plus the total match count.
func (r *CourseRepository) List(search, orderBy string, limit, offset int) ([]models.Course, int64, error) {
	query := r.db.Model(&models.Course{})
	if search != "" {
		query = query.Where("title LIKE ?", "%"+search+"%")
	}
	var total int64
	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}
	var courses []models.Course
	err := query.Order(orderBy).Limit(limit).Offset(offset).Find(&courses).Error
	return courses, total, err
}

func (r *CourseRepository) FindBySlug(slug string) (*models.Course, error) {
	var course models.Course
	if err := r.db.Where("slug = ?", slug).First(&course).Error; err != nil {
		return nil, err
	}
	return &course, nil
}
