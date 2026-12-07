import "./globals.css";

export const metadata = {
  title: "FOBI Language Testing System - Luyện Thi B1 NNKC",
  description: "Hệ thống thi thử chuẩn đầu ra B1 NNKC 4 kỹ năng",
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body className="antialiased select-none">{children}</body>
    </html>
  );
}
