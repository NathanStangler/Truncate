package middleware

import (
	"os"
	"strings"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
	"github.com/nathanstangler/truncate/repository"
	"golang.org/x/crypto/bcrypt"
)

type Claims struct {
	UserID string
	Role   string
}

func HashPassword(password string) (string, error) {
	bytes, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	return string(bytes), err
}

func CheckPassword(hashed, password string) bool {
	return bcrypt.CompareHashAndPassword([]byte(hashed), []byte(password)) == nil
}

func GenerateToken(userID, email, role string) (string, error) {
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"UserID":    userID,
		"Email":     email,
		"Role":      role,
		"ExpiresAt": jwt.NewNumericDate(time.Now().Add(24 * time.Hour)),
	})
	return token.SignedString([]byte(os.Getenv("SECRET_KEY")))
}

func parseToken(c *fiber.Ctx) (*Claims, error) {
	token := c.Get("Authorization")
	if token == "" || !strings.HasPrefix(token, "Bearer ") {
		return nil, fiber.NewError(fiber.StatusUnauthorized, "Authorization header is missing or invalid")
	}
	token = strings.TrimPrefix(token, "Bearer ")
	tok, err := jwt.Parse(token, func(token *jwt.Token) (any, error) {
		return []byte(os.Getenv("SECRET_KEY")), nil
	})
	if err != nil {
		return nil, err
	}
	claims, ok := tok.Claims.(jwt.MapClaims)
	if !ok || !tok.Valid {
		return nil, fiber.NewError(fiber.StatusUnauthorized, "Invalid token claims")
	}

	exp, ok := claims["ExpiresAt"].(float64)
	if !ok {
		return nil, fiber.NewError(fiber.StatusUnauthorized, "Invalid token expiry")
	}
	if time.Now().After(time.Unix(int64(exp), 0)) {
		return nil, fiber.NewError(fiber.StatusUnauthorized, "Token has expired")
	}

	userID, _ := claims["UserID"].(string)
	role, _ := claims["Role"].(string)
	return &Claims{UserID: userID, Role: role}, nil
}

func JWTMiddleware(c *fiber.Ctx) error {
	claims, err := parseToken(c)
	if err == nil && claims != nil {
		userId, err := uuid.Parse(claims.UserID)
		if err != nil {
			return fiber.NewError(fiber.StatusUnauthorized, "Invalid user ID in token")
		}
		c.Locals("user_id", userId)
		c.Locals("role", claims.Role)
	} else {
		c.Locals("user_id", nil)
		c.Locals("role", repository.GuestRole)
	}
	return c.Next()
}

func GetRole(c *fiber.Ctx) (string, error) {
	claims, err := parseToken(c)
	if claims == nil || err != nil {
		return repository.GuestRole, err
	}
	return claims.Role, nil
}
