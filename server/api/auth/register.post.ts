export default defineEventHandler(async (event) => {
	const body = await readBody(event);
	const username = String(body?.username ?? "").trim();
	const password = String(body?.password ?? "");

	if (username.length < 3) {
		throw createError({
			statusCode: 400,
			message: "Username must be at least 3 characters.",
		});
	}
	if (password.length < 6) {
		throw createError({
			statusCode: 400,
			message: "Password must be at least 6 characters.",
		});
	}

	const db = getDb();
	const existing = db
		.prepare("SELECT id FROM users WHERE username = ?")
		.get(username);
	if (existing) {
		throw createError({
			statusCode: 409,
			message: "Username is already taken.",
		});
	}

	const passwordHash = await hashPassword(password);
	db.prepare("INSERT INTO users (username, password) VALUES (?, ?)").run(
		username,
		passwordHash,
	);

	setResponseStatus(event, 201);
	return {
		message: "User created successfully",
		user: { username },
	};
});
