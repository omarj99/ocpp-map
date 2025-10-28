package service

import (
    "context"
    "time"
    "errors"
    "transactionManagement/db"
    "transactionManagement/model"
)

// TransactionService handles business logic for transactions
type TransactionService struct{}

// NewTransactionService creates a new transaction service instance
func NewTransactionService() *TransactionService {
    return &TransactionService{}
}

// CreateTransaction creates a new charging transaction
func (s *TransactionService) CreateTransaction(ctx context.Context, transaction *model.Transaction) error {
    transaction.CreatedAt = time.Now()
    transaction.UpdatedAt = time.Now()
    transaction.StartTime = time.Now()
    transaction.Status = "STARTED"
    
    _, err := db.DB.NewInsert().Model(transaction).Exec(ctx)
    return err
}

// GetTransactions retrieves all transactions with pagination
func (s *TransactionService) GetTransactions(ctx context.Context) ([]model.Transaction, error) {
    var transactions []model.Transaction
    err := db.DB.NewSelect().
        Model(&transactions).
        Order("created_at DESC").
        Scan(ctx)
    return transactions, err
}

// GetTransactionByID retrieves a single transaction by its ID
func (s *TransactionService) GetTransactionByID(ctx context.Context, id int) (*model.Transaction, error) {
    transaction := new(model.Transaction)
    err := db.DB.NewSelect().
        Model(transaction).
        Where("id = ?", id).
        Scan(ctx)
    
    if err != nil {
        return nil, errors.New("transaction not found")
    }
    return transaction, nil
}

// UpdateTransaction updates an existing transaction
func (s *TransactionService) UpdateTransaction(ctx context.Context, id int, transaction *model.Transaction) error {
    transaction.UpdatedAt = time.Now()
    
    result, err := db.DB.NewUpdate().
        Model(transaction).
        Where("id = ?", id).
        Exec(ctx)
    
    if err != nil {
        return err
    }
    
    rowsAffected, err := result.RowsAffected()
    if err != nil {
        return err
    }
    
    if rowsAffected == 0 {
        return errors.New("transaction not found")
    }
    
    return nil
}

// DeleteTransaction removes a transaction by its ID
func (s *TransactionService) DeleteTransaction(ctx context.Context, id int) error {
    result, err := db.DB.NewDelete().
        Model((*model.Transaction)(nil)).
        Where("id = ?", id).
        Exec(ctx)
    
    if err != nil {
        return err
    }
    
    rowsAffected, err := result.RowsAffected()
    if err != nil {
        return err
    }
    
    if rowsAffected == 0 {
        return errors.New("transaction not found")
    }
    
    return nil
}