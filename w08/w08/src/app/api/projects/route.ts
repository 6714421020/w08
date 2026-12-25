import { NextResponse } from "next/server";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { PoolConnection } from "mysql2/promise";
import pool from "@/lib/db";
import {
  handleApiError,
  optionalIdArray,
  optionalPositiveInt,
  optionalString,
  parseBody,
  requiredString
} from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ProjectRow extends RowDataPacket {
  prj_id: number;
  prj_name_th: string | null;
  prj_name_en: string | null;
  prj_stt_id: number | null;
  status_name: string | null;
  prj_ppt_id: number | null;
  project_type_name: string | null;
  prj_lct_id: number | null;
  supervisor_name: string | null;
}

interface StudentRow extends RowDataPacket {
  prj_id: number;
  std_id: number;
  std_sid: string;
  std_fname: string;
  std_lname: string;
  program_name: string | null;
}

interface ToolRow extends RowDataPacket {
  prj_id: number;
  tls_id: number;
  tls_name: string | null;
}

interface LecturerRow extends RowDataPacket {
  prj_id: number;
  lct_id: number;
  lecturer_name: string;
}

// POST /api/projects : create a project and its optional related records.
export async function POST(request: Request) {
  let connection: PoolConnection | null = null;
  try {
    connection = await pool.getConnection();
    const body = await parseBody(request);
    const projectNameTh = requiredString(body.prj_name_th, "prj_name_th (ชื่อโครงงานภาษาไทย)");
    const projectNameEn = optionalString(body.prj_name_en, "prj_name_en");
    const statusId = optionalPositiveInt(body.prj_stt_id, "prj_stt_id");
    const projectTypeId = optionalPositiveInt(body.prj_ppt_id, "prj_ppt_id");
    const supervisorId = optionalPositiveInt(body.prj_lct_id, "prj_lct_id");
    const studentIds = optionalIdArray(body.studentIds, "studentIds");
    const lecturerIds = optionalIdArray(body.lecturerIds, "lecturerIds");
    const toolIds = optionalIdArray(body.toolIds, "toolIds");

    await connection.beginTransaction();
    const [result] = await connection.execute<ResultSetHeader>(
      `INSERT INTO project
        (prj_name_th, prj_name_en, prj_stt_id, prj_ppt_id, prj_lct_id)
       VALUES (?, ?, ?, ?, ?)`,
      [projectNameTh, projectNameEn, statusId, projectTypeId, supervisorId]
    );
    const projectId = result.insertId;

    for (const studentId of studentIds) {
      await connection.execute(
        "INSERT INTO project_student (pjs_prj_id, pjs_std_id) VALUES (?, ?)",
        [projectId, studentId]
      );
    }
    for (const lecturerId of lecturerIds) {
      await connection.execute(
        "INSERT INTO project_lecturer (pjl_prj_id, pjl_lct_id) VALUES (?, ?)",
        [projectId, lecturerId]
      );
    }
    for (const toolId of toolIds) {
      await connection.execute(
        "INSERT INTO project_tools (pjt_prj_id, pjt_tls_id) VALUES (?, ?)",
        [projectId, toolId]
      );
    }

    await connection.commit();
    return NextResponse.json(
      {
        success: true,
        message: "เพิ่มข้อมูล Project สำเร็จ",
        data: {
          prj_id: projectId,
          prj_name_th: projectNameTh,
          prj_name_en: projectNameEn,
          prj_stt_id: statusId,
          prj_ppt_id: projectTypeId,
          prj_lct_id: supervisorId,
          studentIds,
          lecturerIds,
          toolIds
        }
      },
      { status: 201 }
    );
  } catch (error) {
    if (connection) {
      try { await connection.rollback(); } catch { /* ignore rollback errors */ }
    }
    return handleApiError(error);
  } finally {
    connection?.release();
  }
}

// GET /api/projects : list projects with status, type, supervisor,
// students, additional lecturers and tools.
export async function GET() {
  try {
    const [projects] = await pool.query<ProjectRow[]>(`
      SELECT
        p.prj_id,
        p.prj_name_th,
        p.prj_name_en,
        p.prj_stt_id,
        ps.pst_name AS status_name,
        p.prj_ppt_id,
        pt.ptt_name AS project_type_name,
        p.prj_lct_id,
        CASE
          WHEN l.lct_id IS NULL THEN NULL
          ELSE CONCAT_WS(' ', ttl.ttl_name, l.lct_fname, l.lct_lname)
        END AS supervisor_name
      FROM project AS p
      LEFT JOIN project_status AS ps ON ps.pst_id = p.prj_stt_id
      LEFT JOIN project_type AS pt ON pt.ptt_id = p.prj_ppt_id
      LEFT JOIN lecturer AS l ON l.lct_id = p.prj_lct_id
      LEFT JOIN title AS ttl ON ttl.ttl_id = l.lct_ttl_id
      ORDER BY p.prj_id DESC
    `);

    if (projects.length === 0) {
      return NextResponse.json({ success: true, count: 0, data: [] });
    }

    const ids = projects.map((project) => project.prj_id);
    const placeholders = ids.map(() => "?").join(",");

    const [students] = await pool.execute<StudentRow[]>(
      `SELECT
         ps.pjs_prj_id AS prj_id,
         s.std_id,
         s.std_sid,
         s.std_fname,
         s.std_lname,
         pr.prg_name AS program_name
       FROM project_student AS ps
       INNER JOIN student AS s ON s.std_id = ps.pjs_std_id
       LEFT JOIN program AS pr ON pr.prg_id = s.std_prg_id
       WHERE ps.pjs_prj_id IN (${placeholders})
       ORDER BY s.std_id`,
      ids
    );

    const [tools] = await pool.execute<ToolRow[]>(
      `SELECT pt.pjt_prj_id AS prj_id, t.tls_id, t.tls_name
       FROM project_tools AS pt
       INNER JOIN tools AS t ON t.tls_id = pt.pjt_tls_id
       WHERE pt.pjt_prj_id IN (${placeholders})
       ORDER BY t.tls_name`,
      ids
    );

    const [lecturers] = await pool.execute<LecturerRow[]>(
      `SELECT
         pl.pjl_prj_id AS prj_id,
         l.lct_id,
         CONCAT_WS(' ', ttl.ttl_name, l.lct_fname, l.lct_lname) AS lecturer_name
       FROM project_lecturer AS pl
       INNER JOIN lecturer AS l ON l.lct_id = pl.pjl_lct_id
       LEFT JOIN title AS ttl ON ttl.ttl_id = l.lct_ttl_id
       WHERE pl.pjl_prj_id IN (${placeholders})
       ORDER BY l.lct_id`,
      ids
    );

    const result = projects.map((project) => ({
      ...project,
      students: students
        .filter((item) => item.prj_id === project.prj_id)
        .map(({ prj_id: _prjId, ...item }) => item),
      tools: tools
        .filter((item) => item.prj_id === project.prj_id)
        .map(({ prj_id: _prjId, ...item }) => item),
      lecturers: lecturers
        .filter((item) => item.prj_id === project.prj_id)
        .map(({ prj_id: _prjId, ...item }) => item)
    }));

    return NextResponse.json({ success: true, count: result.length, data: result });
  } catch (error) {
    return handleApiError(error);
  }
}
