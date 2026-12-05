package utils

func Check_error(err error, message string) {
	if err != nil {
		panic(message)
	}
}
