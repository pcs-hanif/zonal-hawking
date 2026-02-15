package handler

import (
	"os"
	"zonal-hawking/backend/internal/model"
	"zonal-hawking/backend/internal/service"
	"zonal-hawking/backend/internal/util"
	"zonal-hawking/backend/internal/util/response"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

type AuthHandler struct {
	authService service.AuthService
}

func NewAuthHandler(authService service.AuthService) *AuthHandler {
	return &AuthHandler{authService: authService}
}

// LoginRequest represents login credentials
type LoginRequest struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

// RefreshTokenRequest represents refresh token request
type RefreshTokenRequest struct {
	RefreshToken string `json:"refresh_token" binding:"required"`
}

// TokenResponse represents token response
type TokenResponse struct {
	AccessToken  string     `json:"access_token"`
	RefreshToken string     `json:"refresh_token"`
	ExpiresIn    int        `json:"expires_in"`
	User         model.User `json:"user"`
}

// AdminLogin handles admin login
func (h *AuthHandler) AdminLogin(c *gin.Context) {
	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	// Authenticate user
	user, err := h.authService.Authenticate(req.Username, req.Password)
	if err != nil {
		response.Unauthorized(c, "invalid credentials")
		return
	}

	// Check if user is admin
	if user.Role != "admin" {
		response.Forbidden(c, "admin access required")
		return
	}

	// Generate tokens
	accessToken, err := util.GenerateAccessToken(user.ID, user.Role)
	if err != nil {
		response.InternalServerError(c, "failed to generate access token")
		return
	}

	refreshToken, err := util.GenerateRefreshToken(user.ID)
	if err != nil {
		response.InternalServerError(c, "failed to generate refresh token")
		return
	}

	response.Success(c, "Login successful", TokenResponse{
		AccessToken:  accessToken,
		RefreshToken: refreshToken,
		ExpiresIn:    900, // 15 minutes
		User:         *user,
	})
}

// Register handles user registration
func (h *AuthHandler) Register(c *gin.Context) {
	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	user, err := h.authService.Register(req.Username, req.Password)
	if err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	response.Created(c, "User registered successfully", user)
}

// RefreshToken handles token refresh
func (h *AuthHandler) RefreshToken(c *gin.Context) {
	var req RefreshTokenRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	// Parse refresh token
	token, err := jwt.Parse(req.RefreshToken, func(token *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("REFRESH_SECRET")), nil
	})

	if err != nil || !token.Valid {
		response.Unauthorized(c, "invalid refresh token")
		return
	}

	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		response.Unauthorized(c, "invalid token claims")
		return
	}

	userID := uint(claims["user_id"].(float64))

	// Get user
	user, err := h.authService.GetUserByID(userID)
	if err != nil {
		response.Unauthorized(c, "user not found")
		return
	}

	// Generate new tokens
	newAccessToken, err := util.GenerateAccessToken(user.ID, user.Role)
	if err != nil {
		response.InternalServerError(c, "failed to generate access token")
		return
	}

	newRefreshToken, err := util.GenerateRefreshToken(user.ID)
	if err != nil {
		response.InternalServerError(c, "failed to generate refresh token")
		return
	}

	response.Success(c, "Token refreshed successfully", TokenResponse{
		AccessToken:  newAccessToken,
		RefreshToken: newRefreshToken,
		ExpiresIn:    900,
		User:         *user,
	})
}
