package controllers

import (
	"github.com/gofiber/fiber/v2"
	"github.com/nathanstangler/truncate/middleware"
)

func IsAdmin(c *fiber.Ctx) error {
	role, err := middleware.GetRole(c)
	if err != nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Unauthorized"})
	}
	if role != "admin" {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "Forbidden"})
	}
	return c.Next()
}
