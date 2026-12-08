export const PROFILE_KEY = "fmi-lib:profile";

export function readProfile(): { name: string; email: string } {
	try {
		return { name: "", email: "", ...JSON.parse(localStorage.getItem(PROFILE_KEY) ?? "{}") };
	} catch {
		return { name: "", email: "" };
	}
}
