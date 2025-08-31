package routes

import (
	"github.com/gofiber/fiber/v2"
	"github.com/nathanstangler/truncate/controllers"
	"github.com/nathanstangler/truncate/middleware"
)

func Setup(app *fiber.App) {
	app.Get("/", func(c *fiber.Ctx) error {
		return c.SendString("Truncate URL Shortener API")
	})

	api := app.Group("/api", middleware.JWTMiddleware)
	api.Post("/create", controllers.CreateURL)
	api.Get("/urls", controllers.GetURLs)
	api.Get("/url/:id", controllers.GetURLByID)
	api.Get("/user/role", controllers.GetUserRole)

	api.Get("/analytics/days", controllers.GetDaysStat)
	api.Get("/analytics/:field", controllers.GetStat)

	admin := api.Group("/admin", controllers.IsAdmin)
	admin.Get("/users", controllers.GetAllUsers)
	admin.Post("/users/:id/ban", controllers.BanUser)
	admin.Delete("/users/:id", controllers.DeleteUser)
	admin.Get("/urls", controllers.GetAllURLs)
	admin.Delete("/urls/:id", controllers.DeleteURL)
	admin.Post("/urls/:id", controllers.EditURL)

	api.Post("/register", controllers.Register)
	api.Post("/login", controllers.Login)

	app.Get("/:short", controllers.RedirectURL)

	app.Use(func(c *fiber.Ctx) error {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Route not found"})
	})
}
