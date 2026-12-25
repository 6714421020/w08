import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ProjectDB API",
  description: "API สำหรับจัดการข้อมูลโครงงาน"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
