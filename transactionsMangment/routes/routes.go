package routes

import (
    "github.com/gin-gonic/gin"
    "transactionManagement/controller"
    "transactionManagement/service"
)

func RegisterTransactionRoutes(r *gin.Engine) {
    // Initialize service and controller
    transactionService := service.NewTransactionService()
    transactionController := controller.NewTransactionController(transactionService)

    // Group routes
    api := r.Group("/api")
    {
        transactions := api.Group("/transactions")
        {
            transactions.POST("", transactionController.CreateTransaction)
            transactions.GET("", transactionController.GetTransactions)
            transactions.GET("/:id", transactionController.GetTransactionByID)
            transactions.PUT("/:id", transactionController.UpdateTransaction)
            transactions.DELETE("/:id", transactionController.DeleteTransaction)
        }
    }
}