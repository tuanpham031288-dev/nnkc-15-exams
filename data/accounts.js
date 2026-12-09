export const ADMIN_ACCOUNT = {
  username: "admin",
  password: "123",
  fullName: "Thầy Tuấn (Giám thị)",
  role: "admin",
};

const HO = ["Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Huỳnh", "Phan", "Vũ", "Đặng", "Bùi"];
const DEM = ["Thị", "Văn", "Ngọc", "Minh", "Thanh", "Quốc", "Anh", "Hồng", "Bảo", "Gia"];
const TEN = ["Hoa", "Tiến", "Kiều", "Hồng", "Lan", "Huy", "Vy", "Nam", "Thảo", "Phúc"];

// Sửa mật khẩu riêng cho từng tài khoản tại đây (không cần đụng tới vòng lặp bên dưới)
const CUSTOM_PASSWORDS = {
  B1NNKC01: "Hoa2027!",
  B1NNKC02: "Tien@2027",
  // B1NNKC03: "MatKhauMoi",
};

export const CANDIDATE_ACCOUNTS = Array.from({ length: 30 }, (_, idx) => {
  const num = String(idx + 1).padStart(2, "0");
  const username = `B1NNKC${num}`;
  return {
    username,
    password: CUSTOM_PASSWORDS[username] ?? `2027${num}`,
    fullName: `${HO[idx % HO.length]} ${DEM[Math.floor(idx / 5) % DEM.length]} ${TEN[(idx * 3) % TEN.length]}`,
    gender: idx % 2 === 0 ? "Nữ" : "Nam",
    sbd: `HUE270${num}`,
    role: "student",
  };
});
