import { NextResponse } from "next/server";
import type { ResultSetHeader } from "mysql2";
import pool from "@/lib/db";
import {
  handleApiError,
  optionalPositiveInt,
  parseBody,
  requiredPositiveInt,
  requiredString
} from "@/lib/api";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await parseBody(request);
    const stdId = requiredPositiveInt(body.std_id, "std_id (รหัสนักศึกษา)");
    const stdSid = requiredString(body.std_sid, "std_sid (เลขประจำตัวนักศึกษา)");
    const firstName = requiredString(body.std_fname, "std_fname (ชื่อ)");
    const lastName = requiredString(body.std_lname, "std_lname (นามสกุล)");
    const titleId = optionalPositiveInt(body.std_ttl_id, "std_ttl_id");
    const programId = optionalPositiveInt(body.std_prg_id, "std_prg_id");

    await pool.execute<ResultSetHeader>(
      `INSERT INTO student
        (std_id, std_sid, std_fname, std_lname, std_ttl_id, std_prg_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [stdId, stdSid, firstName, lastName, titleId, programId]
    );

    return NextResponse.json(
      {
        success: true,
        message: "เพิ่มข้อมูล Student สำเร็จ",
        data: {
          std_id: stdId,
          std_sid: stdSid,
          std_fname: firstName,
          std_lname: lastName,
          std_ttl_id: titleId,
          std_prg_id: programId
        }
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
