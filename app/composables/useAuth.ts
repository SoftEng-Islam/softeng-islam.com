export interface AuthUser {
	username: string;
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
	try {
		const part = token.split(".")[1];
		if (!part) return null;
		const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
		return JSON.parse(atob(base64));
	} catch {
		return null;
	}
}

export const useAuth = () => {
	const token = useCookie<string | null>("jwt_token", {
		path: "/",
		sameSite: "lax",
		maxAge: 60 * 60 * 24 * 7,
	});

	const user = computed<AuthUser | null>(() => {
		if (!token.value) return null;
		const payload = decodeJwtPayload(token.value);
		if (!payload || typeof payload.username !== "string") return null;
		if (
			typeof payload.exp === "number" &&
			payload.exp * 1000 <= Date.now()
		) {
			return null;
		}
		return { username: payload.username };
	});

	const isAuthenticated = computed(() => user.value !== null);

	const logout = () => {
		token.value = null;
	};

	return { token, user, isAuthenticated, logout };
};
