package database

import (
	"database/sql"
	"fmt"

	_ "github.com/glebarez/go-sqlite"
)

type DatabaseManager struct {
	db *sql.DB
}

func Get_database_manager_instance() *DatabaseManager {
	return &DatabaseManager{}
}

func (db_manager *DatabaseManager) Open() error {
	db, err := sql.Open("sqlite", "../../data/app.db")
	if err != nil {
		return err
	}
	db.SetMaxOpenConns(1)
	if err := db.Ping(); err != nil {
		db.Close()
		return err
	}

	const schema = `CREATE TABLE IF NOT EXISTS course (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		title TEXT NOT NULL,
		description TEXT NOT NULL
	   );`

	if _, err := db.Exec(schema); err != nil {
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
