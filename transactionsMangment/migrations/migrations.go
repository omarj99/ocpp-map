package migrations

import (
    "context"
    "time"
    "github.com/uptrace/bun"
	
	
)

func CreateTransactionsTable(db *bun.DB) error {
    ctx := context.Background()
    _, err := db.NewCreateTable().
        Model((*Transaction)(nil)).
        IfNotExists().
        ForeignKey(`("user_id") REFERENCES users ("id") ON DELETE CASCADE`).
        ForeignKey(`("charger_id") REFERENCES charging_point ("id") ON DELETE CASCADE`).
        Exec(ctx)
    
    return err
}

type Transaction struct {
    bun.BaseModel      `bun:"table:transactions"`
    ID                 int       `bun:",pk,autoincrement" json:"id"`
    ChargerID          int    `bun:"charger_id,notnull" json:"chargerId"`
    ConnectorID        int       `bun:"connector_id,notnull" json:"connectorId"`
    UserID             int       `bun:"user_id,notnull" json:"userId"`
    StartedByID        int       `bun:"started_by_id,notnull" json:"startedById"`
    EndedByID          *int      `bun:"ended_by_id" json:"endedById,omitempty"`
    StartMeterValue    float64   `bun:"start_meter_value,notnull" json:"startMeterValue"`
    LastMeterValue     float64   `bun:"last_meter_value" json:"lastMeterValue"`
    TransactionBillID  *int      `bun:"transaction_bill_id" json:"transactionBillId,omitempty"`
    Status             string    `bun:"status,notnull" json:"status"`
    StartTime          time.Time `bun:"start_time,notnull,default:current_timestamp" json:"startTime"`
    EndTime           *time.Time `bun:"end_time" json:"endTime,omitempty"`
    CreatedAt         time.Time  `bun:"created_at,notnull,default:current_timestamp" json:"createdAt"`
    UpdatedAt         time.Time  `bun:"updated_at,notnull,default:current_timestamp" json:"updatedAt"`
}