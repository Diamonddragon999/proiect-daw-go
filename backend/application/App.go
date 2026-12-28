package App

import (
	"backend/database"
	"backend/handlers"
	"backend/services"
)

type App struct {
	database_manager *database.DatabaseManager
	network_handler  *handlers.NetworkHandler
	service_handler  *services.ServiceHandler
	data_dir         string
	web_dir          string
}

func Get_app_instance(data_dir string, web_dir string) (*App, error) {
	app := &App{data_dir: data_dir, web_dir: web_dir}
	if err := app.init(); err != nil {
		return nil, err
	}
	return app, nil
}

func (app *App) Run(ip string) error {
	return app.network_handler.RunServer(ip)
}

func (app *App) Close() error {
	return app.service_handler.Close()
}

func (app *App) init() error {
	app.database_manager = database.Get_database_manager_instance()
	app.service_handler = services.GetServiceHandlerInstance(app.database_manager)
	if err := app.service_handler.Init(app.data_dir); err != nil {
		return err
	}
	app.network_handler = handlers.GetNetworkHandlerInstance(app.service_handler, app.web_dir)
	return nil
}
