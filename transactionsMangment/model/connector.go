package model

import (
	"time"
    "github.com/uptrace/bun" )

type Connector struct {
    bun.BaseModel `bun:"table:connectors" json:"-"`
    
    ID          int64   `bun:",pk,autoincrement" json:"id"`
    ChargingPointID int64 `bun:"charging_point_id,notnull" json:"charging_point_id"`
    ConnectorID int     `bun:"connector_id,notnull" json:"connector_id"` // Numéro du connecteur sur ce point de charge
    Type        string  `json:"type" binding:"required"` // CCS, CHAdeMO, Type 2, etc.
    Power       string  `json:"power" binding:"required"`
    Status      string  `json:"status" binding:"required"`
    Available   bool    `json:"available"`
    
    CreatedAt time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"created_at"`
    UpdatedAt time.Time `bun:",nullzero,notnull,default:current_timestamp" json:"updated_at"`
}