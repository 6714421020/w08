import { NextResponse } from "next/server";
import type { ResultSetHeader } from "mysql2";
import pool from "@/lib/db";
import {
  handleApiError,
  optionalPositiveInt,
  parseBody,
  requiredString
} from "@/lib/api";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await parseBody(request);
    const firstName = requiredString(body.lct_fname, "lct_fname (ชื่ออาจารย์)");
    const lastName = requiredString(body.lct_lname, "lct_lname (นามสกุลอาจารย์)");
    const titleId = optionalPositiveInt(body.lct_ttl_id, "lct_ttl_id");

    const [result] = await pool.execute<ResultSetHeader>(
      "INSERT INTO lecturer (lct_fname, lct_lname, lct_ttl_id) VALUES (?, ?, ?)",
      [firstName, lastName, titleId]
    );

    return NextResponse.json(
      {
        success: true,
        message: "เพิ่มข้อมูล Lecturer สำเร็จ",
        data: {
          lct_id: result.insertId,
          lct_fname: firstName,
          lct_lname: lastName,
          lct_ttl_id: titleId
        }
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
