package enums

type TransactionStatus string

const (
    TransactionStatusActive    TransactionStatus = "active"
    TransactionStatusCompleted TransactionStatus = "completed"
    TransactionStatusFailed    TransactionStatus= "failed"
    TransactionStatusStopped   TransactionStatus= "stopped"
)