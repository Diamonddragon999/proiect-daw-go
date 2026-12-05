package main

import (
	"os"

	App "backend/application"
)

func main() {
	app, err := App.Get_app_instance(env("DATA_DIR", "data"), env("WEB_DIR", "../web/dist"))
	if err != nil {
		panic(err)
	}
	defer app.Close()
	if err := app.Run(":" + env("PORT", "8080")); err != nil {
		panic(err)
	}
}

func env(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
