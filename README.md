# HR Simulation – Một ngày làm Nhân sự

Game 3D chạy trên trình duyệt: bạn là chuyên viên Nhân sự ở công ty hư cấu **Sao Mai**, xử lý 25 đầu việc từ 08:00 đến 17:30.

## Chơi

Bấm đúp `index.html` (Chrome hoặc Edge). Không cần cài đặt, không cần mạng. Một ngày khoảng 10 phút.

| Điều khiển | Tác dụng |
|---|---|
| W A S D / mũi tên / bấm xuống sàn | Di chuyển |
| E | Làm việc, trò chuyện |
| F | Tự đi tới việc đang chọn |
| Q R / kéo chuột / lăn chuột | Xoay, thu phóng |
| Esc | Tạm dừng |

## Nội dung

- 13 khu vực: Giám đốc, Họp, Phỏng vấn, Đào tạo, Pantry, Nhân sự, Kế toán, Kỹ thuật, Marketing, Thư giãn, IT, Lễ tân, Kinh doanh.
- 25 công việc (nhỏ / vừa / lớn), 9 loại mini game: từ tuyển dụng, lương, đào tạo đến thắp hương, tưới cây, Happy Hour, Secret Santa.
- Văn phòng đổi theo việc đã làm: khói hương, hoa nở, đèn và cây thông Noel, nón ông già Noel, bàn tiệc, quà.
- Điểm, mức hài lòng nhân viên, năng lượng, xếp hạng S–D.

Mọi nhân vật, số liệu và quy định trong game đều hư cấu. Phần tính lương dùng công thức đơn giản hoá (không tính thuế TNCN), không dùng để tính lương thật.

## Chỉnh sửa

| Muốn đổi | Sửa file |
|---|---|
| Công việc, giờ mở, hạn chót | `js/tasks.js` |
| Câu hỏi, đáp án, nội dung mini game | `js/content.js` |
| Nhân vật, lời thoại | `js/people.js` |
| Bố cục phòng, đồ đạc | `js/layout.js` |

Sau khi sửa, kiểm tra bằng: `node --test test/smoke.test.js`

Thư viện đồ hoạ: [three.js](https://threejs.org) r160 (giấy phép MIT), để sẵn trong `vendor/`.
