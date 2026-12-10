// ============================================================================
// Mirror của: testDB/content_db.ts → ttsVoiceSchema (Mongoose / MongoDB)
//
// Hiện chưa có dữ liệu tĩnh vì danh sách voice phụ thuộc từng thiết bị
// (Speech.getAvailableVoicesAsync). Khi có backend, danh sách TTSVoice
// sẽ được trả về từ server và frontend map với voice của thiết bị qua
// expoVoiceIdentifier.
// ============================================================================

export type TTSVoiceGender = 'male' | 'female';

export type TTSVoice = {
  id: string;

  name: string;
  language: string;
  gender: TTSVoiceGender;

  expoVoiceIdentifier: string;
};