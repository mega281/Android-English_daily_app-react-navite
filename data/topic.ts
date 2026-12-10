// ============================================================================
// Topic = nhóm từ vựng hiển thị trên màn Vocabulary (grid 2 cột).
//
// - KHÔNG phải collection trong testDB (rule #2/#31: không thêm model mới).
//   Việc phân nhóm lưu trên Vocabulary.groups (mirror vocabularySchema).
// - Đây là hằng số frontend dùng cho điều hướng + lọc danh sách.
// - topic.id phải khớp một phần tử trong Vocabulary.groups của từ vựng.
//   Ví dụ topic 'travel' ↔ groups: ['travel', 'a2'].
// ============================================================================

export type Topic = {
  id: string;
  title: string;
  title_slug: string; // Slug dùng để gọi API (khớp với backend route)
  quantity?: number; // Số lượng từ vựng trong topic (nếu có)
};

export const topicData: Topic[] = [
  // --- Theo chủ đề ---
  { id: 'daily-life', title: 'Daily Life', title_slug: 'daily-life', quantity: 50 },
  { id: 'food-drinks', title: 'Food & Drinks', title_slug: 'food-drinks', quantity: 30 },
  { id: 'travel', title: 'Travel', title_slug: 'travel', quantity: 40 },
  { id: 'work', title: 'Work', title_slug: 'work', quantity: 35 },
  { id: 'education', title: 'Education', title_slug: 'education', quantity: 25 },
  { id: 'family', title: 'Family', title_slug: 'family', quantity: 45 },
  { id: 'health', title: 'Health', title_slug: 'health', quantity: 30 },
  { id: 'technology', title: 'Technology', title_slug: 'technology', quantity: 20 },
  { id: 'nature', title: 'Nature', title_slug: 'nature', quantity: 25 },
  { id: 'shopping', title: 'Shopping', title_slug: 'shopping', quantity: 35 },
  { id: 'emotions', title: 'Emotions', title_slug: 'emotions', quantity: 20 },
  { id: 'communication', title: 'Communication', title_slug: 'communication', quantity: 30 },

  // --- Theo trình độ CEFR ---
  { id: 'a1', title: 'A1 Vocabulary', title_slug: 'a1', quantity: 25 },
  { id: 'a2', title: 'A2 Vocabulary', title_slug: 'a2', quantity: 30 },
  { id: 'b1', title: 'B1 Vocabulary', title_slug: 'b1', quantity: 35 },
  { id: 'b2', title: 'B2 Vocabulary', title_slug: 'b2', quantity: 40 },
  { id: 'c1', title: 'C1 Vocabulary', title_slug: 'c1', quantity: 45 },
];
