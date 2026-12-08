/* Nội dung các mini game. Số liệu và quy định là hư cấu, dùng riêng trong game. */
(function (root) {
  const HR = (root.HR = root.HR || {});
  const C = (t, s, r) => ({ t, s, r });
  const T = (who, text, choices) => ({ who, text, choices });

  HR.content = {
    checkin: { type: 'timing', title: 'Quẹt thẻ chấm công', hint: 'Bấm khi kim nằm trong vùng xanh.', rounds: 1, speed: 0.8 },
    coffee: { type: 'timing', title: 'Pha cà phê cho sếp', hint: 'Dừng đúng lúc để không quá đắng, không quá loãng.', rounds: 3, speed: 1 },
    printer: { type: 'timing', title: 'In hợp đồng', hint: 'Canh đúng nhịp nạp giấy.', rounds: 2, speed: 1.1 },
    jam: { type: 'timing', title: 'Gỡ giấy kẹt', hint: 'Kéo giấy nhẹ tay đúng lúc, kẻo rách!', rounds: 4, speed: 1.25 },

    email: { type: 'sort', title: 'Dọn hộp thư đến', hint: 'Xếp mỗi email vào đúng thư mục.', buckets: ['Tuyển dụng', 'Nghỉ phép', 'Lương & Phúc lợi', 'Thư rác'], items: [
      ['"Em gửi CV ứng tuyển vị trí Tester ạ"', 0], ['"Em xin nghỉ thứ Sáu tuần sau"', 1], ['"Phiếu lương của em thiếu phụ cấp gửi xe"', 2],
      ['"BẠN ĐÃ TRÚNG 1 TỶ ĐỒNG!!! Bấm vào đây"', 3], ['"Cho em hỏi thủ tục đăng ký bảo hiểm cho con"', 2],
      ['"Em xin dời lịch phỏng vấn sang chiều"', 0], ['"Em bị sốt, xin phép nghỉ hôm nay"', 1], ['"Tài khoản sắp bị khoá, gửi mật khẩu ngay"', 3]] },

    leave: { type: 'approve', title: 'Duyệt đơn nghỉ phép', rules: ['Số ngày xin không vượt quá phép còn lại.', 'Phải xin trước ít nhất 3 ngày.', 'Cùng nhóm đã có 2 người nghỉ thì không duyệt thêm.', 'Nghỉ ốm có giấy bác sĩ: luôn duyệt.'], items: [
      { name: 'Hà (Kỹ thuật)', days: 2, left: 7, notice: 5, others: 0 },
      { name: 'Nam (Kinh doanh)', days: 5, left: 3, notice: 10, others: 0 },
      { name: 'Vy (Marketing)', days: 1, left: 4, notice: 0, others: 1, sick: true },
      { name: 'Long (Kỹ thuật)', days: 3, left: 9, notice: 7, others: 2 },
      { name: 'Mi (Kế toán)', days: 1, left: 6, notice: 1, others: 0 },
      { name: 'Sơn (IT)', days: 4, left: 4, notice: 3, others: 1 }] },

    cv: { type: 'select', title: 'Sàng lọc CV – Nhân viên Marketing', brief: 'Yêu cầu: ít nhất 2 năm kinh nghiệm Marketing, biết chạy quảng cáo số, đọc hiểu tiếng Anh. Chọn đúng 3 hồ sơ.', pick: 3, items: [
      { name: 'Hồ sơ #1', text: '3 năm Marketing • Chạy Facebook/Google Ads • IELTS 6.5', ok: true },
      { name: 'Hồ sơ #2', text: '5 năm kế toán • Thành thạo Excel • TOEIC 700', ok: false },
      { name: 'Hồ sơ #3', text: '2 năm Digital Marketing • TikTok Ads • TOEIC 750', ok: true },
      { name: 'Hồ sơ #4', text: 'Mới ra trường • Từng làm cộng tác viên 3 tháng • IELTS 7.0', ok: false },
      { name: 'Hồ sơ #5', text: '4 năm Marketing sự kiện • Chưa từng chạy quảng cáo số • Không biết tiếng Anh', ok: false },
      { name: 'Hồ sơ #6', text: '4 năm Performance Marketing • Google Ads • Đọc viết tiếng Anh tốt', ok: true }] },

    interview: { type: 'dialog', title: 'Phỏng vấn ứng viên An', turns: [
      T('An', 'Em chào anh/chị ạ. Em hơi run một chút…', [C('Không sao đâu, mình trò chuyện thoải mái nhé. Em uống nước đi.', 2, 'Dạ em cảm ơn, em đỡ run rồi ạ!'), C('Vào thẳng vấn đề luôn nhé, tôi không có nhiều thời gian.', 0, '…Dạ.'), C('Ừ, em giới thiệu đi.', 1, 'Dạ vâng ạ.')]),
      T('Bạn', 'Bạn muốn tìm hiểu năng lực của An. Hỏi gì đây?', [C('Em cung hoàng đạo gì?', 0, 'Dạ… Song Ngư ạ?'), C('Kể một chiến dịch em từng làm: mục tiêu, việc của em, kết quả?', 2, 'Em từng giảm 30% chi phí mỗi khách hàng nhờ chia lại tệp quảng cáo ạ.'), C('Em có giỏi không?', 1, 'Em nghĩ là… cũng ổn ạ.')]),
      T('An', 'Cho em hỏi, ở công ty mình có phải tăng ca nhiều không ạ?', [C('Không bao giờ có tăng ca đâu!', 0, 'Dạ… thật ạ?'), C('Đợt chạy chiến dịch có thể có; công ty trả lương làm thêm hoặc cho nghỉ bù.', 2, 'Cảm ơn anh/chị đã nói rõ ạ.'), C('Hỏi vậy là em ngại khổ à?', 0, 'Dạ không ạ…')]),
      T('An', 'Em đang chờ thêm một nơi khác nữa ạ.', [C('Công ty sẽ phản hồi trong 3 ngày làm việc. Em còn câu hỏi nào không?', 2, 'Dạ rõ ràng quá, em rất mong được về đây!'), C('Vậy em cứ qua đó đi.', 0, '…'), C('Ừ, khi nào có kết quả thì báo.', 1, 'Dạ.')])] },

    signature: { type: 'dialog', title: 'Trình ký hợp đồng', turns: [
      T('Sếp Hoàng', 'Hợp đồng này của ai, có gì cần lưu ý không?', [C('Dạ hợp đồng chính thức sau thử việc, đã đánh giá đạt, em kẹp phiếu đánh giá ở sau ạ.', 2, 'Tốt. Chuẩn bị chu đáo đấy.'), C('Dạ em không rõ, anh/chị cứ ký đi ạ.', 0, 'Không rõ mà đưa tôi ký?'), C('Dạ của bên Kỹ thuật ạ.', 1, 'Rồi, lần sau nói đủ hơn nhé.')])] },

    complaint: { type: 'dialog', title: 'Lắng nghe Quỳnh', turns: [
      T('Quỳnh', 'Dạo này mình mệt quá. Khách mắng, việc dồn, về nhà vẫn bị nhắn tin…', [C('Ai đi làm chẳng mệt, cố lên!', 0, 'Ừ… chắc vậy.'), C('Nghe vất vả thật. Bạn kể thêm đi, việc gì làm bạn áp lực nhất?', 2, 'Là mấy tin nhắn lúc nửa đêm ấy…'), C('Hay bạn nghỉ phép đi.', 1, 'Nghỉ xong việc vẫn còn đó mà.')]),
      T('Quỳnh', 'Có lúc mình nghĩ hay là nghỉ việc.', [C('Nghỉ thì nộp đơn trước 30 ngày nhé.', 0, '…Ừ.'), C('Mình hiểu. Mình sẽ cùng quản lý của bạn chia lại ca trực và quy định giờ nhắn tin, được không?', 2, 'Được vậy thì mình muốn thử thêm.'), C('Đừng nghỉ, công ty đang thiếu người.', 0, 'Vậy là chỉ vì thiếu người thôi à…')]),
      T('Quỳnh', 'Chuyện này bạn đừng nói với ai nhé.', [C('Mình giữ kín. Nếu cần trao đổi với quản lý, mình sẽ hỏi ý bạn trước.', 2, 'Cảm ơn bạn nhiều lắm.'), C('Yên tâm, mình chỉ kể vài người thân thôi.', 0, 'Hả?!'), C('Ừ.', 1, 'Ừ…')])] },

    sideDev: { type: 'dialog', title: 'Nghe phía Kỹ thuật', turns: [
      T('Anh Khoa', 'Marketing đòi tính năng mới trong 2 ngày. Đùa à?', [C('Anh cho em biết khối lượng thực tế và mốc khả thi nhé.', 2, 'Ít nhất 5 ngày, nếu làm bản rút gọn.'), C('Thì anh cố giúp đi mà.', 0, 'Cố kiểu gì cũng không được!'), C('Marketing đúng là hay gấp thật.', 0, 'Đấy, em cũng thấy vậy mà!')])] },
    sideMkt: { type: 'dialog', title: 'Nghe phía Marketing', turns: [
      T('Chị Linh', 'Chiến dịch đã chốt ngày với khách, mà Kỹ thuật cứ lắc đầu!', [C('Điều gì bắt buộc phải có vào ngày đó hả chị?', 2, 'Thật ra chỉ cần trang đăng ký chạy được thôi.'), C('Chị đáng lẽ phải báo sớm hơn.', 0, 'Em bênh bên kia à?'), C('Để em bảo anh Khoa làm cho.', 0, 'Hứa rồi đấy nhé!')])] },
    mediate: { type: 'dialog', title: 'Hoà giải trong phòng họp', turns: [
      T('Anh Khoa & Chị Linh', '(Hai bên nhìn nhau, không khí căng thẳng.)', [C('Mục tiêu chung là chiến dịch thành công. Mình thống nhất việc nào bắt buộc trước nhé.', 2, 'Ừ, nói vậy thì bàn được.'), C('Ai sai thì xin lỗi đi.', 0, 'Tôi không sai!'), C('Thôi bỏ qua hết đi ạ.', 1, 'Bỏ qua sao được…')]),
      T('Chị Linh', 'Vậy chốt thế nào?', [C('Ngày 1: ra trang đăng ký rút gọn. Phần còn lại giao sau 5 ngày. Em gửi biên bản ngay hôm nay.', 2, 'Hợp lý! Tôi đồng ý.'), C('Kỹ thuật làm đêm cho kịp.', 0, 'Vậy tôi xin nghỉ!'), C('Để sếp quyết.', 1, 'Lại phải chờ sếp…')])] },

    onboardOrder: { type: 'order', title: 'Quy trình ngày đầu của Bảo', hint: 'Bấm lần lượt theo đúng thứ tự.', items: ['Chào đón & giới thiệu công ty', 'Ký hợp đồng, nộp hồ sơ', 'Phổ biến nội quy & bảo mật', 'Cấp laptop & tài khoản', 'Giới thiệu đội nhóm', 'Giao việc tuần đầu'] },
    agenda: { type: 'order', title: 'Xếp chương trình buổi đào tạo', hint: 'Bấm lần lượt theo đúng thứ tự.', items: ['Điểm danh', 'Nêu mục tiêu buổi học', 'Trình bày nội dung chính', 'Thực hành theo nhóm', 'Hỏi đáp', 'Làm khảo sát phản hồi'] },
    training: { type: 'dialog', title: 'Hỏi đáp lớp đào tạo', turns: [
      T('Học viên', 'Nhận email lạ yêu cầu đổi mật khẩu thì làm sao ạ?', [C('Không bấm link, chuyển cho IT kiểm tra.', 2, 'Em nhớ rồi ạ!'), C('Cứ bấm vào xem thử.', 0, 'Anh Phúc IT vừa ngất.'), C('Xoá đi là xong.', 1, 'Vậy IT có biết không ạ?')]),
      T('Học viên', 'Bị đồng nghiệp trêu chọc khiến mình khó chịu thì sao?', [C('Báo quản lý hoặc Nhân sự; công ty xử lý kín đáo và nghiêm túc.', 2, 'Cảm ơn anh/chị.'), C('Trêu lại cho huề.', 0, 'Thế thì loạn mất…'), C('Ráng chịu, đùa thôi mà.', 0, 'Dạ…')])] },

    timesheet: { type: 'find', title: 'Soát bảng chấm công', hint: 'Chạm vào các dòng bất thường (giờ làm chuẩn 08:30 – 17:30, trễ quá 15 phút là lỗi), rồi bấm Xác nhận.', head: ['Nhân viên', 'Vào', 'Ra', 'Ghi chú'], rows: [
      { cells: ['Hà', '08:25', '17:35', ''], bad: false }, { cells: ['Nam', '09:20', '17:30', ''], bad: true },
      { cells: ['Vy', '08:30', '—', ''], bad: true }, { cells: ['Long', '08:40', '17:45', ''], bad: false },
      { cells: ['Mi', '—', '—', 'Nghỉ phép (đã duyệt)'], bad: false }, { cells: ['Sơn', '08:20', '15:00', 'Không có đơn'], bad: true },
      { cells: ['Tí', '10:05', '19:00', ''], bad: true }, { cells: ['Quỳnh', '08:28', '17:31', ''], bad: false }] },

    payroll: { type: 'calc', title: 'Chốt lương (số liệu giả lập)', rules: ['Thực nhận = Lương cơ bản + Phụ cấp + Làm thêm − Bảo hiểm', 'Bảo hiểm người lao động đóng = 10,5% × Lương cơ bản'], rows: [
      { name: 'Nhân viên A', base: 12000000, allow: 1000000, ot: 0 },
      { name: 'Nhân viên B', base: 18000000, allow: 1500000, ot: 900000 },
      { name: 'Nhân viên C', base: 25000000, allow: 2000000, ot: 1200000 }] },

    party: { type: 'budget', title: 'Lên kế hoạch tiệc cuối năm', hint: 'Chọn hạng mục để vui nhất mà không vượt ngân sách (triệu đồng).', budget: 50, items: [
      { name: '🍲 Buffet tối', cost: 22, joy: 30 }, { name: '🎤 Sân khấu & MC', cost: 12, joy: 12 }, { name: '🎁 Bốc thăm trúng thưởng', cost: 15, joy: 24 },
      { name: '🏖️ Xe đi biển trong ngày', cost: 28, joy: 32 }, { name: '📸 Photobooth', cost: 5, joy: 8 }, { name: '🎲 Trò chơi đội nhóm', cost: 6, joy: 13 }, { name: '🎂 Bánh kem khổng lồ', cost: 4, joy: 5 }] },

    supplies: { type: 'select', title: 'Bổ sung văn phòng phẩm', brief: 'Chỉ đặt mua món còn DƯỚI mức tối thiểu. Chọn đúng 3 món.', pick: 3, items: [
      { name: 'Giấy A4', text: 'Còn 2 ream • tối thiểu 10', ok: true }, { name: 'Bút bi', text: 'Còn 60 cây • tối thiểu 20', ok: false },
      { name: 'Mực in', text: 'Còn 0 hộp • tối thiểu 2', ok: true }, { name: 'Kẹp giấy', text: 'Còn 15 hộp • tối thiểu 5', ok: false },
      { name: 'Sổ tay', text: 'Còn 3 cuốn • tối thiểu 12', ok: true }, { name: 'Băng keo', text: 'Còn 8 cuộn • tối thiểu 8', ok: false }] },

    altarOrder: { type: 'order', title: 'Bày lễ trên bàn thờ', hint: 'Bấm lần lượt theo đúng thứ tự.', items: ['Lau dọn bàn thờ', 'Thay chén nước sạch', 'Cắm hoa tươi', 'Bày đĩa trái cây', 'Thắp hương', 'Khấn cầu bình an, buôn may bán đắt'] },
    incense: { type: 'timing', title: 'Thắp 3 nén hương', hint: 'Châm lửa đúng lúc, đừng để hương cháy bùng.', rounds: 3, speed: 0.9 },

    treeOrder: { type: 'order', title: 'Trang trí cây thông', hint: 'Bấm lần lượt theo đúng thứ tự.', items: ['Dựng thân và xoè tán cây', 'Quấn dây đèn', 'Treo quả châu', 'Gắn ngôi sao lên đỉnh', 'Bật đèn thử'] },
    lights: { type: 'timing', title: 'Giăng đèn dọc hành lang', hint: 'Móc dây đèn đúng nhịp để không bị chùng.', rounds: 3, speed: 1.1 },

    happyMenu: { type: 'budget', title: 'Chọn thực đơn Happy Hour', hint: 'Chọn món cho cả công ty vui nhất mà không vượt quỹ (nghìn đồng).', unit: 'k', budget: 3000, items: [
      { name: '🍕 Pizza', cost: 1200, joy: 26 }, { name: '🍗 Gà rán', cost: 1000, joy: 22 }, { name: '🧋 Trà sữa', cost: 900, joy: 24 },
      { name: '🍉 Trái cây dĩa', cost: 500, joy: 12 }, { name: '🥤 Nước ngọt', cost: 400, joy: 8 }, { name: '🦐 Hải sản nướng', cost: 2200, joy: 34 }, { name: '🍿 Bánh snack', cost: 300, joy: 7 }] },
    happyDiet: { type: 'select', title: 'Phần ăn cho bạn kiêng', brief: 'Có một bạn vừa ăn chay vừa dị ứng hải sản. Chọn đúng 3 món bạn ấy ăn được.', pick: 3, items: [
      { name: 'Gỏi cuốn rau nấm', text: 'Rau, bún, nấm • chấm tương đậu', ok: true }, { name: 'Pizza hải sản', text: 'Tôm, mực, phô mai', ok: false },
      { name: 'Trái cây dĩa', text: 'Cam, dưa hấu, nho', ok: true }, { name: 'Gà rán', text: 'Thịt gà tẩm bột', ok: false },
      { name: 'Khoai tây chiên', text: 'Khoai, muối, chiên dầu thực vật', ok: true }, { name: 'Súp nấm nước dùng tôm', text: 'Nấm, ninh cùng đầu tôm', ok: false }] },

    santa: { type: 'sort', title: 'Ghép quà Secret Santa', hint: 'Đọc gợi ý và đặt quà đúng người nhận.', buckets: ['Anh Khoa', 'Chị Linh', 'Anh Dũng'], items: [
      ['🎁 Bàn phím cơ gõ thật êm (để fix bug lúc khuya)', 0], ['🎁 Sổ vẽ ý tưởng và bút màu cho chiến dịch mới', 1], ['🎁 Cà vạt đỏ lấy may khi đi gặp khách hàng', 2],
      ['🎁 Áo in dòng chữ "Chạy được là đừng đụng vào"', 0], ['🎁 Đèn livestream để quay video quảng cáo', 1], ['🎁 Ví đựng danh thiếp chốt đơn', 2]] },

    report: { type: 'dialog', title: 'Báo cáo cuối ngày', turns: [
      T('Sếp Hoàng', 'Hôm nay phòng Nhân sự thế nào?', [C('Dạ xong {done} đầu việc, hài lòng nhân viên {morale}%. Em nêu 2 việc cần anh/chị quyết ạ.', 2, 'Ngắn gọn, có số liệu. Tôi thích.'), C('Dạ bình thường ạ.', 0, 'Bình thường là sao?'), C('Dạ em làm nhiều việc lắm, để em kể từ lúc quẹt thẻ…', 1, 'Tóm tắt thôi nhé.')]),
      T('Sếp Hoàng', 'Làm sao để giữ người tốt hơn?', [C('Khảo sát nội bộ, lộ trình thăng tiến rõ ràng và ghi nhận kịp thời ạ.', 2, 'Gửi tôi kế hoạch tuần sau.'), C('Phát thêm trà sữa ạ.', 1, 'Cũng vui, nhưng chưa đủ.'), C('Ai muốn đi thì cứ đi ạ.', 0, 'Hmm…')])] },
  };
})(typeof window !== 'undefined' ? window : globalThis);
