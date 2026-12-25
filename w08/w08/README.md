# W08 — ProjectDB API (Next.js + MySQL)

โปรเจกต์นี้สร้าง API ตามฐานข้อมูล `projectdb` ที่แนบมา ประกอบด้วย API เพิ่มข้อมูล Tools, Student, Lecturer, Project และ API แสดงรายการ Project พร้อมข้อมูลที่เชื่อมโยง

## 1. API ที่มีให้ใช้งาน

| Method | Endpoint | การทำงาน |
|---|---|---|
| POST | `/api/tools` | เพิ่มข้อมูลตาราง `tools` |
| POST | `/api/students` | เพิ่มข้อมูลตาราง `student` |
| POST | `/api/lecturers` | เพิ่มข้อมูลตาราง `lecturer` |
| POST | `/api/projects` | เพิ่มข้อมูลตาราง `project` และความสัมพันธ์ที่ส่งมา (ถ้ามี) |
| GET | `/api/projects` | แสดงรายการโครงงาน พร้อมสถานะ ประเภท อาจารย์ นักศึกษา และ Tools |

## 2. เตรียมฐานข้อมูล

1. เปิด XAMPP แล้วกด Start ที่ **MySQL** (ถ้าจะใช้ phpMyAdmin ผ่าน XAMPP ให้ Start Apache ด้วย)
2. เปิด `http://localhost/phpmyadmin`
3. สร้างฐานข้อมูลชื่อ `projectdb` แล้ว Import ไฟล์ `database/projectdb_fixed.sql` ที่อยู่ใน ZIP นี้ (เป็น SQL ที่แก้ชื่อคอลัมน์ Foreign Key ของ Project ให้ตรงกับตารางแล้ว)
4. ตรวจสอบว่ามีตาราง `tools`, `student`, `lecturer`, `project`, `project_student`, `project_lecturer`, `project_tools`, `project_status`, `project_type`, `title` และ `program`
5. ตรวจสอบ Foreign Key ของสถานะ Project ตามหัวข้อ 3 ด้านล่าง

## 3. จุดที่ต้องตรวจสอบใน SQL ต้นฉบับ

SQL ต้นฉบับสร้างคอลัมน์ `project.prj_stt_id` แต่คำสั่ง Foreign Key ตอนท้ายไฟล์กลับอ้าง `project.prj_pst_id` ซึ่งไม่มีในตาราง ผมจึงแนบ `database/projectdb_fixed.sql` ที่แก้จุดนี้ไว้แล้ว สำหรับฐานข้อมูลใหม่ให้ใช้ไฟล์ที่แก้แล้วนี้ หากคุณ Import ไฟล์เดิมไปก่อนแล้ว ให้ตรวจสอบว่า `project` มีคอลัมน์ `prj_stt_id` และยังไม่มี Foreign Key ที่เชื่อมไป `project_status.pst_id` จากนั้นเลือกแท็บ SQL แล้วรันคำสั่งใน `database/fix_project_status_fk.sql` เพียงครั้งเดียว

ถ้าฐานข้อมูลมี Foreign Key นี้อยู่แล้ว ไม่ต้องรันซ้ำ

## 4. ติดตั้งและตั้งค่าระบบ

ต้องติดตั้ง Node.js และ pnpm ก่อน

```bash
pnpm install
```

คัดลอกไฟล์ `.env.example` เป็น `.env.local` แล้วกำหนดค่าการเชื่อมต่อ MySQL ตัวอย่างสำหรับ XAMPP ที่ใช้ค่ามาตรฐาน:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=projectdb
```

หาก MySQL ของคุณตั้งรหัสผ่าน root ไว้ ให้กรอกใน `DB_PASSWORD`

จากนั้นเริ่มระบบ:

```bash
pnpm dev
```

เปิดเว็บ `http://localhost:3000` และทดสอบ API ที่ `http://localhost:3000/api/projects`

## 5. ตัวอย่างข้อมูลที่ใช้ทดสอบ

ส่งคำขอแบบ `POST` โดยเลือก Body เป็น `raw` และชนิด `JSON`

