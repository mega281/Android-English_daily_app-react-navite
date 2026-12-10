# Giải thích `context/vocabulary-context.tsx`

File `context/vocabulary-context.tsx` quản lý dữ liệu và trạng thái học vocabulary dùng chung trong toàn bộ ứng dụng React Native.

Nó giải quyết 4 việc chính:

1. Lấy danh sách vocabulary từ backend sau khi người dùng đăng nhập.
2. Lưu danh sách những từ đã học ở phía frontend.
3. Tính tổng số từ, số từ đã học, số từ chưa học và phần trăm tiến độ.
4. Cung cấp helper để sắp xếp và lọc vocabulary theo topic.

---

## 1. Vì sao cần Context?

Nhiều màn hình cùng cần dữ liệu vocabulary:

- Màn hình Home cần `learnedCount`, `totalCount`, `progress`.
- Màn hình Learn cần số lượng từ đã học.
- Màn hình chi tiết vocabulary cần biết một từ đã học chưa.
- Màn hình Practice cần danh sách từ chưa học.
- Màn hình Progress cần thống kê theo level.

Nếu mỗi màn hình tự gọi API và tự lưu state, code sẽ bị lặp và các màn hình dễ có dữ liệu khác nhau.

`VocabularyProvider` giữ một state dùng chung. Các component con chỉ cần gọi:

```tsx
const {
  vocabularies,
  learnedCount,
  isLearned,
  markAsLearned,
} = useVocabulary();
```

Provider được mount trong `app/_layout.tsx`:

```tsx
<AuthProvider>
  <PracticeProgressProvider>
    <VocabularyProvider>
      {/* Các màn hình trong app */}
    </VocabularyProvider>
  </PracticeProgressProvider>
</AuthProvider>
```

Do đó `VocabularyProvider` nằm bên trong `AuthProvider`, nên nó có thể sử dụng `useAuth()`.

---

## 2. Các import React

```tsx
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
```

### `createContext`

Tạo một vùng dữ liệu dùng chung cho các component con.

### `useContext`

Đọc dữ liệu từ `VocabularyContext`.

### `useState`

Lưu dữ liệu có thể thay đổi:

- danh sách vocabulary
- trạng thái loading
- lỗi API
- danh sách id đã học

### `useEffect`

Thực hiện side effect, ở đây là gọi API sau khi trạng thái đăng nhập thay đổi.

### `useCallback`

Giữ reference ổn định cho các function `isLearned` và `markAsLearned`.

Điều này hữu ích vì các function này được đưa vào Context value và có thể được dùng trong dependency của component khác.

### `useMemo`

Giữ object `value` của Context ổn định khi các dữ liệu bên trong chưa thay đổi.

### `ReactNode`

Kiểu TypeScript cho prop `children` của Provider.

---

## 3. Import auth và API

```tsx
import { useAuth } from '@/context/auth-context';
import {
  API_VOCABULARY,
  type Vocabulary,
} from '@/services/vocabulary-API';
```

### `useAuth()`

Context vocabulary đọc hai giá trị:

```tsx
const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
```

- `isAuthLoading`: auth đang kiểm tra session đã lưu hay chưa.
- `isAuthenticated`: user đã đăng nhập hay chưa.

Cần chờ `isAuthLoading` kết thúc trước khi gọi vocabulary API. Nếu gọi API quá sớm, app có thể gọi khi access token chưa được khôi phục từ Secure Store.

### `API_VOCABULARY.GET_ALL()`

Function này gọi endpoint backend:

```text
GET /api/vocabulary
```

Service API sẽ lấy access token từ Secure Store, gửi token trong header `Authorization`, sau đó chuẩn hóa dữ liệu backend:

- `_id` thành `id`
- group object thành group id

Vì vậy các component frontend chỉ làm việc với kiểu `Vocabulary` thống nhất.

---

## 4. `VocabularyContextType`

```tsx
type VocabularyContextType = {
  vocabularies: Vocabulary[];
  isLoading: boolean;
  error: string | null;
  learnedVocabularyIds: string[];
  isLearned: (id: string) => boolean;
  markAsLearned: (id: string) => void;
  learnedCount: number;
  unlearnedCount: number;
  totalCount: number;
  progress: number;
};
```

Đây là hợp đồng dữ liệu mà Provider cung cấp.

### Dữ liệu gốc

#### `vocabularies`

Danh sách vocabulary lấy từ backend.

```tsx
Vocabulary[]
```

#### `learnedVocabularyIds`

Danh sách id của các từ đã học.

Ví dụ:

```tsx
['665abc...', '665def...']
```

### Trạng thái API

#### `isLoading`

- `true`: đang gọi API.
- `false`: đã hoàn tất hoặc không cần gọi.

#### `error`

