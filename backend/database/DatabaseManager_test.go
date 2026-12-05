package database

import "testing"

func TestListLessonsIncludesReadmeDescription(t *testing.T) {
	manager := &DatabaseManager{}
	if err := manager.Open(t.TempDir()); err != nil {
		t.Fatal(err)
	}
	defer manager.Close()

	lessons, err := manager.List_lessons("logica-matematica-si-computationala", "en")
	if err != nil {
		t.Fatal(err)
	}
	if len(lessons) != 1 {
		t.Fatalf("expected the seeded README lesson, got %d lessons", len(lessons))
	}
	if lessons[0].Title != "README.md" {
		t.Fatalf("expected README.md, got %q", lessons[0].Title)
	}
}
