package service

import (
	"errors"
	"zonal-hawking/backend/internal/model"
	"zonal-hawking/backend/internal/repository"
	"zonal-hawking/backend/internal/schema"

	"golang.org/x/crypto/bcrypt"
)

type CashierService interface {
	CreateUser(req *schema.CreateUserRequest) (*model.User, error)
	GetUserByID(id uint) (*model.User, error)
	UpdateUser(id uint, req *schema.UpdateUserRequest) (*model.User, error)
	UpdatePassword(id uint, req *schema.UpdatePasswordRequest) error
	ToggleActive(id uint, active bool) error
	DeleteUser(id uint) error
	ListUsers(query *schema.ListUsersQuery) (*UserListResponse, error)
}

type UserListResponse struct {
	Users []model.User `json:"users"`
	Page  int          `json:"page"`
	Limit int          `json:"limit"`
	Total int64        `json:"total"`
	Pages int          `json:"pages"`
}

type cashierService struct {
	cashierRepo repository.CashierRepository
}

func NewCashierService(cashierRepo repository.CashierRepository) CashierService {
	return &cashierService{cashierRepo: cashierRepo}
}

func (s *cashierService) CreateUser(req *schema.CreateUserRequest) (*model.User, error) {
	// Check if username already exists
	exists, err := s.cashierRepo.ExistsByUsername(req.Username, 0)
	if err != nil {
		return nil, err
	}
	if exists {
		return nil, errors.New("username already exists")
	}

	// Check if email already exists
	exists, err = s.cashierRepo.ExistsByEmail(req.Email, 0)
	if err != nil {
		return nil, err
	}
	if exists {
		return nil, errors.New("email already exists")
	}

	// Hash password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}

	// Create user
	user := &model.User{
		Username:    req.Username,
		Name:        req.Name,
		Email:       req.Email,
		Password:    string(hashedPassword),
		Role:        req.Role,
		Gender:      req.Gender,
		PhoneNumber: req.PhoneNumber,
		Address:     req.Address,
		Active:      true,
	}

	if err := s.cashierRepo.Create(user); err != nil {
		return nil, err
	}

	return user, nil
}

func (s *cashierService) GetUserByID(id uint) (*model.User, error) {
	return s.cashierRepo.FindByID(id)
}

func (s *cashierService) UpdateUser(id uint, req *schema.UpdateUserRequest) (*model.User, error) {
	// Get existing user
	user, err := s.cashierRepo.FindByID(id)
	if err != nil {
		return nil, errors.New("user not found")
	}

	// Check if username changed and already exists
	if req.Username != "" && req.Username != user.Username {
		exists, err := s.cashierRepo.ExistsByUsername(req.Username, id)
		if err != nil {
			return nil, err
		}
		if exists {
			return nil, errors.New("username already exists")
		}
		user.Username = req.Username
	}

	// Check if email changed and already exists
	if req.Email != "" && req.Email != user.Email {
		exists, err := s.cashierRepo.ExistsByEmail(req.Email, id)
		if err != nil {
			return nil, err
		}
		if exists {
			return nil, errors.New("email already exists")
		}
		user.Email = req.Email
	}

	user.Name = req.Name
	user.Role = req.Role
	user.Gender = req.Gender
	user.PhoneNumber = req.PhoneNumber
	user.Address = req.Address
	user.Active = req.Active

	if err := s.cashierRepo.Update(user); err != nil {
		return nil, err
	}

	return user, nil
}

func (s *cashierService) UpdatePassword(id uint, req *schema.UpdatePasswordRequest) error {
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.NewPassword), bcrypt.DefaultCost)
	if err != nil {
		return err
	}

	return s.cashierRepo.UpdatePassword(id, string(hashedPassword))
}

func (s *cashierService) ToggleActive(id uint, active bool) error {
	return s.cashierRepo.ToggleActive(id, active)
}

func (s *cashierService) DeleteUser(id uint) error {
	return s.cashierRepo.Delete(id)
}

func (s *cashierService) ListUsers(query *schema.ListUsersQuery) (*UserListResponse, error) {
	if query.Page < 1 {
		query.Page = 1
	}
	if query.Limit < 1 || query.Limit > 100 {
		query.Limit = 10
	}

	offset := (query.Page - 1) * query.Limit

	users, total, err := s.cashierRepo.List(offset, query.Limit, query.Search, query.Role)
	if err != nil {
		return nil, err
	}

	pages := int(total) / query.Limit
	if int(total)%query.Limit > 0 {
		pages++
	}

	return &UserListResponse{
		Users: users,
		Page:  query.Page,
		Limit: query.Limit,
		Total: total,
		Pages: pages,
	}, nil
}
