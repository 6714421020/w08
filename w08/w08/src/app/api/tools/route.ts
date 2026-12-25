import { NextResponse } from "next/server";
import type { ResultSetHeader } from "mysql2";
import pool from "@/lib/db";
import { handleApiError, parseBody, requiredString } from "@/lib/api";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await parseBody(request);
    const tlsName = requiredString(body.tls_name, "tls_name (ชื่อเครื่องมือ)");

    const [result] = await pool.execute<ResultSetHeader>(
      "INSERT INTO tools (tls_name) VALUES (?)",
      [tlsName]
    );

    return NextResponse.json(
      {
        success: true,
        message: "เพิ่มข้อมูล Tools สำเร็จ",
        data: { tls_id: result.insertId, tls_name: tlsName }
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
