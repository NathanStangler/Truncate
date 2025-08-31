package controllers

import (
	"database/sql"
	"slices"
	"strconv"
	"strings"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"github.com/nathanstangler/truncate/database"
)

var ALLOWED_STATS = []string{"referrer", "bot", "platform", "os", "engine", "browser", "continent", "country", "region_name", "city", "timezone"}

func GetDaysStat(c *fiber.Ctx) error {
	idParam := c.Query("id")
	start := c.Query("start", "")
	end := c.Query("end", "")
	id, err := strconv.Atoi(idParam)
	if err != nil || id < 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid id parameter"})
	}

	userID := c.Locals("user_id")
	role := c.Locals("role")
	if userID == nil || role == nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Unauthorized"})
	}

	query := "SELECT user_id FROM urls WHERE id = $1"
	var ownerID uuid.UUID
	err = database.DB.QueryRow(query, id).Scan(&ownerID)
	if err != nil {
		if err == sql.ErrNoRows {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "URL not found"})
		}
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Database error"})
	}
	if role != "admin" && userID != ownerID {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "Permission denied"})
	}

	query = "SELECT DATE(timestamp) as day, COUNT(*) FROM visits WHERE url_id = $1"
	args := []any{id}
	if start != "" && end != "" {
		query += " AND timestamp >= $2 AND timestamp <= $3"
		args = append(args, start, end)
	}
	query += " GROUP BY day ORDER BY day"

	dayRows, err := database.DB.Query(query, args...)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to fetch daily visits"})
	}
	defer dayRows.Close()
	days := make([]fiber.Map, 0)
	for dayRows.Next() {
		var day string
		var count int
		if err := dayRows.Scan(&day, &count); err == nil {
			days = append(days, fiber.Map{"day": day, "count": count})
		}
	}

	return c.JSON(fiber.Map{
		"days": days,
	})
}

func GetStat(c *fiber.Ctx) error {
	field := c.Params("field")
	idParam := c.Query("id")
	offsetParam := c.Query("offset", "0")
	amountParam := c.Query("amount", "20")
	start := c.Query("start", "")
	end := c.Query("end", "")

	if !slices.Contains(ALLOWED_STATS, field) {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid stat field"})
	}

	id, err := strconv.Atoi(idParam)
	if err != nil || id < 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid id parameter"})
	}

	offset, err := strconv.Atoi(offsetParam)
	if err != nil || offset < 0 {
		offset = 0
	}

	amount, err := strconv.Atoi(amountParam)
	if err != nil || amount < 1 {
		amount = 20
	}

	userID := c.Locals("user_id")
	role := c.Locals("role")
	if userID == nil || role == nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Unauthorized"})
	}

	query := "SELECT user_id FROM urls WHERE id = $1"
	var ownerID uuid.UUID
	err = database.DB.QueryRow(query, id).Scan(&ownerID)
	if err != nil {
		if err == sql.ErrNoRows {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "URL not found"})
		}
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Database error"})
	}
	if role != "admin" && userID != ownerID {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "Permission denied"})
	}

	where := "WHERE url_id = $1"
	args := []any{id}
	if start != "" && end != "" {
		where += " AND timestamp >= $2 AND timestamp <= $3"
		args = append(args, start, end)
	}

	totalQuery := "SELECT COUNT(DISTINCT " + field + ") FROM visits " + where
	var total int
	err = database.DB.QueryRow(totalQuery, args...).Scan(&total)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to fetch total count"})
	}

	statQuery := "SELECT " + field + ", COUNT(*) FROM visits " + where + " GROUP BY " + field + " ORDER BY COUNT(*) DESC OFFSET $" + strconv.Itoa(len(args)+1) + " LIMIT $" + strconv.Itoa(len(args)+2)
	args = append(args, offset, amount)
	rows, err := database.DB.Query(statQuery, args...)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to fetch stats"})
	}
	defer rows.Close()

	stats := make([]fiber.Map, 0)
	for rows.Next() {
		var key sql.NullString
		var count int
		if err := rows.Scan(&key, &count); err == nil {
			k := key.String
			if !key.Valid || strings.TrimSpace(k) == "" {
				k = "Unknown"
			}
			stats = append(stats, fiber.Map{"key": k, "count": count})
		}
	}

	return c.JSON(fiber.Map{
		"total": total,
		"items": stats,
	})
}
