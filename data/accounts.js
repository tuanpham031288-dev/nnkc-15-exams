export const ADMIN_ACCOUNT = {
  username: "admin",
  password: "123",
  fullName: "Thầy Tuấn (Giám thị)",
  role: "admin",
};

const HO = ["Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Huỳnh", "Phan", "Vũ", "Đặng", "Bùi"];
const DEM = ["Thị", "Văn", "Ngọc", "Minh", "Thanh", "Quốc", "Anh", "Hồng", "Bảo", "Gia"];
const TEN = ["Hoa", "Tiến", "Kiều", "Hồng", "Lan", "Huy", "Vy", "Nam", "Thảo", "Phúc"];

export const CANDIDATE_ACCOUNTS = Array.from({ length: 50 }, (_, idx) => {
  const num = String(idx + 1).padStart(2, "0");
  return {
    username: `B1NNKC${num}`,
    password: `2027${num}`,
    fullName: `${HO[idx % HO.length]} ${DEM[Math.floor(idx / 5) % DEM.length]} ${TEN[(idx * 3) % TEN.length]}`,
    gender: idx % 2 === 0 ? "Nữ" : "Nam",
    sbd: `HUE270${num}`,
    role: "student",
  };
});
