package controller

import (
    "net/http"
    "strconv"
    "github.com/gin-gonic/gin"
    "transactionManagement/service"
    "transactionManagement/model"
)

type TransactionController struct {
    service *service.TransactionService
}

func NewTransactionController(service *service.TransactionService) *TransactionController {
    return &TransactionController{
        service: service,
    }
}

// CreateTransaction handles POST /api/transactions
func (tc *TransactionController) CreateTransaction(c *gin.Context) {
    var input model.Transaction
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    if err := tc.service.CreateTransaction(c.Request.Context(), &input); err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create transaction"})
        return
    }

    c.JSON(http.StatusCreated, input)
}

// GetTransactions handles GET /api/transactions
func (tc *TransactionController) GetTransactions(c *gin.Context) {
    transactions, err := tc.service.GetTransactions(c.Request.Context())
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch transactions"})
        return
    }
    c.JSON(http.StatusOK, transactions)
}

// GetTransactionByID handles GET /api/transactions/:id
func (tc *TransactionController) GetTransactionByID(c *gin.Context) {
    id, err := strconv.Atoi(c.Param("id"))
    if err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
        return
    }

    transaction, err := tc.service.GetTransactionByID(c.Request.Context(), id)
    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Transaction not found"})
        return
    }
    c.JSON(http.StatusOK, transaction)
}

// UpdateTransaction handles PUT /api/transactions/:id
func (tc *TransactionController) UpdateTransaction(c *gin.Context) {
    id, err := strconv.Atoi(c.Param("id"))
    if err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
        return
    }

    var input model.Transaction
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    if err := tc.service.UpdateTransaction(c.Request.Context(), id, &input); err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update transaction"})
        return
    }
    c.JSON(http.StatusOK, input)
}

// DeleteTransaction handles DELETE /api/transactions/:id
func (tc *TransactionController) DeleteTransaction(c *gin.Context) {
    id, err := strconv.Atoi(c.Param("id"))
    if err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID format"})
        return
    }

    if err := tc.service.DeleteTransaction(c.Request.Context(), id); err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete transaction"})
        return
    }
    c.JSON(http.StatusOK, gin.H{"message": "Transaction deleted successfully"})
}