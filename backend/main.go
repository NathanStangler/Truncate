package main

import (
	"context"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/nathanstangler/truncate/config"
	"github.com/nathanstangler/truncate/database"
	"github.com/nathanstangler/truncate/routes"
)

func main() {
	config.LoadConfig()
	database.LoadDatabase()

	app := fiber.New()
	app.Use(cors.New(), logger.New())
	routes.Setup(app)

	go func() {
		if err := app.Listen(":8080"); err != nil {
			log.Print("Server stopped", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, os.Interrupt, syscall.SIGTERM)
	<-quit
	log.Println("Shutting down server...")
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := app.ShutdownWithContext(ctx); err != nil {
		log.Fatal("Server forced to shutdown:", err)
	}
	log.Println("Server shut down gracefully")
}
