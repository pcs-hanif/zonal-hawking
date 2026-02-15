package schema

// CreateUserRequest represents the request body for creating a user
type CreateUserRequest struct {
	Username        string `json:"username" binding:"required"`
	Name            string `json:"name" binding:"required"`
	Email           string `json:"email" binding:"required,email"`
	Password        string `json:"password" binding:"required,min=6"`
	ConfirmPassword string `json:"confirm_password" binding:"required"`
	Role            string `json:"role" binding:"required,oneof=admin kasir"`
	Gender          string `json:"gender" binding:"required,oneof=male female"`
	PhoneNumber     string `json:"phone_number" binding:"required"`
	Address         string `json:"address" binding:"required"`
}

// UpdateUserRequest represents the request body for updating a user
type UpdateUserRequest struct {
	Username    string `json:"username" binding:"required"`
	Name        string `json:"name" binding:"required"`
	Email       string `json:"email" binding:"required,email"`
	Role        string `json:"role" binding:"required,oneof=admin kasir"`
	Gender      string `json:"gender" binding:"required,oneof=male female"`
	PhoneNumber string `json:"phone_number" binding:"required"`
	Address     string `json:"address" binding:"required"`
	Active      bool   `json:"active"`
}

// UpdatePasswordRequest represents the request body for updating password
type UpdatePasswordRequest struct {
	NewPassword string `json:"new_password" binding:"required,min=6"`
}

// ToggleActiveRequest represents the request body for toggling active status
type ToggleActiveRequest struct {
	Active bool `json:"active"`
}

// ListUsersQuery represents the query parameters for listing users
type ListUsersQuery struct {
	Page   int    `form:"page,default=1"`
	Limit  int    `form:"limit,default=10"`
	Search string `form:"search"`
	Role   string `form:"role,default=all"`
}
