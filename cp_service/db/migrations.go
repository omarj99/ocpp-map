package db

import (
	"context"
	"fmt"

	"github.com/uptrace/bun"
)

func AddCoordinatesColumns(db *bun.DB) error {
	ctx := context.Background()
	_, err := db.NewRaw(`
        ALTER TABLE charging_point
        ADD COLUMN IF NOT EXISTS latitude double precision,
        ADD COLUMN IF NOT EXISTS longitude double precision;
    `).Exec(ctx)
	return err
}

func RunMigrations(db *bun.DB) error {
	if err := AddCoordinatesColumns(db); err != nil {
		return fmt.Errorf("failed to add coordinates columns: %v", err)
	}
	return nil
}
