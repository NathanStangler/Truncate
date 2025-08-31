package controllers

import (
	"database/sql"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"github.com/nathanstangler/truncate/database"
	"github.com/nathanstangler/truncate/middleware"
	"github.com/nathanstangler/truncate/models"
)

func Register(c *fiber.Ctx) error {
	var user models.User
	if err := c.BodyParser(&user); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid input"})
	}
	if user.Email == "" || user.Password == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Email and password are required"})
	}

	hashed, err := middleware.HashPassword(user.Password)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to hash password"})
	}

	_, err = database.DB.Exec("INSERT INTO users (email, password) VALUES ($1, $2)", user.Email, hashed)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Email already exists"})
	}

	return c.JSON(fiber.Map{"message": "User registered successfully"})
}

func Login(c *fiber.Ctx) error {
	var user models.User
	if err := c.BodyParser(&user); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid input"})
	}

	var id uuid.UUID
	var hashed string
	var role string
	var banned bool
	row := database.DB.QueryRow("SELECT id, password, role, banned FROM users WHERE email = $1", user.Email)
	err := row.Scan(&id, &hashed, &role, &banned)
	if err == sql.ErrNoRows {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Invalid credentials"})
	} else if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Database error"})
	}

	if banned {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "User is banned"})
	}

	if !middleware.CheckPassword(hashed, user.Password) {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Invalid credentials"})
	}

	token, err := middleware.GenerateToken(id.String(), user.Email, role)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Could not generate token"})
	}

	return c.JSON(fiber.Map{
		"id":    id,
		"token": token,
	})
}

func GetAllUsers(c *fiber.Ctx) error {
	role := c.Locals("role")
	if role == nil || role != "admin" {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "Permission denied"})
	}

	rows, err := database.DB.Query("SELECT id, email, role, banned FROM users")
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to fetch users"})
	}
	defer rows.Close()
	users := make([]fiber.Map, 0)
	for rows.Next() {
		var id string
		var email string
		var role string
		var banned bool
		if err := rows.Scan(&id, &email, &role, &banned); err != nil {
			continue
		}
		users = append(users, fiber.Map{"id": id, "email": email, "role": role, "banned": banned})
	}
	return c.JSON(fiber.Map{"users": users})
}

func BanUser(c *fiber.Ctx) error {
	role := c.Locals("role")
	if role == nil || role != "admin" {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "Permission denied"})
	}

	id := c.Params("id")

	if id == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "ID is required"})
	}

	var req struct {
		Banned bool `json:"banned"`
	}
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid input"})
	}

	_, err := database.DB.Exec("UPDATE users SET banned = $1 WHERE id = $2", req.Banned, id)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to update user ban status"})
	}

	return c.JSON(fiber.Map{"message": "User ban status updated successfully"})
}

func DeleteUser(c *fiber.Ctx) error {
	role := c.Locals("role")
	if role == nil || role != "admin" {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "Permission denied"})
	}

	id := c.Params("id")

	if id == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "ID is required"})
	}

	_, err := database.DB.Exec("DELETE FROM users WHERE id = $1", id)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to delete user"})
	}

	return c.JSON(fiber.Map{"message": "User deleted successfully"})
}

func GetUserRole(c *fiber.Ctx) error {
	role := c.Locals("role")
	if role == nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Unauthorized"})
	}
	return c.JSON(fiber.Map{"role": role})
}
