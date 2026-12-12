# Tổng hợp thắc mắc về cách hoạt động các khối lệnh

- **Ngày giờ tạo:** 08/12/2026 11:41 (GMT+7)
- **Tài liệu tham chiếu:** `detailedBlocks/C6.html`
- **Đối chiếu mã nguồn:** `js/data.js`, `js/runtime.js`

---

## 1. Nhóm Motor (ưu tiên cho Smart Fan & các mô hình động cơ)

1. **3 khối có trong phần mềm (`js/data.js`) nhưng chưa có trong `C6.html`:**
   - `(M1) runs at speed (50) for (1) secs`: chạy trong N giây rồi tự dừng đúng không? --> Đúng rồi nhé
   - `Motor (M1) stops`: dừng hẳn motor đang quay (kể cả khi đang chạy lệnh quay theo góc non-blocking)? --> Đúng
   - `(M1) runs at constant speed (50)`: khi mô phỏng trên web có khác gì so với `(M1) runs at speed (50)` không? Cách sử dụng 2 lệnh ày giống nhau
2. **Dải tốc độ & giá trị âm:**
   - `speed` nhận giá trị trong khoảng `-100..100` hay `0..100`? --> 0..100, nếu tốc độ dương thì động cơ quay cùng chiều kim đồng hồ, nếu tốc độ âm thì quay ngược chiều kim đồng hồ.
   - Nếu nhập `speed` âm (ví dụ `-50`) khi hướng đang đặt là `clockwise`, motor có quay ngược chiều (`counterclockwise`) không?
     --> Bạn xóa 2 lệnh (Set M1 to run clockwise) và (M1 runs at constant ...)
3. **Chiều quay:**
   - `Set (M1) to run (clockwise / counterclockwise)` có áp dụng chung cho tất cả các lệnh chạy motor (`runs at speed`, `runs at angle`, `runs at speed for secs`) không? --> Xóa lệnh này đi nhé `Set (M1) to run (clockwise / counterclockwise)`
4. **2 khối quay theo góc (`(M1) runs at angle (180) speed (50)` và `Set (M1) to run at angle (180) speed (50)`):**
   - Số độ (`180`) là **quay thêm** 180° tính từ góc hiện tại, hay quay tới **vị trí góc tuyệt đối** 180°?--> Quay thêm 180 độ tính từ thời điểm hiện tại
   - Sau khi quay đủ góc, motor tự dừng hẳn đúng không?--> Đúng
5. **Encoder (`(M1) encoder value`, `Reset (M1) encoder value`):**
   - Quay `clockwise` thì encoder tăng dương (`+`), quay `counterclockwise` thì giảm âm (`-`), hay luôn đếm dương?
     --> Quay `clockwise` thì encoder tăng dương (`+`), quay `counterclockwise` thì giảm âm (`-`)
6. **Khi kết thúc chuỗi lệnh (không có `forever`):**
   - Nếu dùng `(M1) runs at speed (50)` rồi hết khối lệnh, motor có tiếp tục quay cho đến khi bấm **Stop** (hoặc gặp lệnh `stops`) không?
     --> Nếu dùng khối này đúng 1 mình thì sẽ chỉ quay 1 tí (0.2s - 0.8s). Thường khối này sẽ phải đi cùng với các cấu trúc điều kiện hoặc lệnh wait secs và lệnh Stop motor.

---

## 2. Nhóm Play & Show

1. **Play (`Play note (High Do) Hz for (1) secs`):**
   - Dải tần số Hz chuẩn của 3 quãng `Low / Mid / High` (`Do, Re, Mi, Fa, Sol, La, Si`) trên C6RCU thật là quãng nào (ví dụ C4–B5 hay khác)?
2. **Show (`Set font size to`):**
   - Các mức `default`, `medium`, `large`, `extra large`, `super large` trên màn hình C6RCU thật hiển thị tối đa bao nhiêu dòng × bao nhiêu ký tự mỗi dòng?

