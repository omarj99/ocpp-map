package main


import (
    "fmt"
    "log"
    "os"

    "github.com/gin-gonic/gin"
    "github.com/joho/godotenv"
    _ "github.com/lib/pq"  // Add this import for PostgreSQL driver
    "transactionManagement/db"
    "transactionManagement/routes"
)
func main() {
    // Load .env file
    if err := godotenv.Load(); err != nil {
        log.Fatal("Error loading .env file")
    }

    // Initialize database connection
    dbURL := fmt.Sprintf("postgres://%s:%s@%s:%s/%s?sslmode=disable",
        os.Getenv("DB_USER"),
        os.Getenv("DB_PASSWORD"),
        os.Getenv("DB_HOST"),
        os.Getenv("DB_PORT"),
        os.Getenv("DB_NAME"),
    )

    if err := db.InitDB(dbURL); err != nil {
        log.Fatal("Failed to connect to database:", err)
    }
    defer db.DB.Close()

    // Initialize Gin router
    r := gin.Default()

    // Register routes
    routes.RegisterTransactionRoutes(r)

    // Start server
    port := os.Getenv("PORT")
    if port == "" {
        port = "8082"
    }

    log.Printf("Server starting on port %s...", port)
    if err := r.Run(":" + port); err != nil {
        log.Fatal("Failed to start server:", err)
    }
}



