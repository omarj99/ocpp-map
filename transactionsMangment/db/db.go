package db

import (
    "context"
    "database/sql"
    "github.com/uptrace/bun"
    "github.com/uptrace/bun/dialect/pgdialect"
    _ "github.com/lib/pq"

    "transactionManagement/migrations"
)

var DB *bun.DB

func InitDB(dsn string) error {
    sqldb, err := sql.Open("postgres", dsn)
    if err != nil {
        return err
    }

    // Create a Bun DB instance with PostgreSQL dialect
    DB = bun.NewDB(sqldb, pgdialect.New())

    // Test the connection
    if err := DB.PingContext(context.Background()); err != nil {
        return err
    }

    // Run migrations
    if err := runMigrations(DB); err != nil {
        return err
    }

    return nil
}

func runMigrations(db *bun.DB) error {
    return migrations.CreateTransactionsTable(db)
}