- `null`: không có lỗi.
- chuỗi lỗi: API không tải được dữ liệu.

### Function

#### `isLearned(id)`

Kiểm tra một vocabulary đã học chưa.

#### `markAsLearned(id)`

Đánh dấu một vocabulary là đã học.

### Giá trị tính toán

#### `totalCount`

Tổng số vocabulary lấy được từ backend.

#### `learnedCount`

Số vocabulary trong danh sách backend có id nằm trong `learnedVocabularyIds`.

#### `unlearnedCount`

```text
unlearnedCount = totalCount - learnedCount
```

#### `progress`

```text
progress = learnedCount / totalCount
```

Nếu `totalCount` bằng 0 thì `progress` bằng 0 để tránh chia cho 0.

Lưu ý: `progress` là số từ 0 đến 1, không phải phần trăm 0 đến 100. Ví dụ `0.25` nghĩa là 25%.

---

## 5. Tạo Context

```tsx
const VocabularyContext =
  createContext<VocabularyContextType | undefined>(undefined);
```

Context ban đầu là `undefined` vì lúc chưa nằm trong Provider thì chưa có dữ liệu.

Việc cho phép `undefined` giúp hook `useVocabulary()` phát hiện lỗi sử dụng sai vị trí.

---

## 6. State trong `VocabularyProvider`

```tsx
const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
```

Provider phụ thuộc vào AuthProvider bên ngoài.

### State danh sách vocabulary

```tsx
const [vocabularies, setVocabularies] = useState<Vocabulary[]>([]);
```

Ban đầu danh sách rỗng. Sau khi API thành công, state được thay bằng dữ liệu backend.

### State loading

```tsx
const [isLoading, setIsLoading] = useState(false);
```

Dùng để màn hình hiển thị loading khi đang tải vocabulary.

### State lỗi

```tsx
const [error, setError] = useState<string | null>(null);
```

API lỗi thì lưu thông báo vào đây.

### State id đã học

```tsx
const [learnedVocabularyIds, setLearnedVocabularyIds] = useState<string[]>([]);
```

State này độc lập với danh sách vocabulary.

Backend cung cấp nội dung vocabulary, còn frontend hiện theo dõi trạng thái đã học bằng danh sách id.

---

## 7. `markAsLearned`

```tsx
const markAsLearned = useCallback((id: string) => {
  setLearnedVocabularyIds((prev) =>
    prev.includes(id) ? prev : [...prev, id],
  );
}, []);
```

Function nhận vào id của một từ.

### Nếu id đã tồn tại

```tsx
prev.includes(id) ? prev : ...
```

Giữ nguyên state để không thêm trùng id.

### Nếu id chưa tồn tại

```tsx
[...prev, id]
```

Tạo một array mới chứa các id cũ và id mới.

Không dùng `push()` vì React state nên được cập nhật theo kiểu immutable.

### Vì sao dùng callback form?

```tsx
setLearnedVocabularyIds((prev) => ...)
```

Cách này luôn dùng state mới nhất, kể cả khi nhiều lần cập nhật xảy ra gần nhau.

### Vì sao dùng `useCallback` với `[]`?

Function không đọc state trực tiếp từ closure; nó dùng `prev` do React cung cấp. Vì vậy function có thể giữ reference ổn định trong suốt vòng đời Provider.

---

## 8. `isLearned`

```tsx
const isLearned = useCallback(
  (id: string) => learnedVocabularyIds.includes(id),
  [learnedVocabularyIds],
);
```

Function trả về:

- `true` nếu id nằm trong danh sách đã học.
- `false` nếu chưa nằm trong danh sách.

Function phụ thuộc vào `learnedVocabularyIds`, nên khi danh sách thay đổi, React tạo function mới để đọc state mới nhất.

Ví dụ sử dụng:

```tsx
const learned = isLearned(item.id);
```

---

## 9. `useEffect`: kiểm tra đăng nhập và gọi API

Đây là phần quan trọng nhất của file.

```tsx
useEffect(() => {
  let isMounted = true;
```

`useEffect` chạy khi một trong hai dependency thay đổi:

```tsx
[isAuthenticated, isAuthLoading]
```

Các trường hợp chính:

### Trường hợp 1: Auth vẫn đang khôi phục session

```tsx
if (isAuthLoading) {
  return () => {
    isMounted = false;
  };
}
```

Chưa gọi API vocabulary vì chưa biết user có session hợp lệ hay không.

### Trường hợp 2: User chưa đăng nhập

```tsx
if (!isAuthenticated) {
  setVocabularies([]);
  setError(null);
  setIsLoading(false);

  return () => {
    isMounted = false;
  };
}
```

Khi chưa đăng nhập:

- xóa danh sách vocabulary hiện tại
- xóa lỗi cũ
- tắt loading
- không gọi API

