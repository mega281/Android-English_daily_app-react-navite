// ============================================================================
// Mirror của: testDB/user_db.ts → userSchema (Mongoose / MongoDB)
//
// Chưa dùng trong UI (chưa có màn hình profile/auth). Type này giữ để
// đồng bộ với thiết kế backend, sẽ dùng khi có màn hình người dùng.
// ============================================================================

export type User = {
  id: string;

  googleId: string;

  name: string;
  email: string;
  avatar: string | null;
};