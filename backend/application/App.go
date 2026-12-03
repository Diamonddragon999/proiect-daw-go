package App

import (
	. "backend/database"
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
)

// Class definition

type App struct {
	database_manager DatabaseManager
}

// Public interface

func Get_app_instance() (*App, error) {
	app := &App{}
	err := app.init()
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

func (app *App) init() error {
	app.database_manager = *Get_database_manager_instance()
	err := app.database_manager.Open()
	if err != nil {
		return err
	}
	return nil
}

func (app *App) run_server(ip string) error {
	r := gin.Default()
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})
	r.GET("/courses", func(c *gin.Context) {
		name := c.Query("name")
		// Here you would typically query your database for the course description based on the name
		// For demonstration purposes, we'll return a dummy description
		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Origin, Content-Type, Accept")
		c.JSON(http.StatusOK, gin.H{"description": "This is a course description for " + name})
	})
	if err := r.Run(ip); err != nil {
		log.Fatal(err)
	}
	return nil
}