Điều này tránh hiển thị lại dữ liệu của user trước đó sau khi sign out.

### Trường hợp 3: User đã đăng nhập

Function bất đồng bộ được khai báo bên trong effect:

```tsx
const loadVocabularies = async () => {
  setIsLoading(true);
  setError(null);

  try {
    const data = await API_VOCABULARY.GET_ALL();

    if (isMounted) {
      setVocabularies(data);
    }
  } catch (loadError) {
    if (isMounted) {
      setVocabularies([]);
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'Unable to load vocabulary.',
      );
    }
  } finally {
    if (isMounted) {
      setIsLoading(false);
    }
  }
};

void loadVocabularies();
```

### Vì sao không viết `useEffect(async () => {})`?

Callback trực tiếp của `useEffect` phải trả về cleanup function hoặc `undefined`, không phải Promise.

Vì vậy cần tạo một function `async` bên trong effect rồi gọi nó:

```tsx
void loadVocabularies();
```

`void` thể hiện rằng Promise được chủ động gọi nhưng không cần `await` ở vị trí đó.

### Vì sao cần `isMounted`?

Request mạng có thể hoàn thành sau khi component đã unmount hoặc effect đã bị cleanup.

Nếu khi đó vẫn gọi `setState`, app có thể gặp warning hoặc cập nhật state không còn cần thiết.

Cleanup:

```tsx
return () => {
  isMounted = false;
};
```

Khi effect bị hủy, các nhánh kiểm tra `if (isMounted)` sẽ không cập nhật state nữa.

### Khi nào API được gọi lại?

API được gọi lại khi:

- auth restore xong và user trở thành authenticated
- user đăng nhập thành công
- trạng thái auth chuyển từ chưa đăng nhập sang đã đăng nhập

API không tự động gọi lại chỉ vì component con re-render.

---

## 10. Tính các giá trị tiến độ

### `totalCount`

```tsx
const totalCount = vocabularies.length;
```

Tổng số từ là số phần tử backend trả về.

### `learnedCount`

```tsx
const learnedCount = learnedVocabularyIds.filter((id) =>
  vocabularies.some((item) => item.id === id),
).length;
```

Logic gồm hai bước:

1. Duyệt danh sách id đã học.
2. Chỉ giữ id thật sự tồn tại trong dữ liệu vocabulary backend.

Việc kiểm tra tồn tại giúp không tính những id cũ hoặc id không còn tồn tại trong backend.

### `unlearnedCount`

```tsx
const unlearnedCount = totalCount - learnedCount;
```

### `progress`

```tsx
const progress =
  totalCount === 0 ? 0 : learnedCount / totalCount;
```

Ví dụ:

```text
Tổng: 20
Đã học: 5
progress: 5 / 20 = 0.25
```

Màn hình muốn hiển thị phần trăm có thể dùng:

```tsx
`${Math.round(progress * 100)}%`
```

---

## 11. `useMemo` tạo Context value

```tsx
const value = useMemo(
  () => ({
    vocabularies,
    isLoading,
    error,
    learnedVocabularyIds,
    isLearned,
    markAsLearned,
    learnedCount,
    totalCount,
    unlearnedCount,
    progress,
  }),
  [...dependencies],
);
```

Object JavaScript được tạo mới mỗi lần component render. Nếu đưa object mới vào Context ở mỗi render, tất cả consumer có thể re-render dù dữ liệu thực tế không đổi.

`useMemo` giữ lại object cũ cho đến khi một dependency thay đổi.

Các dependency đều được khai báo đầy đủ vì chúng được dùng để tạo `value`.

---

## 12. Render Provider

```tsx
return (
  <VocabularyContext.Provider value={value}>
    {children}
  </VocabularyContext.Provider>
);
```

Toàn bộ component con nhận được `value` thông qua Context.

Ví dụ component con:

```tsx
function PracticeScreen() {
  const {
    vocabularies,
    isLearned,
    markAsLearned,
  } = useVocabulary();

  const reviewWords = vocabularies.filter(
    (item) => !isLearned(item.id),
  );
}
```

---

## 13. Hook `useVocabulary`

```tsx
export function useVocabulary() {
  const context = useContext(VocabularyContext);

  if (!context) {
    throw new Error(
      'useVocabulary must be used inside VocabularyProvider',
    );
  }

  return context;
}
```

Hook này giúp component sử dụng ngắn gọn hơn:

```tsx
const { totalCount } = useVocabulary();
```

Nếu gọi hook bên ngoài Provider:

```tsx
function WrongComponent() {
  const vocabulary = useVocabulary();
}
```

React sẽ throw error rõ ràng thay vì để app lỗi ở một vị trí khó đoán.

---

## 14. Helper `sortLearnedLast`

