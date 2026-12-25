import { NextResponse } from "next/server";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function parseBody(request: Request): Promise<Record<string, unknown>> {
  let value: unknown;
  try {
    value = await request.json();
  } catch {
    throw new ApiError("กรุณาส่งข้อมูล JSON ให้ถูกต้อง", 400);
  }

  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new ApiError("รูปแบบข้อมูลต้องเป็น JSON object", 400);
  }
  return value as Record<string, unknown>;
}

export function requiredString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new ApiError(`กรุณาระบุ ${field}`);
  }
  return value.trim();
}

export function optionalString(value: unknown, field: string): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") throw new ApiError(`${field} ต้องเป็นข้อความ`);
  const trimmed = value.trim();
  return trimmed.length ? trimmed : null;
}

export function requiredPositiveInt(value: unknown, field: string): number {
  const numberValue = typeof value === "number" ? value : Number(value);
  if (!Number.isSafeInteger(numberValue) || numberValue <= 0) {
    throw new ApiError(`${field} ต้องเป็นจำนวนเต็มที่มากกว่า 0`);
  }
  return numberValue;
}

export function optionalPositiveInt(value: unknown, field: string): number | null {
  if (value === undefined || value === null || value === "") return null;
  return requiredPositiveInt(value, field);
}

export function optionalIdArray(value: unknown, field: string): number[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new ApiError(`${field} ต้องส่งเป็น Array ของรหัส`);
  const ids = value.map((item) => requiredPositiveInt(item, field));
  return [...new Set(ids)];
}

export function handleApiError(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: error.status }
    );
  }

  const dbError = error as { code?: string };
  if (dbError?.code === "ER_DUP_ENTRY") {
    return NextResponse.json(
      { success: false, message: "ข้อมูลนี้มีอยู่ในระบบแล้ว ไม่สามารถเพิ่มข้อมูลซ้ำได้" },
      { status: 409 }
    );
  }
  if (
    dbError?.code === "ER_NO_REFERENCED_ROW_2" ||
    dbError?.code === "ER_ROW_IS_REFERENCED_2"
  ) {
    return NextResponse.json(
      { success: false, message: "ไม่พบรหัสข้อมูลอ้างอิง หรือข้อมูลนี้ถูกใช้งานอยู่" },
      { status: 400 }
    );
  }
  if (
    dbError?.code === "ER_BAD_NULL_ERROR" ||
    dbError?.code === "ER_DATA_TOO_LONG" ||
    dbError?.code === "ER_TRUNCATED_WRONG_VALUE"
  ) {
    return NextResponse.json(
      { success: false, message: "ข้อมูลบางช่องไม่ถูกต้องหรือมีความยาวเกินกำหนด" },
      { status: 400 }
    );
  }

  console.error("API error:", error);
  return NextResponse.json(
    { success: false, message: "เกิดข้อผิดพลาดภายในระบบ กรุณาตรวจสอบการเชื่อมต่อฐานข้อมูล" },
    { status: 500 }
  );
}
