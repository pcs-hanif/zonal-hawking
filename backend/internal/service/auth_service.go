package service

import (
	"errors"
	"zonal-hawking/backend/internal/model"
	"zonal-hawking/backend/internal/repository"
	"zonal-hawking/backend/internal/util"

	"golang.org/x/crypto/bcrypt"
)

type AuthService interface {
	Login(username, password string, requiredRole string) (*model.User, string, string, error)
	Authenticate(username, password string) (*model.User, error)
	GetUserByID(id uint) (*model.User, error)
	Register(username, password string) (*model.User, error)
}

type authService struct {
	userRepo repository.UserRepository
}

func NewAuthService(userRepo repository.UserRepository) AuthService {
	return &authService{userRepo: userRepo}
}

func (s *authService) Login(username, password string, requiredRole string) (*model.User, string, string, error) {
	user, err := s.userRepo.FindByUsername(username)
	if err != nil {
		return nil, "", "", errors.New("invalid credentials")
	}

	if requiredRole != "" && user.Role != requiredRole {
		return nil, "", "", errors.New("access denied: incorrect role")
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(password)); err != nil {
		return nil, "", "", errors.New("invalid credentials")
	}

	accessToken, refreshToken, err := util.GenerateTokens(user.ID, user.Role)
	if err != nil {
		return nil, "", "", err
	}

	return user, accessToken, refreshToken, nil
}

func (s *authService) Authenticate(username, password string) (*model.User, error) {
	user, err := s.userRepo.FindByUsername(username)
	if err != nil {
		return nil, errors.New("invalid credentials")
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(password)); err != nil {
		return nil, errors.New("invalid credentials")
	}

	return user, nil
}

func (s *authService) GetUserByID(id uint) (*model.User, error) {
	return s.userRepo.FindByID(id)
}

func (s *authService) Register(username, password string) (*model.User, error) {
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}

	user := &model.User{
		Username: username,
		Password: string(hashedPassword),
		Role:     "kasir",
		Active:   true,
	}
	
	if err := s.userRepo.Create(user); err != nil {
		return nil, err
	}
	
	return user, nil
}
