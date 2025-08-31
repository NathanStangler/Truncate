package utils

import (
	"encoding/json"
	"net/http"

	"github.com/nathanstangler/truncate/models"
)

func GetLocation(ip string) (*models.Geolocation, error) {
	resp, err := http.Get("http://ip-api.com/json/" + ip + "?fields=continent,country,regionName,city,zip,lat,lon,timezone,isp")
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	var geo models.Geolocation
	if err := json.NewDecoder(resp.Body).Decode(&geo); err != nil {
		return nil, err
	}

	return &geo, nil
}
