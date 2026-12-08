/* Nhân vật (hoàn toàn hư cấu). face: góc quay (độ), 0 = nhìn về hướng nam. */
(function (root) {
  const HR = (root.HR = root.HR || {});
  const P = (name, role, x, z, face, look, extra) => Object.assign({ name, role, x, z, face }, look, extra || {});
  const L = (shirt, hair, style, pants, skin) => ({ shirt, hair, style, pants: pants || 0x2b3040, skin: skin || 0xf1c7a3 });

  const NPCS = {
    boss: P('Sếp Hoàng', 'Giám đốc', -18, -14.5, 0, L(0x22283a, 0x4a4a4a, 'short'), { seated: true,
      talk: ['Con người là tài sản lớn nhất của công ty.', 'Nhớ cuối ngày báo cáo cho tôi nhé.'] }),
    thao: P('Chị Thảo', 'Trưởng phòng Nhân sự', -16, 1.4, 180, L(0xf4f1ec, 0x2a1c14, 'bun'), { seated: true,
      talk: ['Cứ nhìn danh sách việc bên trái mà làm em nhé.', 'Mệt thì ra pantry làm ly cà phê.'] }),
    na: P('Bé Na', 'Lễ tân', 5.9, 11.5, 0, L(0xe86a7a, 0x3a2418, 'long'),
      { talk: ['Chào buổi sáng ạ!', 'Hôm nay có khách đến phỏng vấn đó anh/chị.'] }),
    van: P('Chị Vân', 'Kế toán trưởng', -11, 1, 180, L(0x7cb08a, 0x1d1512, 'bun'), { seated: true,
      talk: ['Bảng công phải khớp thì lương mới đúng.', 'Cuối tháng là mùa cao điểm đó.'] }),
    khoa: P('Anh Khoa', 'Trưởng nhóm Kỹ thuật', 2, 1, 180, L(0x39507e, 0x141414, 'short'), { seated: true,
      talk: ['Đang fix bug, chờ xíu nha…', 'Team mình cần tuyển thêm 1 tester.'] }),
    ti: P('Bạn Tí', 'Lập trình viên', 7, 4.8, 180, L(0x8f6fd1, 0x241a12, 'short'), { seated: true,
      talk: ['Code chạy rồi mà không biết vì sao…', 'Chiều nay team có ăn gì không ta?'] }),
    linh: P('Chị Linh', 'Trưởng nhóm Marketing', 13.5, 1, 180, L(0xf2a93b, 0x6a3b1f, 'long'), { seated: true,
      talk: ['Chiến dịch mới sắp chạy, bận xỉu!', 'Tiệc cuối năm nhớ làm cho vui nha.'] }),
    phuc: P('Anh Phúc', 'Quản trị IT', -7.5, 14.5, 180, L(0x4b5563, 0x101010, 'short'), { seated: true,
      talk: ['Đã thử tắt đi bật lại chưa?', 'Laptop cho người mới mình chuẩn bị rồi.'] }),
    dung: P('Anh Dũng', 'Trưởng nhóm Kinh doanh', 14, 14, 180, L(0xc6544a, 0x1a1210, 'short'), { seated: true,
      talk: ['Chốt thêm một hợp đồng nữa rồi!', 'KPI tháng này căng lắm.'] }),
    quynh: P('Bạn Quỳnh', 'Nhân viên CSKH', -18.5, 13, 20, L(0x9bc4e8, 0x2e1d16, 'long'),
      { talk: ['Haiz… dạo này mình hơi đuối.', 'Ngồi đây một chút cho nhẹ đầu.'] }),
    an: P('Ứng viên An', 'Ứng viên Marketing', -2.4, 14.2, 90, L(0xffffff, 0x1b120e, 'short', 0x1f2937), { task: 'interview',
      talk: ['Em hơi hồi hộp ạ.'] }),
    bao: P('Bạn Bảo', 'Nhân viên mới', 1, 14, 180, L(0x48c9a9, 0x3b2316, 'short'), { task: 'onboarding',
      talk: ['Ngày đầu đi làm, em vui lắm ạ!'] }),
  };

  /* Đồng nghiệp làm nền. seated: ngồi tại bàn; walk: đi qua lại giữa các điểm. */
  const EXTRAS = [
    P('', '', 0, 1, 180, L(0x6aa9d8, 0x151515, 'short'), { seated: true }),
    P('', '', 9, 1, 180, L(0xd8d8d8, 0x5a3820, 'long'), { seated: true }),
    P('', '', 0, 4.8, 180, L(0x5d8f6a, 0x151515, 'short'), { seated: true }),
    P('', '', -7.4, 1, 180, L(0xe0b4c4, 0x2a1a10, 'long'), { seated: true }),
    P('', '', 16.5, 1, 180, L(0x7b68b5, 0x101010, 'bun'), { seated: true }),
    P('', '', 11, 14, 180, L(0xe8e2d0, 0x2b1d14, 'short'), { seated: true }),
    P('', '', 17, 17, 180, L(0x51739c, 0x161010, 'long'), { seated: true }),
    P('', '', -15, -5, 0, L(0xb9c46a, 0x2a1a10, 'short'), { walk: [[-15, -5], [14, -5]] }),
    P('', '', 20, 8.5, 0, L(0xd97757, 0x101010, 'long'), { walk: [[20, 8.5], [-16, 8.5]] }),
    P('', '', -3.5, -5, 0, L(0x8aa0b8, 0x3a2418, 'bun'), { walk: [[-3.5, -5], [-3.5, 8.5], [6, 8.5], [-3.5, 8.5]] }),
  ];

  HR.people = { NPCS, EXTRAS };
})(typeof window !== 'undefined' ? window : globalThis);
