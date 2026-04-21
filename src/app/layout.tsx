import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";

const notoSansKr = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto",
});

export const metadata: Metadata = {
  title: "건기식 광고 사전심의 검토 | 종근당 Health Food Ad Checker",
  description:
    "건강기능식품법 제18조 + 식품표시광고법 제8조 기반 건기식 광고 사전 검토 도구. 8대 금지카테고리 감지, 식약처 기능성 문구 가이드, Claude AI 5소구점 카피 제안.",
  keywords: ["건기식광고", "건강기능식품", "사전심의", "KHFF", "식약처", "광고검토"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className={`${notoSansKr.variable} font-sans antialiased bg-gray-50`}>
        <Header />
        {children}
      </body>
    </html>
  );
}
