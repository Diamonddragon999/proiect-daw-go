package database

import (
	"database/sql"
	"embed"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/golang-migrate/migrate/v4"
	migratesqlite "github.com/golang-migrate/migrate/v4/database/sqlite"
	"github.com/golang-migrate/migrate/v4/source/iofs"
)

//go:embed migrations/*.sql
var migrations embed.FS

const course_columns = "id, slug, title, description, created_at, updated_at"

type Course struct {
	ID          uint      `json:"id"`
	Slug        string    `json:"slug"`
	Title       string    `json:"title"`
	Description string    `json:"description"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

type User struct {
	ID           uint   `json:"id"`
	Name         string `json:"name"`
	Email        string `json:"email"`
	PasswordHash string `json:"-"`
}

var ErrEmailTaken = errors.New("email already exists")

type DatabaseManager struct {
	db *sql.DB
}

type DatabaseManagerInterface interface {
	Open(dataDir string) error
	Close() error
	Ping() error
	List_courses(search, order_by string, limit, offset int) ([]Course, int64, error)
	Find_course_by_slug(slug string) (*Course, error)
	List_lessons(course_slug, language string) ([]Lesson, error)
	Find_lesson_by_slug(slug string) (*Lesson, error)
	Create_lesson(lesson Lesson) (*Lesson, error)
	Update_lesson(slug string, lesson Lesson) (*Lesson, error)
	Get_course_description_by_slug(slug string) (string, error)
	Create_user(name, email, passwordHash string) (*User, error)
	List_users() ([]User, error)
	GetPasswordHashByEmail(email string) (string, bool)
}

func Get_database_manager_instance() *DatabaseManager {
	return &DatabaseManager{}
}

// Open applies pending migrations on dataDir/fmi.sqlite and keeps the connection.
func (db_manager *DatabaseManager) Open(dataDir string) error {
	if err := os.MkdirAll(dataDir, 0o755); err != nil {
		return err
	}
	// The "sqlite" driver is modernc (pure Go), registered by golang-migrate, so the binary builds with CGO_ENABLED=0.
	dsn := "file:" + filepath.Join(dataDir, "fmi.sqlite") + "?_pragma=foreign_keys(1)&_pragma=busy_timeout(5000)"
	db, err := sql.Open("sqlite", dsn)
	if err != nil {
		return err
	}
	db.SetMaxOpenConns(1)

	if err := migrateUp(db); err != nil {
		db.Close()
		return err
	}

	db_manager.db = db
	fmt.Println("Database opened succesfully")
	return nil
}

func (db_manager *DatabaseManager) Close() error {
	if db_manager.db != nil {
		return db_manager.db.Close()
	}
	return nil
}

func (db_manager *DatabaseManager) Ping() error {
	return db_manager.db.Ping()
}

// List_courses returns one page of courses whose title contains search, plus the total match count.
func (db_manager *DatabaseManager) List_courses(search, order_by string, limit, offset int) ([]Course, int64, error) {
	where := ""
	args := []any{}
	if search != "" {
		where = " WHERE title LIKE ?"
		args = append(args, "%"+search+"%")
	}

	var total int64
	if err := db_manager.db.QueryRow("SELECT COUNT(*) FROM courses"+where, args...).Scan(&total); err != nil {
		return nil, 0, err
	}

	args = append(args, limit, offset)
	rows, err := db_manager.db.Query(
		"SELECT "+course_columns+" FROM courses"+where+" ORDER BY "+order_by+" LIMIT ? OFFSET ?",
		args...,
	)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()

	var courses []Course
	for rows.Next() {
		var course Course
		if err := rows.Scan(&course.ID, &course.Slug, &course.Title, &course.Description, &course.CreatedAt, &course.UpdatedAt); err != nil {
			return nil, 0, err
		}
		courses = append(courses, course)
	}
	return courses, total, rows.Err()
}

// Find_course_by_slug returns sql.ErrNoRows when no course has that slug.
func (db_manager *DatabaseManager) Find_course_by_slug(slug string) (*Course, error) {
	var course Course
	err := db_manager.db.QueryRow(
		"SELECT "+course_columns+" FROM courses WHERE slug = ?",
		slug,
	).Scan(&course.ID, &course.Slug, &course.Title, &course.Description, &course.CreatedAt, &course.UpdatedAt)
	if err != nil {
		return nil, err
	}
	return &course, nil
}

func migrateUp(conn *sql.DB) error {
	src, err := iofs.New(migrations, "migrations")
	if err != nil {
		return err
	}
	driver, err := migratesqlite.WithInstance(conn, &migratesqlite.Config{})
	if err != nil {
		return err
	}
	m, err := migrate.NewWithInstance("iofs", src, "sqlite", driver)
	if err != nil {
		return err
	}
	if err := m.Up(); err != nil && !errors.Is(err, migrate.ErrNoChange) {
		return err
	}
	return nil
}

const lesson_columns = "l.id, c.slug, l.slug, l.title, l.language, l.category, COALESCE(l.description, ''), COALESCE(l.content, ''), l.order_index, l.created_at, l.updated_at"

// ErrLessonSlugTaken is returned when a new lesson's slug is already used by another lesson.
var ErrLessonSlugTaken = errors.New("lesson slug already exists")

type Lesson struct {
	ID          uint      `json:"id"`
	CourseSlug  string    `json:"course_slug"`
	Slug        string    `json:"slug"`
	Title       string    `json:"title"`
	Language    string    `json:"language"`
	Category    string    `json:"category"`
	Description string    `json:"description"`
	Content     string    `json:"content"`
	OrderIndex  int       `json:"order_index"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

func scan_lesson(scanner interface{ Scan(dest ...any) error }) (Lesson, error) {
	var lesson Lesson
	err := scanner.Scan(&lesson.ID, &lesson.CourseSlug, &lesson.Slug, &lesson.Title, &lesson.Language, &lesson.Category, &lesson.Description, &lesson.Content, &lesson.OrderIndex, &lesson.CreatedAt, &lesson.UpdatedAt)
	return lesson, err
}

// List_lessons returns the lessons of a course in course order, optionally filtered by language.
func (db_manager *DatabaseManager) List_lessons(course_slug, language string) ([]Lesson, error) {
	query := "SELECT " + lesson_columns + " FROM lesson l JOIN courses c ON c.id = l.course_id WHERE c.slug = ?"
	args := []any{course_slug}
	if language != "" {
		query += " AND l.language = ?"
		args = append(args, language)
	}
	rows, err := db_manager.db.Query(query+" ORDER BY l.order_index, l.id", args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	lessons := []Lesson{}
	for rows.Next() {
		lesson, err := scan_lesson(rows)
		if err != nil {
			return nil, err
		}
		lessons = append(lessons, lesson)
	}
	return lessons, rows.Err()
}

// Find_lesson_by_slug returns sql.ErrNoRows when no lesson has that slug.
func (db_manager *DatabaseManager) Find_lesson_by_slug(slug string) (*Lesson, error) {
	lesson, err := scan_lesson(db_manager.db.QueryRow(
		"SELECT "+lesson_columns+" FROM lesson l JOIN courses c ON c.id = l.course_id WHERE l.slug = ?",
		slug,
	))
	if err != nil {
		return nil, err
	}
	return &lesson, nil
}

// Create_lesson appends a published lesson to its course. It returns sql.ErrNoRows when the course does not exist and ErrLessonSlugTaken when the slug is in use.
func (db_manager *DatabaseManager) Create_lesson(lesson Lesson) (*Lesson, error) {
	result, err := db_manager.db.Exec(
		`INSERT INTO lesson (course_id, title, slug, description, content, order_index, is_published, language, category)
		SELECT c.id, ?, ?, ?, ?, COALESCE((SELECT MAX(order_index) FROM lesson WHERE course_id = c.id), -1) + 1, 1, ?, ?
		FROM courses c WHERE c.slug = ?`,
		lesson.Title, lesson.Slug, lesson.Description, lesson.Content, lesson.Language, lesson.Category, lesson.CourseSlug,
	)
	if err != nil {
		if strings.Contains(err.Error(), "UNIQUE constraint failed") {
			return nil, ErrLessonSlugTaken
		}
		return nil, err
	}
	affected, err := result.RowsAffected()
	if err != nil {
		return nil, err
	}
	if affected == 0 {
		return nil, sql.ErrNoRows
	}
	return db_manager.Find_lesson_by_slug(lesson.Slug)
}

// Update_lesson changes the title, category, description and content of a lesson. It returns sql.ErrNoRows when no lesson has that slug.
func (db_manager *DatabaseManager) Update_lesson(slug string, lesson Lesson) (*Lesson, error) {
	result, err := db_manager.db.Exec(
		"UPDATE lesson SET title = ?, category = ?, description = ?, content = ?, updated_at = CURRENT_TIMESTAMP WHERE slug = ?",
		lesson.Title, lesson.Category, lesson.Description, lesson.Content, slug,
	)
	if err != nil {
		return nil, err
	}
	affected, err := result.RowsAffected()
	if err != nil {
		return nil, err
	}
	if affected == 0 {
		return nil, sql.ErrNoRows
	}
	return db_manager.Find_lesson_by_slug(slug)
}

// Get_course_description_by_slug returns the content of the course's lesson titled README.md. It returns sql.ErrNoRows when there is none.
func (db_manager *DatabaseManager) Get_course_description_by_slug(slug string) (string, error) {
	var description string
	err := db_manager.db.QueryRow(
		"SELECT COALESCE(l.content, '') FROM lesson l JOIN courses c ON c.id = l.course_id WHERE c.slug = ? AND l.title = 'README.md'",
		slug,
	).Scan(&description)
	if err != nil {
		return "", err
	}
	return description, nil
}

// Create_user inserts a user and returns the created record.
func (db_manager *DatabaseManager) Create_user(name, email, passwordHash string) (*User, error) {
	result, err := db_manager.db.Exec(
		"INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
		name,
		email,
		passwordHash,
	)
	if err != nil {
		if strings.Contains(err.Error(), "UNIQUE constraint failed") {
			return nil, ErrEmailTaken
		}
		return nil, err
	}

	id, err := result.LastInsertId()
	if err != nil {
		return nil, err
	}
	return &User{
		ID:           uint(id),
		Name:         name,
		Email:        email,
		PasswordHash: passwordHash,
	}, nil
}

// List_users returns all users in insertion order.
func (db_manager *DatabaseManager) List_users() ([]User, error) {
	rows, err := db_manager.db.Query(
		"SELECT id, name, email, password_hash FROM users ORDER BY id",
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	users := []User{}
	for rows.Next() {
		var user User
		if err := rows.Scan(&user.ID, &user.Name, &user.Email, &user.PasswordHash); err != nil {
			return nil, err
		}
		users = append(users, user)
	}
	return users, rows.Err()
}

func (db_manager *DatabaseManager) GetPasswordHashByEmail(email string) (string, bool) {
	var passwordHash string
	err := db_manager.db.QueryRow(
		"SELECT password_hash FROM users WHERE email = ?",
		email,
	).Scan(&passwordHash)
	if err != nil {
		return "", false
	}
	return passwordHash, true
}