```tsx
export function sortLearnedLast<T extends { id: string }>(
  items: T[],
  learnedIds: string[],
): T[] {
  const learnedSet = new Set(learnedIds);

  const unlearned = items.filter(
    (item) => !learnedSet.has(item.id),
  );

  const learned = items.filter((item) =>
    learnedSet.has(item.id),
  );

  return [...unlearned, ...learned];
}
```

Mục tiêu: đưa từ chưa học lên trước, từ đã học xuống cuối.

Ví dụ:

```text
Input:  [A đã học, B chưa học, C đã học, D chưa học]
Output: [B chưa học, D chưa học, A đã học, C đã học]
```

### Vì sao dùng `Set`?

`Set` phù hợp để kiểm tra một id có tồn tại hay không:

```tsx
learnedSet.has(item.id)
```

### Có thay đổi mảng gốc không?

Không.

Hàm dùng `filter()` và tạo array mới bằng:

```tsx
[...unlearned, ...learned]
```

Thứ tự tương đối bên trong nhóm chưa học và nhóm đã học được giữ nguyên.

### Generic TypeScript

```tsx
<T extends { id: string }>
```

Hàm không chỉ dùng cho `Vocabulary`; nó có thể dùng cho bất kỳ object nào có thuộc tính `id` kiểu string.

---

## 15. Helper `getTopicVocabulary`

```tsx
export function getTopicVocabulary(
  topicId: string,
  learnedIds: string[],
  vocabulary: Vocabulary[],
): Vocabulary[] {
  const inTopic = vocabulary.filter((item) =>
    item.groups.includes(topicId),
  );

  return sortLearnedLast(inTopic, learnedIds);
}
```

Hàm gồm hai bước:

1. Lọc vocabulary thuộc topic.
2. Đưa từ chưa học lên trước.

Một vocabulary có thể thuộc nhiều topic vì `groups` là array:

```tsx
groups: ['daily-life', 'education', 'a2']
```

Do đó dùng:

```tsx
item.groups.includes(topicId)
```

Hàm không dùng `vocabularyData` hardcode nữa; caller phải truyền danh sách `vocabulary` lấy từ API/context.

---

## 16. Luồng chạy hoàn chỉnh

```mermaid
flowchart TD
  A[App khởi động] --> B[AuthProvider khôi phục session]
  B --> C{isAuthLoading?}
  C -->|Có| D[VocabularyProvider chờ]
  C -->|Không| E{isAuthenticated?}
  E -->|Không| F[Xóa vocabulary và dừng loading]
  E -->|Có| G[API_VOCABULARY.GET_ALL]
  G --> H{API thành công?}
  H -->|Có| I[Lưu vocabularies]
  H -->|Không| J[Lưu error và đặt danh sách rỗng]
  I --> K[Tính counts và progress]
  J --> K
  K --> L[Các màn hình đọc bằng useVocabulary]
```

---

## 17. Dữ liệu nào đang ở backend và dữ liệu nào đang ở frontend?

### Lấy từ backend

```tsx
vocabularies
```

Đây là nội dung vocabulary thật, gồm word, meaning, examples, level, groups...

### Hiện chỉ lưu ở frontend memory

```tsx
learnedVocabularyIds
```

Khi gọi:

```tsx
markAsLearned(id)
```

id chỉ được thêm vào React state. Nếu app bị đóng hoặc reload, danh sách này sẽ mất.

Comment trong file có nhắc đến `VocabularyProgress`, nhưng implementation hiện tại chưa gọi API lưu progress vào backend.

Nếu muốn lưu lâu dài, cần thêm API backend, ví dụ:

```text
POST /api/progress/vocabulary/:id
```

hoặc endpoint cập nhật danh sách progress của user. Sau đó `markAsLearned` cần gọi API và chỉ cập nhật state khi request thành công, hoặc dùng optimistic update có rollback khi request lỗi.

---

## 18. Những điểm cần nhớ

- `useEffect` dùng để gọi API vì gọi API là side effect.
- Không viết `useEffect(async () => ...)`; tạo function async bên trong effect.
- Chỉ fetch vocabulary sau khi auth restore xong và user đã đăng nhập.
- `useCallback` giữ function `isLearned` và `markAsLearned` ổn định.
- `useMemo` giữ object Context value ổn định.
- `vocabularies` là dữ liệu từ backend.
- `learnedVocabularyIds` hiện chỉ tồn tại trong memory frontend.
- `progress` có giá trị từ 0 đến 1.
- `sortLearnedLast` không mutate mảng gốc.
- `getTopicVocabulary` lọc theo `groups` rồi sắp xếp từ chưa học lên trước.
- Mọi component dùng `useVocabulary()` phải nằm bên trong `VocabularyProvider`.
