const endpoints = [
  ["POST", "/api/tools", "เพิ่มข้อมูลเครื่องมือ (Tools)"],
  ["POST", "/api/students", "เพิ่มข้อมูลนักศึกษา (Student)"],
  ["POST", "/api/lecturers", "เพิ่มข้อมูลอาจารย์ (Lecturer)"],
  ["POST", "/api/projects", "เพิ่มข้อมูลโครงงาน (Project)"],
  ["GET", "/api/projects", "แสดงรายการโครงงานทั้งหมดพร้อมข้อมูลที่เกี่ยวข้อง"]
];

export default function Home() {
  return (
    <main>
      <h1>ProjectDB API</h1>
      <p>API สำหรับจัดการข้อมูลโครงงาน โดยเชื่อมต่อฐานข้อมูล MySQL ชื่อ <code>projectdb</code></p>
      {endpoints.map(([method, path, description]) => (
        <section key={`${method}-${path}`}>
          <strong>{method}</strong> <code>{path}</code>
          <div>{description}</div>
        </section>
      ))}
      <p>ดูวิธีติดตั้งและตัวอย่างการส่งข้อมูลได้ในไฟล์ <code>README.md</code></p>
    </main>
  );
}
