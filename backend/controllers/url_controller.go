package controllers

import (
	"database/sql"
	"os"
	"strconv"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"github.com/nathanstangler/truncate/database"
	"github.com/nathanstangler/truncate/models"
	"github.com/nathanstangler/truncate/utils"
)

func CreateURL(c *fiber.Ctx) error {
	var req struct {
		Original string `json:"original"`
	}
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid original URL"})
	}
	if req.Original == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Original URL is required"})
	}
	userID := c.Locals("user_id")
	if userID == nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Unauthorized"})
	}
	short := utils.ShortenURL(req.Original)
	var exists int
	err := database.DB.QueryRow("SELECT id FROM urls WHERE short = $1", short).Scan(&exists)
	if err != nil && err != sql.ErrNoRows {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Database error"})
	}
	if exists != 0 {
		return c.Status(fiber.StatusConflict).JSON(fiber.Map{"error": "Short URL already exists"})
	}
	_, err = database.DB.Exec("INSERT INTO urls (user_id, short, original) VALUES ($1, $2, $3)", userID, short, req.Original)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to create URL"})
	}
	return c.JSON(fiber.Map{"short": os.Getenv("SITE_URL") + short})
}

func DeleteURL(c *fiber.Ctx) error {
	idParam := c.Params("id")

	if idParam == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "ID is required"})
	}

	id, err := strconv.Atoi(idParam)
	if err != nil || id <= 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid id parameter"})
	}

	userID := c.Locals("user_id")
	role := c.Locals("role")
	var ownerID uuid.UUID
	err = database.DB.QueryRow("SELECT user_id FROM urls WHERE id = $1", id).Scan(&ownerID)
	if err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "URL not found"})
	}

	if role != "admin" && ownerID != userID {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "Permission denied"})
	}
	_, err = database.DB.Exec("DELETE FROM urls WHERE id = $1", id)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to delete URL"})
	}

	return c.JSON(fiber.Map{"message": "URL deleted successfully"})
}

func EditURL(c *fiber.Ctx) error {
	idParam := c.Params("id")

	if idParam == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "ID is required"})
	}

	id, err := strconv.Atoi(idParam)
	if err != nil || id <= 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid id parameter"})
	}

	role := c.Locals("role")
	if role != "admin" {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "Permission denied"})
	}

	var req struct {
		UserID   string `json:"user_id"`
		Short    string `json:"short"`
		Original string `json:"original"`
	}
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid input"})
	}
	_, err = database.DB.Exec("UPDATE urls SET user_id = $1, short = $2, original = $3 WHERE id = $4", req.UserID, req.Short, req.Original, id)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to edit URL"})
	}

	return c.JSON(fiber.Map{"message": "URL edited successfully"})
}

func GetURLs(c *fiber.Ctx) error {
	user := c.Query("user")
	offsetParam := c.Query("offset", "0")
	amountParam := c.Query("amount", "12")
	search := c.Query("search", "")

	if user == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "User parameter is required"})
	}

	userID, err := uuid.Parse(user)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid user parameter"})
	}

	offset, err := strconv.Atoi(offsetParam)
	if err != nil || offset < 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid offset parameter"})
	}

	amount, err := strconv.Atoi(amountParam)
	if err != nil || amount <= 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid amount parameter"})
	}

	reqUserID := c.Locals("user_id")
	role := c.Locals("role")
	if role != "admin" && userID != reqUserID {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "Permission denied"})
	}

	urls, total, err := GetURLsByUserID(userID, offset, amount, search)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to fetch URLs"})
	}

	if urls == nil {
		urls = []models.URL{}
	}
	return c.JSON(fiber.Map{
		"urls":  urls,
		"total": total,
	})
}

func GetURLsByUserID(userID uuid.UUID, offset, amount int, search string) ([]models.URL, int, error) {
	where := "WHERE user_id = $1"
	args := []any{userID}
	index := 2

	if search != "" {
		where += " AND (short ILIKE $" + strconv.Itoa(index) + " OR original ILIKE $" + strconv.Itoa(index) + ")"
		args = append(args, "%"+search+"%")
		index++
	}

	countQuery := "SELECT COUNT(*) FROM urls " + where
	var total int
	if err := database.DB.QueryRow(countQuery, args...).Scan(&total); err != nil {
		return nil, 0, err
	}

	query := "SELECT id, short, original, created FROM urls " + where + " ORDER BY created DESC OFFSET $" + strconv.Itoa(index) + " LIMIT $" + strconv.Itoa(index+1)
	arguments := append(args, offset, amount)
	rows, err := database.DB.Query(query, arguments...)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()

	var urls []models.URL
	siteURL := os.Getenv("SITE_URL")
	for rows.Next() {
		var url models.URL
		if err := rows.Scan(&url.ID, &url.Short, &url.Original, &url.Created); err != nil {
			return nil, 0, err
		}
		url.Short = siteURL + url.Short
		urls = append(urls, url)
	}

	return urls, total, nil
}

