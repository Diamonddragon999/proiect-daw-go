package utils

import "strings"

var diacritics = strings.NewReplacer(
	"ă", "a", "â", "a", "î", "i", "ș", "s", "ş", "s", "ț", "t", "ţ", "t",
)

// Slugify lowercases text, transliterates Romanian diacritics and joins its ASCII letter and digit runs with hyphens.
func Slugify(text string) string {
	var builder strings.Builder
	pending_hyphen := false
	for _, r := range diacritics.Replace(strings.ToLower(text)) {
		if (r >= 'a' && r <= 'z') || (r >= '0' && r <= '9') {
			if pending_hyphen && builder.Len() > 0 {
				builder.WriteByte('-')
			}
			pending_hyphen = false
			builder.WriteRune(r)
		} else {
			pending_hyphen = true
		}
	}
	return builder.String()
}
