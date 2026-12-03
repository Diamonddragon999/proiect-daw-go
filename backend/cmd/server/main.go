package main

import (
	"log"
	"os"

	"backend/application"
	"backend/database"
)

func main() {
	db, err := database.Open(env("DATA_DIR", "data"))
	if err != nil {
		log.Fatal(err)
	}
	r := application.NewRouter(db, env("WEB_DIR", "../web/dist"))
	log.Fatal(r.Run(":" + env("PORT", "8080")))
}

func env(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
