import type { UserRow } from "../../utils/db";

export default defineEventHandler(async (event) => {
	const body = await readBody(event);
	const username = String(body?.username ?? "").trim();
	const password = String(body?.password ?? "");

	if (!username || !password) {
		throw createError({
			statusCode: 400,
			message: "Username and password are required.",
		});
	}

	const db = getDb();
	const user = db
		.prepare("SELECT * FROM users WHERE username = ?")
		.get(username) as UserRow | undefined;

	const valid =
		user && (await verifyPassword(user.password, password));
	if (!valid || !user) {
		throw createError({
			statusCode: 401,
			message: "Invalid username or password.",
		});
	}

	const token = signToken({ sub: user.id, username: user.username });
	setCookie(event, "jwt_token", token, {
		path: "/",
		sameSite: "lax",
		maxAge: 60 * 60 * 24 * 7,
	});

	return {
		token,
		user: { username: user.username },
	};
});
