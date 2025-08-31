package utils

import (
	"github.com/mssola/useragent"
)

func ParseUserAgent(userAgent string) (bool, string, string, string, string) {
	ua := useragent.New(userAgent)
	if ua == nil {
		return false, "", "", "", ""
	}
	bot := ua.Bot()
	platform := ua.Platform()
	os := ua.OS()
	engine, _ := ua.Engine()
	browser, _ := ua.Browser()
	return bot, platform, os, engine, browser
}

func NilIfEmpty(s string) any {
	if s == "" {
		return nil
	}
	return s
}
