package services

import (
	"errors"
	"fmt"

	"EduSoft/database"
	"EduSoft/models"
)

var (
	ErrRoleNotFound = errors.New("role not found")
)

// GetPermissionsByUserID returns distinct permission codes for a user via user_roles.
func GetPermissionsByUserID(userID uint) ([]string, error) {
	var codes []string
	err := database.DB.Table("permissions").
		Select("DISTINCT permissions.code").
		Joins("JOIN role_permissions ON role_permissions.permission_id = permissions.id").
		Joins("JOIN user_roles ON user_roles.role_id = role_permissions.role_id").
		Where("user_roles.user_id = ?", userID).
		Pluck("permissions.code", &codes).Error
	if err != nil {
		return nil, err
	}
	if codes == nil {
		codes = []string{}
	}
	return codes, nil
}

// UserHasPermission checks whether the user has the given permission code.
// SuperAdmin always returns true.
func UserHasPermission(userID uint, code string) (bool, error) {
	var roleCode string
	err := database.DB.Table("roles").
		Select("roles.code").
		Joins("JOIN user_roles ON user_roles.role_id = roles.id").
		Where("user_roles.user_id = ? AND roles.code = ?", userID, "SuperAdmin").
		Limit(1).
		Pluck("roles.code", &roleCode).Error
	if err != nil {
		return false, err
	}
	if roleCode == "SuperAdmin" {
		return true, nil
	}

	var count int64
	err = database.DB.Table("permissions").
		Joins("JOIN role_permissions ON role_permissions.permission_id = permissions.id").
		Joins("JOIN user_roles ON user_roles.role_id = role_permissions.role_id").
		Where("user_roles.user_id = ? AND permissions.code = ?", userID, code).
		Count(&count).Error
	if err != nil {
		return false, err
	}
	return count > 0, nil
}

// AssignRole replaces the user's roles with a single role by code and syncs users.role.
func AssignRole(userID uint, roleCode string) error {
	var role models.Role
	if err := database.DB.Where("code = ?", roleCode).First(&role).Error; err != nil {
		return ErrRoleNotFound
	}

	tx := database.DB.Begin()
	if tx.Error != nil {
		return tx.Error
	}

	if err := tx.Where("user_id = ?", userID).Delete(&models.UserRole{}).Error; err != nil {
		tx.Rollback()
		return err
	}

	userRole := models.UserRole{UserID: userID, RoleID: role.ID}
	if err := tx.Create(&userRole).Error; err != nil {
		tx.Rollback()
		return err
	}

	if err := tx.Model(&models.User{}).Where("id = ?", userID).Update("role", roleCode).Error; err != nil {
		tx.Rollback()
		return err
	}

	return tx.Commit().Error
}

// IsPublicRegisterRole returns true if the role may be chosen during public registration.
func IsPublicRegisterRole(roleCode string) bool {
	switch roleCode {
	case "Student", "Teacher", "Parent":
		return true
	default:
		return false
	}
}

// EnsureRoleExists checks that a role code exists in the roles table.
func EnsureRoleExists(roleCode string) error {
	var role models.Role
	if err := database.DB.Where("code = ?", roleCode).First(&role).Error; err != nil {
		return fmt.Errorf("%w: %s", ErrRoleNotFound, roleCode)
	}
	return nil
}
