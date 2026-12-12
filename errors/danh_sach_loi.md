# Danh sách lỗi chương trình & cách hiển thị cho học sinh

- **Ngày giờ tạo:** 08/12/2026 12:18 (GMT+7)
- **Tệp liên quan:** `index.html`, `css/style.css`, `js/runtime.js`

---

## 1. Cách hiển thị lỗi trên giao diện

1. **Tô viền đỏ đậm quanh khối lệnh bị lỗi (`.blk.err`):**
   - Khối lệnh gây ra lỗi (kể cả khối lồng bên trong như phép chia, chuyển kiểu, truy cập danh sách...) được gắn class `.err` với viền đỏ đậm dày `#b91c1c` / `#dc2626` và nổi lên trên (`z-index: 99`).
2. **Hộp thông báo lỗi tiếng Việt (`#errbox`):**
   - Hiện ngay phía trên vùng lập trình (`.ws`), nền đỏ nhạt `#fef2f2`, viền đỏ `#dc2626`, ghi rõ nguyên nhân bằng tiếng Việt dễ hiểu kèm nút đóng `✕`.
3. **Dừng chương trình an toàn:**
   - Khi gặp lỗi, chương trình tự dừng ngay lập tức (`stopRun(true)`), nhưng vẫn giữ nguyên viền đỏ và bảng thông báo để học sinh kịp quan sát và sửa khối lệnh. Viền đỏ và thông báo tự biến mất khi bấm **Stop**, bấm **Play** lại hoặc bấm `✕`.

---

## 2. Các trường hợp lỗi chương trình

| STT | Nhóm | Trường hợp lỗi | Khối lệnh liên quan | Thông báo hiển thị (Tiếng Việt) |
| --- | --- | --- | --- | --- |
| 1 | Khởi chạy | Bấm Play khi chưa có khối bắt đầu `C6RCU` trong vùng lập trình | `(C6RCU task 1)` | `Chưa có khối bắt đầu: Hãy kéo khối "C6RCU (task 1)" vào vùng lập trình.` |
| 2 | Operators | Chia cho `0` hoặc lấy phần dư `mod 0` | `(a) / (0)`, `(a) mod (0)` | `Lỗi chia cho 0: Không thể thực hiện phép chia cho 0.` / `... lấy phần dư (mod) cho 0.` |
| 3 | Operators | Chuyển chuỗi không phải số (hoặc chuỗi rỗng) thành số | `Converts the string (...) to a number` | `Lỗi chuyển kiểu: Chuỗi "..." không thể chuyển thành số.` |
| 4 | Operators | Giá trị ngoài miền xác định của hàm toán học | `sqrt` (`< 0`), `ln`/`log` (`<= 0`), `asin`/`acos` (`< -1` hoặc `> 1`) | `Lỗi phép toán: Không thể lấy căn bậc hai...` / `Giá trị cho ... phải ...` |
| 5 | Variables / Lists | Truy cập, xóa, chèn hoặc thay thế phần tử ngoài phạm vi danh sách (`< 1` hoặc `> độ dài`) | `item () of`, `delete () of`, `insert ... at () of`, `replace item () of` | `Lỗi danh sách: Vị trí ... nằm ngoài phạm vi danh sách "...".` |
| 6 | My Blocks | Gọi đệ quy lồng nhau quá sâu (> 200 tầng, lặp vô tận) | Khối tự tạo gọi lại chính nó không có điều kiện dừng | `Lỗi gọi khối tự tạo: Gọi lồng nhau quá sâu (có thể bị lặp vô tận).` |
