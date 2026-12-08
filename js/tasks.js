/* Lịch công việc trong ngày. at: 'st:<điểm>' hoặc 'npc:<người>'. mini: khoá trong HR.content. */
(function (root) {
  const HR = (root.HR = root.HR || {});
  const hm = (h, m) => h * 60 + (m || 0);
  const S = (at, label, extra) => Object.assign({ at, label }, extra || {});
  const task = (id, size, icon, title, open, due, steps) => ({ id, size, icon, title, open, due, steps });

  const TASKS = [
    task('checkin', 'S', '🕗', 'Chấm công đầu ngày', hm(8), hm(9), [S('st:timeclock', 'Quẹt thẻ', { mini: 'checkin' })]),
    task('email', 'S', '📧', 'Dọn hộp thư đến', hm(8), hm(11), [S('st:hrdesk', 'Mở email', { mini: 'email' })]),
    task('coffee', 'S', '☕', 'Mời sếp ly cà phê', hm(8, 5), hm(10, 30), [
      S('st:coffee', 'Pha cà phê', { mini: 'coffee' }), S('npc:boss', 'Mang cà phê cho Sếp', { say: 'Cà phê thơm đấy, cảm ơn em!' })]),
    task('leave', 'M', '🌴', 'Duyệt đơn nghỉ phép', hm(8, 30), hm(12), [S('st:hrdesk', 'Mở danh sách đơn', { mini: 'leave' })]),
    task('cv', 'M', '📄', 'Sàng lọc CV Marketing', hm(9), hm(13), [
      S('st:hrdesk', 'Xem hồ sơ ứng viên', { mini: 'cv' }), S('npc:linh', 'Gửi danh sách cho chị Linh', { say: 'Hay quá, chị xem ngay!' })]),
    task('parcel', 'S', '📦', 'Chuyển bưu phẩm cho IT', hm(9, 15), hm(12), [
      S('npc:na', 'Nhận bưu phẩm từ Na', { say: 'Hàng của anh Phúc IT, nhờ anh/chị chuyển giúp em!' }), S('npc:phuc', 'Giao cho anh Phúc', { say: 'Ổ cứng mới đến rồi, cảm ơn nhé!' })]),
    task('interview', 'L', '🤝', 'Phỏng vấn ứng viên An', hm(9, 30), hm(13), [
      S('npc:an', 'Đón ứng viên ở sảnh', { say: 'Dạ em chào anh/chị, em là An ạ.', follow: 'an' }),
      S('st:interview', 'Phỏng vấn tại phòng', { mini: 'interview', release: 'an' }),
      S('npc:thao', 'Gửi đánh giá cho chị Thảo', { say: 'Phiếu đánh giá rõ ràng, để chị duyệt offer.' })]),
    task('contract', 'S', '🖨️', 'In & trình ký hợp đồng', hm(10), hm(14), [
      S('st:printer', 'In hợp đồng', { mini: 'printer' }), S('npc:boss', 'Trình sếp ký', { mini: 'signature' })]),
    task('jam', 'S', '🚨', 'Sự cố: máy in kẹt giấy', hm(10, 30), hm(12, 30), [S('st:printer', 'Gỡ giấy kẹt', { mini: 'jam' })]),
    task('lunch', 'S', '🍱', 'Gom đơn đặt cơm trưa', hm(11), hm(12, 30), [
      S('npc:khoa', 'Hỏi nhóm Kỹ thuật', { say: '5 cơm gà, không hành!' }), S('npc:linh', 'Hỏi nhóm Marketing', { say: '3 bún chả, 1 salad.' }),
      S('npc:dung', 'Hỏi nhóm Kinh doanh', { say: 'Cho anh em 4 cơm tấm.' }), S('st:phone', 'Gọi đặt cơm ở lễ tân', { say: 'Đã đặt 13 suất, 12 giờ giao tới!', energy: 40 })]),
    task('complaint', 'M', '💬', 'Quỳnh cần được lắng nghe', hm(11, 30), hm(15), [S('npc:quynh', 'Trò chuyện với Quỳnh', { mini: 'complaint' })]),
    task('onboarding', 'L', '🎒', 'Onboarding nhân viên mới', hm(12, 30), hm(16), [
      S('npc:bao', 'Đón Bảo ở sảnh', { say: 'Em chào anh/chị! Em là Bảo, ngày đầu đi làm ạ.', follow: 'bao' }),
      S('st:hrdesk', 'Làm thủ tục tại phòng Nhân sự', { mini: 'onboardOrder' }),
      S('npc:phuc', 'Dẫn đến IT nhận laptop', { say: 'Laptop, email, thẻ ra vào đủ cả nhé!' }),
      S('npc:van', 'Dẫn đến Kế toán', { say: 'Em điền thông tin nhận lương vào mẫu này nhé.' }),
      S('npc:khoa', 'Bàn giao cho trưởng nhóm', { say: 'Chào mừng vào team! Bàn em ở kia.' })]),
    task('timesheet', 'M', '🗓️', 'Soát bảng chấm công', hm(13), hm(16), [S('npc:van', 'Soát công cùng chị Vân', { mini: 'timesheet' })]),
    task('conflict', 'L', '⚡', 'Hoà giải Kỹ thuật – Marketing', hm(13, 30), hm(16, 30), [
      S('npc:khoa', 'Nghe anh Khoa', { mini: 'sideDev' }), S('npc:linh', 'Nghe chị Linh', { mini: 'sideMkt' }),
      S('st:meeting', 'Chủ trì cuộc họp', { mini: 'mediate' })]),
    task('supplies', 'S', '🖇️', 'Kiểm kho văn phòng phẩm', hm(13, 45), hm(17), [S('st:supplies', 'Kiểm tủ', { mini: 'supplies' })]),
    task('party', 'M', '🎉', 'Kế hoạch tiệc cuối năm', hm(14), hm(17), [
      S('st:hrdesk', 'Lập ngân sách', { mini: 'party' }), S('npc:linh', 'Bàn ý tưởng với chị Linh', { say: 'Kế hoạch xịn đó, chị lo phần trang trí!' })]),
    task('birthday', 'S', '🎂', 'Sinh nhật bạn Tí', hm(14, 30), hm(16, 30), [
      S('st:fridge', 'Lấy bánh trong tủ lạnh', { say: 'Bánh kem còn nguyên, may quá!' }), S('npc:ti', 'Chúc mừng sinh nhật Tí', { say: 'Ơ… công ty nhớ sinh nhật em ạ? Cảm động quá!', morale: 5 })]),
    task('payroll', 'L', '💰', 'Chốt bảng lương', hm(14, 30), hm(17), [
      S('npc:van', 'Nhận số liệu từ Kế toán', { say: 'Đây là số liệu, tính cẩn thận nha.' }), S('st:hrdesk', 'Tính lương', { mini: 'payroll' }),
      S('npc:boss', 'Trình sếp duyệt chi', { say: 'Đã duyệt. Trả lương đúng hạn là uy tín công ty.' })]),
    task('training', 'L', '🎓', 'Tổ chức buổi đào tạo', hm(15), hm(17, 15), [
      S('st:podium', 'Sắp xếp chương trình', { mini: 'agenda' }), S('st:podium', 'Đứng lớp & hỏi đáp', { mini: 'training' })]),
    task('altar', 'S', '🙏', 'Thắp hương đầu ngày', hm(8, 10), hm(10), [
      S('st:fridge', 'Lấy hoa và trái cây', { say: 'Hoa cúc với cam còn tươi nguyên.' }),
      S('st:altar', 'Bày lễ lên bàn thờ', { mini: 'altarOrder', decor: 'offering' }),
      S('st:altar', 'Thắp hương', { mini: 'incense', decor: 'incense', morale: 3 })]),
    task('plants', 'S', '🪴', 'Tưới cây văn phòng', hm(8, 45), hm(11, 45), [
      S('st:plant1', 'Tưới cây hành lang Tây', { decor: 'bloom1' }), S('st:plant2', 'Tưới cây hành lang Đông', { decor: 'bloom2' }),
      S('st:plant3', 'Tưới cây gần Kinh doanh', { decor: 'bloom3', say: 'Cây tươi hẳn, còn nở hoa nữa!' })]),
    task('noel', 'L', '🎄', 'Trang trí văn phòng Giáng sinh', hm(10, 15), hm(16), [
      S('st:supplies', 'Lấy thùng đồ trang trí', { say: 'Đèn, quả châu, nón ông già Noel… đủ cả!' }),
      S('st:tree', 'Trang trí cây thông ở sảnh', { mini: 'treeOrder', decor: 'tree' }),
      S('st:corridor', 'Giăng đèn hành lang', { mini: 'lights', decor: 'garland' }),
      S('npc:na', 'Phát nón Noel cho mọi người', { say: 'Merry Christmas! Ai cũng có nón rồi nè 🎅', decor: 'hats', morale: 6 })]),
    task('santa', 'M', '🎁', 'Chuẩn bị quà Secret Santa', hm(14, 15), hm(17, 15), [
      S('npc:khoa', 'Nhận quà của team Kỹ thuật', { say: 'Gói hơi xấu, tại tay dev mà.' }), S('npc:linh', 'Nhận quà của team Marketing', { say: 'Nơ này chị thắt cả buổi đó!' }),
      S('npc:dung', 'Nhận quà của team Kinh doanh', { say: 'Quà to là có tâm nha.' }), S('st:tree', 'Xếp quà dưới cây thông', { mini: 'santa', decor: 'gifts' })]),
    task('happyhour', 'L', '🍕', 'Chuẩn bị Happy Hour', hm(15), hm(17, 20), [
      S('st:hrdesk', 'Chọn thực đơn', { mini: 'happyMenu' }), S('st:phone', 'Gọi đặt đồ ăn', { say: 'Quán hẹn 30 phút nữa giao tới.' }),
      S('st:fridge', 'Lấy nước đã ướp lạnh', { say: 'Mát rượi!' }), S('st:happy', 'Bày bàn tiệc ở khu thư giãn', { mini: 'happyDiet', decor: 'feast', morale: 8, energy: 25 })]),
    task('report', 'L', '📊', 'Báo cáo cuối ngày cho sếp', hm(16, 30), hm(17, 30), [S('npc:boss', 'Báo cáo Giám đốc', { mini: 'report' })]),
  ];

  TASKS.sort((a, b) => a.open - b.open);

  /* Các thay đổi trang trí mà một bước có thể bật (dựng ở decor.js). */
  const DECOR = ['offering', 'incense', 'bloom1', 'bloom2', 'bloom3', 'tree', 'garland', 'hats', 'feast', 'gifts'];

  const SIZES = {
    S: { label: 'Nhỏ', points: 100, minutes: 4 },
    M: { label: 'Vừa', points: 250, minutes: 10 },
    L: { label: 'Lớn', points: 500, minutes: 15 },
  };

  HR.tasks = { TASKS, SIZES, DECOR, DAY_START: hm(8), DAY_END: hm(17, 30) };
})(typeof window !== 'undefined' ? window : globalThis);
