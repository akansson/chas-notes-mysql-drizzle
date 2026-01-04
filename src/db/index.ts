import { createPool } from "mysql2/promise";
import { drizzle, type MySql2Database } from "drizzle-orm/mysql2";
import * as schema from "./schema";

const pool = createPool({
  host: process.env.DB_HOST!,
  user: process.env.DB_USER!,
  password: process.env.DB_PASSWORD!,
  database: process.env.DB_NAME!,
  port: Number(process.env.DB_PORT || 3306),
  connectionLimit: 10,
});

export const db = drizzle(pool, {
  schema,
  mode: "default",
}) as unknown as MySql2Database<typeof schema>;

export { schema };
export { notes } from "./schema";
