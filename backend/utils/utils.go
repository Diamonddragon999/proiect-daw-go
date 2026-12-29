package utils

import (
	"fmt"

	"golang.org/x/crypto/bcrypt"
)

func Check_error(err error, message string) {
	if err != nil {
		panic(message)
	}
}

func HashPassword(password string) (string, error) {
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return "", fmt.Errorf("generare hash parolă: %w", err)
	}
	return string(hash), nil
}