## --> 2 nhóm lệnh này không sửa gì nhé, vì đã hoạt động tốt r

## 3. Nhóm Sensor (mở rộng về sau)

1. **`Set Color Lamp (P1) to (...)`:** Có cần thêm mô hình đèn màu hoặc hiển thị đèn LED ngay tại cổng P trên giao diện không?
2. **`Ultrasonic Sensor` & `Color Sensor`:** Sau này có bổ sung ảnh 2D và cách tương tác giả lập (kéo vật cản đo khoảng cách, chọn màu) không?

--> Những cảm biến này chúng ta sẽ thêm sau ha

---

## 4. Đối chiếu 4 nhóm Scratch (`Control`, `Operators`, `Variables`, `My Blocks`)

- **Ngày giờ bổ sung:** 08/12/2026 12:03 (GMT+7)

1. **Nhóm `Operators`:**
   - **Khối `([abs] of ())` (`js/data.js` dòng 92):** Hiện tại menu chọn mới có mỗi `abs` và chưa có danh sách lựa chọn trong `OPTS` (`js/dialogs.js`) cũng như chưa tính toán trong `js/runtime.js`. Có cần bổ sung đủ 14 phép toán giống Scratch (`abs`, `floor`, `ceiling`, `sqrt`, `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `ln`, `log`, `e ^`, `10 ^`, trong đó `sin/cos/tan` tính theo **độ**) không?
     --> Tôi đã bổ sung 2 ảnh abs1 và abs2 gồm các option còn lại trong thư mục img rồi nhé
   - **So sánh `=` / `<` / `>` và `contains`:** Trong Scratch, phép `=` và `contains` **không phân biệt chữ hoa/thường** (ví dụ `"Apple" = "apple"` là `true`), và `10 = 10.0` là `true`. Hiện `runtime.js` đang so sánh phân biệt hoa/thường (`===`, `.includes()`). Có cần đổi giống hệt Scratch không?
     --> Phân biệt chữ hoa, chữ thường và kiểu dữ liệu luôn giúp tôi
   - **Khối `pick random (1) to (10)`:** Trong Scratch, nếu nhập số thập phân (vd `0.5` đến `1.5`) sẽ trả về số thực, còn 2 số nguyên trả về số nguyên. Hiện `runtime.js` đang luôn trả về số nguyên.
     --> Chỉ làm việc với số nguyên thôi nhé
   - **2 khối chuyển kiểu (`Converts the string ... to a number` / `number ... to a string`):** Nếu chuỗi không phải số (vd `"abc"`) chuyển sang số trả về `0` đúng không?
     --> Trong trường hợp này thì sẽ báo lỗi chương trình

2. **Nhóm `Variables` & `Lists`:**
   - **Giá trị khởi tạo khi bấm Play:** Hiện tại mỗi lần bấm **Play**, tất cả biến tự đặt lại về `0` và list đặt lại về rỗng `[]` (vì giao diện không có bảng hiển thị/giữ biến trên sân khấu như Scratch). Cách làm này có đúng ý bạn không?
     --> Bạn làm thêm giúp tôi bảng hiển thị như Scratch để học sinh dễ theo dõi. Tôi không muốn biến và list tự đặt lại, học sinh phải tự đặt lại
   - **`list contains` và `item # of`:** Có cần so sánh không phân biệt hoa/thường giống Scratch không?
     --> Phân biệt hoa, thường nhé

3. **Nhóm `My Blocks` & `Control`:**
   - **Tùy chọn `Run without screen refresh`:** Khi tạo khối có tích chọn mục này, các vòng lặp `repeat` / `repeat until` bên trong khối có cần chạy liền một mạch (bỏ qua nhịp chờ `16ms` mỗi vòng lặp) giống Scratch không?
     --> Bỏ phần Run without screen refresh giúp tôi nhé
