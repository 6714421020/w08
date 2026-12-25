import mysql, { Pool } from "mysql2/promise";

declare global {
  // Keep one pool during Next.js development hot reloads.
  // eslint-disable-next-line no-var
  var mysqlPool: Pool | undefined;
}

function createPool(): Pool {
  return mysql.createPool({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "projectdb",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: "utf8mb4",
    timezone: "+07:00"
  });
}

const pool = global.mysqlPool ?? createPool();
if (process.env.NODE_ENV !== "production") global.mysqlPool = pool;

export default pool;
