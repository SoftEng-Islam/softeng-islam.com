import argon2 from "argon2";
import jwt from "jsonwebtoken";

export interface TokenPayload {
	sub: number;
	username: string;
}

export function hashPassword(password: string) {
	return argon2.hash(password);
}

export function verifyPassword(hash: string, password: string) {
	return argon2.verify(hash, password);
}

export function signToken(payload: TokenPayload) {
	const { jwtPrivateKey } = useRuntimeConfig();
	return jwt.sign(payload, jwtPrivateKey, { expiresIn: "7d" });
}

export function verifyToken(token: string): TokenPayload | null {
	try {
		const { jwtPrivateKey } = useRuntimeConfig();
		return jwt.verify(token, jwtPrivateKey) as unknown as TokenPayload;
	} catch {
		return null;
	}
}
