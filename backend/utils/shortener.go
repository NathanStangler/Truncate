package utils

import (
	"crypto/rand"
	"encoding/base64"
)

func ShortenURL(original string) string {
	randomBytes := make([]byte, 6)
	rand.Read(randomBytes)
	short := base64.URLEncoding.EncodeToString(randomBytes)[:8]
	return short
}
