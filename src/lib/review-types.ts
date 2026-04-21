export type ReviewStatus = '심의전' | '심의중' | '심의완료' | '심의반려';
export type ReviewChannel = 'SA' | 'DA';

export interface ReviewItem {
  id: string;
  title: string;           // 소재 제목/설명
  approvalNumber: string;  // 심의필번호
  status: ReviewStatus;
  channel: ReviewChannel;
  appliedAt: string;       // 심의 신청 날짜 (YYYY-MM-DD)
  completedAt?: string;    // 심의 완료 날짜 (YYYY-MM-DD)
  pdfUrl?: string;         // 심의필 PDF Blob URL
  pdfName?: string;        // PDF 파일명
  materialUrl?: string;    // 소재 예시 이미지 Blob URL
  materialName?: string;   // 소재 파일명
  materialText?: string;   // 소재 예시 텍스트
  notes?: string;          // 메모
  createdAt: string;       // ISO string
}
