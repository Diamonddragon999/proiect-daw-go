package main

import (
	App "backend/application"
)

func main() {
	app, err := App.Get_app_instance()
	if err != nil {
		panic(err)
	}
	defer app.Close()
	if err := app.Run("localhost:8080"); err != nil {
		panic(err)
	}
}
