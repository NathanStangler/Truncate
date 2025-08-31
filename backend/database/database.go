package database

import (
	"database/sql"
	"fmt"
	"log"
	"os"

	_ "github.com/lib/pq"
)

var DB *sql.DB

func LoadDatabase() {
	connectionString := fmt.Sprintf(
		"postgres://%s:%s@%s:%s/%s?sslmode=disable",
		os.Getenv("DB_USER"),
		os.Getenv("DB_PASSWORD"),
		os.Getenv("DB_HOST"),
		os.Getenv("DB_PORT"),
		os.Getenv("DB_NAME"),
	)

	var err error
	DB, err = sql.Open("postgres", connectionString)
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	tables := map[string]string{
		"users": `CREATE TABLE IF NOT EXISTS users (
					   id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
					   email VARCHAR(255) UNIQUE NOT NULL,
					   password VARCHAR(255) NOT NULL,
					   role VARCHAR(25) DEFAULT 'user' NOT NULL,
					   banned BOOLEAN DEFAULT FALSE
			   )`,
		"urls": `CREATE TABLE IF NOT EXISTS urls (
					   id SERIAL PRIMARY KEY,
					   user_id UUID NOT NULL,
					   short VARCHAR(25) NOT NULL,
					   original TEXT NOT NULL,
					   created TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
					   FOREIGN KEY (user_id) REFERENCES users(id)
			   )`,
		"visits": `CREATE TABLE IF NOT EXISTS visits (
					   id SERIAL PRIMARY KEY,
					   url_id INT NOT NULL,
					   timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
					   referrer TEXT NULL,
					   bot BOOLEAN DEFAULT FALSE,
					   platform VARCHAR(100) NULL,
					   os VARCHAR(100) NULL,
					   engine VARCHAR(100) NULL,
					   browser VARCHAR(100) NULL,
					   ip VARCHAR(45) NULL,
					   continent VARCHAR(50) NULL,
					   country VARCHAR(50) NULL,
					   region_name VARCHAR(50) NULL,
					   city VARCHAR(50) NULL,
					   zip VARCHAR(20) NULL,
					   lat DOUBLE PRECISION NULL,
					   lon DOUBLE PRECISION NULL,
					   timezone VARCHAR(50) NULL,
					   isp VARCHAR(100) NULL,
					   FOREIGN KEY (url_id) REFERENCES urls(id)
			   )`,
	}

	for name, statement := range tables {
		if _, err := DB.Exec(statement); err != nil {
			log.Fatalf("Failed to create %s table: %v", name, err)
		}
	}

	log.Println("Database connected")
}