### 5.1 เพิ่ม Tools — POST `/api/tools`

```json
{
  "tls_name": "React"
}
```

### 5.2 เพิ่ม Student — POST `/api/students`

ตาราง `student` ในฐานข้อมูลนี้ไม่ได้ตั้ง `std_id` เป็น AUTO_INCREMENT จึงต้องส่ง `std_id` มาด้วย ส่วน `std_ttl_id` และ `std_prg_id` ต้องเป็นรหัสที่มีอยู่จริงในตาราง `title` และ `program` (หรือส่ง `null` ได้)

```json
{
  "std_id": 67001,
  "std_sid": "6700123456",
  "std_fname": "สมชาย",
  "std_lname": "ใจดี",
  "std_ttl_id": 1,
  "std_prg_id": 1
}
```

### 5.3 เพิ่ม Lecturer — POST `/api/lecturers`

```json
{
  "lct_fname": "สมศักดิ์",
  "lct_lname": "ใจดี",
  "lct_ttl_id": 7
}
```

`lct_ttl_id` เป็นรหัสคำนำหน้าที่มีอยู่จริงในตาราง `title` หรือส่ง `null` ได้

### 5.4 เพิ่ม Project — POST `/api/projects`

`prj_stt_id`, `prj_ppt_id` และ `prj_lct_id` ต้องเป็นรหัสที่มีอยู่จริงในตารางสถานะ ประเภทโครงงาน และอาจารย์ตามลำดับ หรือส่ง `null` ได้

```json
{
  "prj_name_th": "ระบบจัดการโครงงานนักศึกษา",
  "prj_name_en": "Student Project Management System",
  "prj_stt_id": 8,
  "prj_ppt_id": 1,
  "prj_lct_id": 1,
  "studentIds": [67001],
  "lecturerIds": [1],
  "toolIds": [8, 16]
}
```

ฟิลด์ `studentIds`, `lecturerIds`, `toolIds` เป็นทางเลือก หากส่งมา API จะบันทึกความสัมพันธ์ลงตาราง `project_student`, `project_lecturer`, `project_tools` ภายใน Transaction เดียวกับการเพิ่ม Project หากไม่ส่ง จะเพิ่มเฉพาะแถวในตาราง `project`

### 5.5 แสดง Project — GET `/api/projects`

เปิด URL นี้ในเบราว์เซอร์ได้โดยตรง:

```text
http://localhost:3000/api/projects
```

ตัวอย่างรูปแบบผลลัพธ์:

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "prj_id": 1,
      "prj_name_th": "ระบบจัดการโครงงานนักศึกษา",
      "prj_name_en": "Student Project Management System",
      "prj_stt_id": 8,
      "status_name": "ยังไม่ได้ส่งหัวข้อ",
      "prj_ppt_id": 1,
      "project_type_name": "ระบบสารสนเทศออนไลน์",
      "prj_lct_id": 1,
      "supervisor_name": "อาจารย์ นิทัศน์ นิลฉวี",
      "students": [],
      "tools": [],
      "lecturers": []
    }
  ]
}
```

ข้อมูลในตัวอย่างเป็นเพียงตัวอย่างรูปแบบ JSON ผลลัพธ์จริงจะขึ้นอยู่กับข้อมูลในฐานข้อมูล

## 6. หมายเหตุ

- API ใช้ `mysql2` และ Prepared Statements เพื่อส่งค่าลง SQL อย่างปลอดภัย
- การเพิ่ม Project พร้อมรายการนักศึกษา อาจารย์ร่วม และ Tools จะทำใน Transaction หากบันทึกส่วนใดไม่สำเร็จ จะ Rollback ทั้งชุด
- การเพิ่มข้อมูลที่อ้างถึง `title`, `program`, `project_status` หรือ `project_type` ต้องใช้ ID ที่มีอยู่ในฐานข้อมูลก่อน
- หากฐานข้อมูลยังไม่มีแถว Project การเรียก `GET /api/projects` จะตอบกลับ `count: 0` และ `data: []` ซึ่งเป็นผลลัพธ์ปกติ
