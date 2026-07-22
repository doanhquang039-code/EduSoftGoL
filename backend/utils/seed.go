package utils

import (
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"strconv"

	"EduSoft/database"
	"EduSoft/models"
)

type ProvinceAPI struct {
	Name      string        `json:"name"`
	Code      int           `json:"code"`
	Districts []DistrictAPI `json:"districts"`
}

type DistrictAPI struct {
	Name string `json:"name"`
	Code int    `json:"code"`
}

// SeedProvincesAndDistricts fetches data from Open API and populates the DB if empty
func SeedProvincesAndDistricts() {
	var count int64
	database.DB.Model(&models.Province{}).Count(&count)

	if count > 0 {
		log.Println("Provinces data already exists. Skipping seed.")
		return
	}

	log.Println("Fetching administrative data from provinces.open-api.vn...")
	resp, err := http.Get("https://provinces.open-api.vn/api/?depth=2")
	if err != nil {
		log.Printf("Failed to fetch provinces API: %v\n", err)
		return
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		log.Printf("Failed to read API response: %v\n", err)
		return
	}

	var provincesData []ProvinceAPI
	if err := json.Unmarshal(body, &provincesData); err != nil {
		log.Printf("Failed to unmarshal API response: %v\n", err)
		return
	}

	log.Printf("Found %d provinces. Inserting into database...\n", len(provincesData))

	for _, p := range provincesData {
		province := models.Province{
			Name: p.Name,
			Code: strconv.Itoa(p.Code),
		}
		
		if err := database.DB.Create(&province).Error; err != nil {
			log.Printf("Failed to insert province %s: %v\n", p.Name, err)
			continue
		}

		var districts []models.District
		for _, d := range p.Districts {
			districts = append(districts, models.District{
				Name:       d.Name,
				Code:       strconv.Itoa(d.Code),
				ProvinceID: province.ID,
			})
		}
		
		if len(districts) > 0 {
			if err := database.DB.Create(&districts).Error; err != nil {
				log.Printf("Failed to insert districts for province %s: %v\n", p.Name, err)
			}
		}
	}

	fmt.Println("Administrative boundaries (Provinces/Districts) successfully seeded from API!")
}
