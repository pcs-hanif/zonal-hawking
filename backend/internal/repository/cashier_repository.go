package repository

import (
	"zonal-hawking/backend/internal/model"

	"gorm.io/gorm"
)

type CashierRepository interface {
	Create(user *model.User) error
	FindByID(id uint) (*model.User, error)
	FindByUsername(username string) (*model.User, error)
	FindByEmail(email string) (*model.User, error)
	Update(user *model.User) error
	UpdatePassword(id uint, hashedPassword string) error
	ToggleActive(id uint, active bool) error
	Delete(id uint) error
	List(offset, limit int, search, role string) ([]model.User, int64, error)
	ExistsByUsername(username string, excludeID uint) (bool, error)
	ExistsByEmail(email string, excludeID uint) (bool, error)
}

type cashierRepository struct {
	db *gorm.DB
}

func NewCashierRepository(db *gorm.DB) CashierRepository {
	return &cashierRepository{db: db}
}

func (r *cashierRepository) Create(user *model.User) error {
	return r.db.Create(user).Error
}

func (r *cashierRepository) FindByID(id uint) (*model.User, error) {
	var user model.User
	err := r.db.Where("id = ?", id).First(&user).Error
	if err != nil {
		return nil, err
	}
	return &user, nil
}

func (r *cashierRepository) FindByUsername(username string) (*model.User, error) {
	var user model.User
	err := r.db.Where("username = ?", username).First(&user).Error
	if err != nil {
		return nil, err
	}
	return &user, nil
}

func (r *cashierRepository) FindByEmail(email string) (*model.User, error) {
	var user model.User
	err := r.db.Where("email = ?", email).First(&user).Error
	if err != nil {
		return nil, err
	}
	return &user, nil
}

func (r *cashierRepository) Update(user *model.User) error {
	return r.db.Model(user).Updates(map[string]interface{}{
		"username":     user.Username,
		"name":         user.Name,
		"email":        user.Email,
		"role":         user.Role,
		"gender":       user.Gender,
		"phone_number": user.PhoneNumber,
		"address":      user.Address,
		"active":       user.Active,
	}).Error
}

func (r *cashierRepository) UpdatePassword(id uint, hashedPassword string) error {
	return r.db.Model(&model.User{}).Where("id = ?", id).Update("password", hashedPassword).Error
}

func (r *cashierRepository) ToggleActive(id uint, active bool) error {
	return r.db.Model(&model.User{}).Where("id = ?", id).Update("active", active).Error
}

func (r *cashierRepository) Delete(id uint) error {
	return r.db.Where("id = ?", id).Delete(&model.User{}).Error
}

func (r *cashierRepository) List(offset, limit int, search, role string) ([]model.User, int64, error) {
	var users []model.User
	var total int64

	query := r.db.Model(&model.User{})

	// Apply search filter
	if search != "" {
		searchPattern := "%" + search + "%"
		query = query.Where("username LIKE ? OR name LIKE ? OR email LIKE ? OR phone_number LIKE ?", 
			searchPattern, searchPattern, searchPattern, searchPattern)
	}

	// Apply role filter
	if role != "" && role != "all" {
		query = query.Where("role = ?", role)
	}

	// Count total
	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	// Get paginated results
	err := query.Order("created_at DESC").Offset(offset).Limit(limit).Find(&users).Error
	if err != nil {
		return nil, 0, err
	}

	return users, total, nil
}

func (r *cashierRepository) ExistsByUsername(username string, excludeID uint) (bool, error) {
	var count int64
	query := r.db.Model(&model.User{}).Where("username = ?", username)
	if excludeID > 0 {
		query = query.Where("id != ?", excludeID)
	}
	err := query.Count(&count).Error
	if err != nil {
		return false, err
	}
	return count > 0, nil
}

func (r *cashierRepository) ExistsByEmail(email string, excludeID uint) (bool, error) {
	var count int64
	query := r.db.Model(&model.User{}).Where("email = ?", email)
	if excludeID > 0 {
		query = query.Where("id != ?", excludeID)
	}
	err := query.Count(&count).Error
	if err != nil {
		return false, err
	}
	return count > 0, nil
}