func RedirectURL(c *fiber.Ctx) error {
	short := c.Params("short")
	if short == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Short URL is required"})
	}

	var original string
	var urlID int
	err := database.DB.QueryRow("SELECT id, original FROM urls WHERE short = $1", short).Scan(&urlID, &original)
	if err != nil {
		if err == sql.ErrNoRows {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "URL not found"})
		}
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Database error"})
	}
	if original == "" {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "URL not found"})
	}

	ip := c.IP()
	referrer := c.Get("Referer")
	userAgent := c.Get("User-Agent")
	bot, platform, os, engine, browser := utils.ParseUserAgent(userAgent)
	geo, _ := utils.GetLocation(ip)

	database.DB.Exec(`INSERT INTO visits
		(url_id, referrer, bot, platform, os, engine, browser, ip, continent, country, region_name, city, zip, lat, lon, timezone, isp)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)`,
		urlID, utils.NilIfEmpty(referrer), bot, utils.NilIfEmpty(platform), utils.NilIfEmpty(os), utils.NilIfEmpty(engine), utils.NilIfEmpty(browser),
		utils.NilIfEmpty(ip), utils.NilIfEmpty(geo.Continent), utils.NilIfEmpty(geo.Country), utils.NilIfEmpty(geo.RegionName), utils.NilIfEmpty(geo.City),
		utils.NilIfEmpty(geo.Zip), geo.Lat, geo.Lon, utils.NilIfEmpty(geo.Timezone), utils.NilIfEmpty(geo.Isp))

	return c.Redirect(original, fiber.StatusTemporaryRedirect)
}

func GetURLByID(c *fiber.Ctx) error {
	idParam := c.Params("id")

	if idParam == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "ID is required"})
	}

	id, err := strconv.Atoi(idParam)
	if err != nil || id <= 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid id parameter"})
	}

	var url models.URL
	var ownerID uuid.UUID
	query := "SELECT id, user_id, short, original, created FROM urls WHERE id = $1"
	err = database.DB.QueryRow(query, id).Scan(&url.ID, &ownerID, &url.Short, &url.Original, &url.Created)
	if err != nil {
		if err == sql.ErrNoRows {
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "URL not found"})
		}
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Database error"})
	}

	userID := c.Locals("user_id")
	role := c.Locals("role")
	if role != "admin" && userID != ownerID {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "Permission denied"})
	}

	url.Short = os.Getenv("SITE_URL") + url.Short
	return c.JSON(url)
}

func GetAllURLs(c *fiber.Ctx) error {
	role := c.Locals("role")
	if role != "admin" {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "Permission denied"})
	}

	userFilter := c.Query("user")
	originalFilter := c.Query("original")
	shortFilter := c.Query("short")

	query := `
		SELECT urls.id, urls.user_id, users.email, urls.short, urls.original, urls.created
		FROM urls
		LEFT JOIN users ON users.id = urls.user_id
		WHERE 1=1`
	args := []any{}
	index := 1

	if userFilter != "" {
		query += " AND (CAST(urls.user_id AS TEXT) ILIKE $" + strconv.Itoa(index) + " OR users.email ILIKE $" + strconv.Itoa(index) + ")"
		args = append(args, "%"+userFilter+"%")
		index++
	}
	if originalFilter != "" {
		query += " AND urls.original ILIKE $" + strconv.Itoa(index)
		args = append(args, "%"+originalFilter+"%")
		index++
	}
	if shortFilter != "" {
		query += " AND urls.short ILIKE $" + strconv.Itoa(index)
		args = append(args, "%"+shortFilter+"%")
		index++
	}

	query += " ORDER BY urls.created DESC"

	rows, err := database.DB.Query(query, args...)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to fetch URLs"})
	}
	defer rows.Close()

	urls := []fiber.Map{}
	for rows.Next() {
		var (
			id       int
			userID   string
			email    string
			short    string
			original string
			created  string
		)
		if err := rows.Scan(&id, &userID, &email, &short, &original, &created); err != nil {
			continue
		}
		urls = append(urls, fiber.Map{
			"id":       id,
			"user_id":  userID,
			"email":    email,
			"short":    short,
			"original": original,
			"created":  created,
		})
	}

	return c.JSON(fiber.Map{"urls": urls})
}
