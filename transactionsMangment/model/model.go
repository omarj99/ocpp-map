package model

import (
    "time"
    "github.com/uptrace/bun"
    "fmt"
)

type Transaction struct {
    bun.BaseModel      `bun:"table:transactions"`
    ID                 int       `bun:",pk,autoincrement" json:"id"`
    ChargerID          int       `bun:"charger_id,notnull" json:"chargerId"`
    ConnectorID        int       `bun:"connector_id,notnull" json:"connectorId"`
    UserID             int       `bun:"user_id,notnull" json:"userId"`
    StartedByID        int       `bun:"started_by_id,notnull" json:"startedById"`
    EndedByID          *int      `bun:"ended_by_id" json:"endedById,omitempty"`
    StartMeterValue    float64   `bun:"start_meter_value,notnull" json:"startMeterValue"`
    LastMeterValue     *float64   `bun:"last_meter_value" json:"lastMeterValue"`
    StopMeterValue     *float64  `bun:"stop_meter_value" json:"stopMeterValue,omitempty"` // Added for clarity
    TransactionBillID  *int      `bun:"transaction_bill_id" json:"transactionBillId,omitempty"`
    Status             string    `bun:"status,notnull" json:"status"`
    SessionID          *string   `bun:"session_id" json:"sessionId,omitempty"` // OCPP session tracking
    StartTime          time.Time `bun:"start_time,notnull,default:current_timestamp" json:"startTime"`
    EndTime            *time.Time `bun:"end_time" json:"endTime,omitempty"`
    TotalEnergy        *float64  `bun:"total_energy" json:"totalEnergy,omitempty"` // Calculated field
    Currency           *string   `bun:"currency" json:"currency,omitempty"`
    Price              *float64  `bun:"price" json:"price,omitempty"`
    CreatedAt          time.Time `bun:"created_at,notnull,default:current_timestamp" json:"createdAt"`
    UpdatedAt          time.Time `bun:"updated_at,notnull,default:current_timestamp" json:"updatedAt"`
}

// Add validation methods
func (t *Transaction) Validate() error {
    if t.StartMeterValue < 0 {
        return fmt.Errorf("start meter value cannot be negative")
    }
    if t.LastMeterValue != nil && *t.LastMeterValue < t.StartMeterValue {
        return fmt.Errorf("last meter value cannot be less than start meter value")
    }
    return nil
}

// Calculate energy consumption
func (t *Transaction) GetTotalEnergy() float64 {
    if t.LastMeterValue != nil {
        return *t.LastMeterValue - t.StartMeterValue
    }
    return 0
}