-- ในไฟล์ projectdb.sql คอลัมน์สถานะในตาราง project ชื่อ prj_stt_id
-- แต่คำสั่ง Foreign Key เดิมอ้างชื่อ prj_pst_id ซึ่งไม่มีอยู่จริง
-- รันคำสั่งนี้หนึ่งครั้ง หากยังไม่มี Foreign Key สำหรับ prj_stt_id

ALTER TABLE project
  ADD CONSTRAINT fk_project_status_pst_id
  FOREIGN KEY (prj_stt_id)
  REFERENCES project_status (pst_id)
  ON UPDATE CASCADE;
