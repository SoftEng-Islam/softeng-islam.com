import Database from "better-sqlite3";
import { resolve } from "node:path";

export interface UserRow {
	id: number;
	username: string;
	password: string;
}

let db: Database.Database | null = null;

export function getDb() {
	if (!db) {
		const { databaseUrl } = useRuntimeConfig();
		db = new Database(
			resolve(process.cwd(), databaseUrl || "./db.sqlite"),
		);
		db.pragma("journal_mode = WAL");
	}
	return db;
}
