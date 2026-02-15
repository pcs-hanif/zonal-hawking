package handler

import (
	"strconv"
	"zonal-hawking/backend/internal/schema"
	"zonal-hawking/backend/internal/service"
	"zonal-hawking/backend/internal/util/response"

	"github.com/gin-gonic/gin"
)

type CashierHandler struct {
	cashierService service.CashierService
}

func NewCashierHandler(cashierService service.CashierService) *CashierHandler {
	return &CashierHandler{cashierService: cashierService}
}

// ListUsers godoc
// @Summary List all users
// @Description Get paginated list of users with optional search and role filter
// @Tags Users
// @Produce json
// @Param page query int false "Page number" default(1)
// @Param limit query int false "Items per page" default(10)
// @Param search query string false "Search by username, name, email or phone"
// @Param role query string false "Filter by role (admin/kasir/all)" default(all)
// @Success 200 {object} response.Response
// @Router /admin/users [get]
func (h *CashierHandler) ListUsers(c *gin.Context) {
	var query schema.ListUsersQuery
	if err := c.ShouldBindQuery(&query); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	result, err := h.cashierService.ListUsers(&query)
	if err != nil {
		response.InternalServerError(c, err.Error())
		return
	}

	response.WithPagination(c, "Users retrieved successfully", result.Users, result.Page, result.Limit, result.Total)
}

// CreateUser godoc
// @Summary Create a new user
// @Description Create a new user (admin or kasir)
// @Tags Users
// @Accept json
// @Produce json
// @Param user body schema.CreateUserRequest true "User data"
// @Success 201 {object} response.Response
// @Router /admin/users [post]
func (h *CashierHandler) CreateUser(c *gin.Context) {
	var req schema.CreateUserRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	// Check password match
	if req.Password != req.ConfirmPassword {
		response.BadRequest(c, "passwords do not match")
		return
	}

	user, err := h.cashierService.CreateUser(&req)
	if err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	response.Created(c, "User created successfully", user)
}

// GetUser godoc
// @Summary Get user by ID
// @Description Get detailed information of a specific user
// @Tags Users
// @Produce json
// @Param id path int true "User ID"
// @Success 200 {object} response.Response
// @Router /admin/users/{id} [get]
func (h *CashierHandler) GetUser(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, "invalid id")
		return
	}

	user, err := h.cashierService.GetUserByID(uint(id))
	if err != nil {
		response.NotFound(c, "user not found")
		return
	}

	response.Success(c, "User retrieved successfully", user)
}

// UpdateUser godoc
// @Summary Update user
// @Description Update user information (without password)
// @Tags Users
// @Accept json
// @Produce json
// @Param id path int true "User ID"
// @Param user body schema.UpdateUserRequest true "Updated user data"
// @Success 200 {object} response.Response
// @Router /admin/users/{id} [put]
func (h *CashierHandler) UpdateUser(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, "invalid id")
		return
	}

	var req schema.UpdateUserRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	user, err := h.cashierService.UpdateUser(uint(id), &req)
	if err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	response.Success(c, "User updated successfully", user)
}

// UpdatePassword godoc
// @Summary Update user password
// @Description Update password for a specific user
// @Tags Users
// @Accept json
// @Produce json
// @Param id path int true "User ID"
// @Param password body schema.UpdatePasswordRequest true "New password"
// @Success 200 {object} response.Response
// @Router /admin/users/{id}/password [put]
func (h *CashierHandler) UpdatePassword(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, "invalid id")
		return
	}

	var req schema.UpdatePasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	if err := h.cashierService.UpdatePassword(uint(id), &req); err != nil {
		response.InternalServerError(c, err.Error())
		return
	}

	response.Success(c, "Password updated successfully", nil)
}

// ToggleActive godoc
// @Summary Toggle user active status
// @Description Enable or disable a user account
// @Tags Users
// @Accept json
// @Produce json
// @Param id path int true "User ID"
// @Param status body schema.ToggleActiveRequest true "Active status"
// @Success 200 {object} response.Response
// @Router /admin/users/{id}/toggle [put]
func (h *CashierHandler) ToggleActive(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, "invalid id")
		return
	}

	var req schema.ToggleActiveRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	if err := h.cashierService.ToggleActive(uint(id), req.Active); err != nil {
		response.InternalServerError(c, err.Error())
		return
	}

	if req.Active {
		response.Success(c, "User enabled successfully", nil)
	} else {
		response.Success(c, "User disabled successfully", nil)
	}
}

// DeleteUser godoc
// @Summary Delete user
// @Description Permanently delete a user account
// @Tags Users
// @Produce json
// @Param id path int true "User ID"
// @Success 200 {object} response.Response
// @Router /admin/users/{id} [delete]
func (h *CashierHandler) DeleteUser(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		response.BadRequest(c, "invalid id")
		return
	}

	if err := h.cashierService.DeleteUser(uint(id)); err != nil {
		response.InternalServerError(c, err.Error())
		return
	}

	response.Success(c, "User deleted successfully", nil)
}
