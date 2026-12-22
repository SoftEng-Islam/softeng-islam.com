import type { UserRow } from "../../utils/db";

export default defineEventHandler((event) => {
	const token =
		getCookie(event, "jwt_token") ??
		getHeader(event, "authorization")?.replace(/^Bearer\s+/i, "");
	if (!token) {
		throw createError({ statusCode: 401, message: "Not authenticated." });
	}

	const payload = verifyToken(token);
	if (!payload) {
		throw createError({
			statusCode: 401,
			message: "Invalid or expired token.",
		});
	}

	const user = getDb()
		.prepare("SELECT id, username FROM users WHERE id = ?")
		.get(payload.sub) as Pick<UserRow, "id" | "username"> | undefined;
	if (!user) {
		throw createError({ statusCode: 401, message: "User not found." });
	}

	return { user };
});
