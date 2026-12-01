// Cấu hình các trang NCKH phụ. Key trường trùng với key module bên app BM11 (hsccbv103)
// để đồng bộ 1-1. Danh sách lựa chọn lấy theo BM11.

// combo: ô gõ tự do + gợi ý (lựa chọn mặc định `o` + các giá trị đã dùng trong cột)
export type FieldType = 'text' | 'textarea' | 'select' | 'combo' | 'date' | 'url' | 'person';

export interface ResearchField {
  k: string;
  l: string;
  t?: FieldType;
  o?: string[];
  req?: boolean;
  full?: boolean;      // chiếm cả hàng trong form
  placeholder?: string;
}

export interface ResearchConfig {
  table: string;
  permission: string;  // khóa quyền (bảng permissions.module)
  name: string;        // tên hiển thị
  itemName: string;    // "bài báo", "sáng kiến"...
  titleKey: string;
  personKey: string;   // trường họ tên người đứng tên chính (đi kèm dsnv_id)
  personLabel: string;
  statusKey?: string;  // bỏ trống nếu bảng không có trạng thái
  statuses?: string[];
  doneStatus?: string; // trạng thái "hoàn thành" (tô xanh)
  badgeKeys: string[]; // nhãn nhỏ dưới tiêu đề
  filterKeys: string[];// bộ lọc dạng select (ngoài trạng thái)
  searchKeys: string[];
  dateLabel: string;
  columns?: string[];  // cột bảng (máy tính) theo đúng thứ tự; bỏ trống = bố cục mặc định
  fields: ResearchField[];
}

const GIAI = ['', 'Giải Nhất', 'Giải Nhì', 'Giải Ba', 'Giải Khuyến khích'];

export const RESEARCH_CONFIGS: Record<string, ResearchConfig> = {
  bai_bao: {
    table: 'bai_bao', permission: 'r-articles', name: 'Bài báo', itemName: 'bài báo',
    titleKey: 'ten_bai', personKey: 'tac_gia', personLabel: 'Tác giả chính',
    statusKey: 'trang_thai', statuses: ['Đã gửi', 'Đang phản biện', 'Đã chấp nhận', 'Đã xuất bản'], doneStatus: 'Đã xuất bản',
    badgeKeys: ['tap_chi', 'loai'], filterKeys: ['loai'],
    searchKeys: ['ten_bai', 'tac_gia', 'dong_tac_gia', 'tap_chi'],
    dateLabel: 'Ngày xuất bản',
    fields: [
      { k: 'ten_bai', l: 'Tên bài báo', t: 'textarea', req: true, full: true },
      { k: 'tac_gia', l: 'Tác giả chính', t: 'person', req: true },
      { k: 'dong_tac_gia', l: 'Đồng tác giả', placeholder: 'Ngăn cách bằng dấu phẩy' },
      { k: 'tap_chi', l: 'Tạp chí', req: true },
      { k: 'so_tap', l: 'Số / Tập / Trang' },
      { k: 'loai', l: 'Phân loại', t: 'select', o: ['Trong nước', 'Quốc tế (ISI/Scopus)', 'Quốc tế khác'] },
      { k: 'cap', l: 'Cấp', t: 'select', o: ['Trong nước', 'Quốc tế'] },
      { k: 'trang_thai', l: 'Trạng thái', t: 'select', o: ['Đã gửi', 'Đang phản biện', 'Đã chấp nhận', 'Đã xuất bản'] },
      { k: 'ngay', l: 'Ngày xuất bản', t: 'date', req: true },
      { k: 'link', l: 'Đường dẫn (DOI/URL)', t: 'url', full: true },
      { k: 'ghi_chu', l: 'Ghi chú', t: 'textarea', full: true },
    ],
  },
  hoi_thao: {
    table: 'hoi_thao', permission: 'r-sports', name: 'Hội thao kỹ thuật', itemName: 'hội thao',
    titleKey: 'ten_hoi_nghi', personKey: 'nguoi_tham_du', personLabel: 'Đứng tên chính',
    statusKey: 'trang_thai', statuses: ['Đăng ký', 'Đã tham dự'], doneStatus: 'Đã tham dự',
    badgeKeys: ['cap', 'dat_giai'], filterKeys: ['cap', 'dat_giai'],
    searchKeys: ['ten_hoi_nghi', 'ten_ky_thuat', 'nguoi_tham_du', 'thanh_vien', 'dia_diem'],
    dateLabel: 'Ngày hội thao',
    fields: [
      { k: 'ten_hoi_nghi', l: 'Tên hội thao', t: 'textarea', req: true, full: true },
      { k: 'ten_ky_thuat', l: 'Tên kỹ thuật', full: true },
      { k: 'nguoi_tham_du', l: 'Đứng tên chính', t: 'person', req: true },
      { k: 'thanh_vien', l: 'Người tham dự', placeholder: 'Ngăn cách bằng dấu phẩy' },
      { k: 'dia_diem', l: 'Địa điểm' },
      { k: 'cap', l: 'Cấp', t: 'select', o: ['Bệnh viện', 'Học viện', 'Toàn quân', 'Trong nước', 'Quốc tế'] },
      { k: 'vai_tro', l: 'Vai trò', t: 'select', o: ['Tham dự', 'Báo cáo viên', 'Chủ tọa'] },
      { k: 'dat_giai', l: 'Đạt giải', t: 'select', o: [...GIAI, 'Không đạt giải'] },
      { k: 'trang_thai', l: 'Trạng thái', t: 'select', o: ['Đăng ký', 'Đã tham dự'] },
      { k: 'ngay', l: 'Ngày hội thao', t: 'date', req: true },
      { k: 'ghi_chu', l: 'Ghi chú', t: 'textarea', full: true },
    ],
  },
  bao_cao_kh: {
    table: 'bao_cao_kh', permission: 'r-conference', name: 'Tham dự báo cáo', itemName: 'báo cáo',
    titleKey: 'ten_bao_cao', personKey: 'tac_gia', personLabel: 'Người báo cáo / tác giả',
    statusKey: 'trang_thai', statuses: ['Đăng ký', 'Đã báo cáo'], doneStatus: 'Đã báo cáo',
    badgeKeys: ['cap', 'hinh_thuc'], filterKeys: ['cap', 'hinh_thuc'],
    searchKeys: ['ten_bao_cao', 'tac_gia', 'noi_bao_cao'],
    dateLabel: 'Ngày báo cáo',
    fields: [
      { k: 'ten_bao_cao', l: 'Tên báo cáo', t: 'textarea', req: true, full: true },
      { k: 'tac_gia', l: 'Người báo cáo / tác giả', t: 'person', req: true },
      { k: 'noi_bao_cao', l: 'Hội nghị / buổi sinh hoạt khoa học' },
      { k: 'cap', l: 'Cấp', t: 'select', o: ['Khoa', 'Bệnh viện', 'Toàn quốc', 'Quốc tế'] },
      { k: 'hinh_thuc', l: 'Hình thức', t: 'select', o: ['Báo cáo miệng', 'Poster'] },
      { k: 'trang_thai', l: 'Trạng thái', t: 'select', o: ['Đăng ký', 'Đã báo cáo'] },
      { k: 'ngay', l: 'Ngày báo cáo', t: 'date', req: true },
      { k: 'ghi_chu', l: 'Ghi chú', t: 'textarea', full: true },
    ],
  },
  sang_kien: {
    table: 'sang_kien', permission: 'r-initiatives', name: 'Sáng kiến cải tiến', itemName: 'sáng kiến',
    titleKey: 'ten', personKey: 'tac_gia', personLabel: 'Tác giả',
    statusKey: 'trang_thai', statuses: ['Đăng ký', 'Đã công nhận', 'Đang áp dụng'], doneStatus: 'Đã công nhận',
    badgeKeys: ['cap', 'dat_giai'], filterKeys: ['cap'],
    searchKeys: ['ten', 'tac_gia', 'thanh_vien', 'hieu_qua'],
    dateLabel: 'Ngày đăng ký/công nhận',
    fields: [
      { k: 'ten', l: 'Tên sáng kiến', t: 'textarea', req: true, full: true },
      { k: 'tac_gia', l: 'Tác giả', t: 'person', req: true },
      { k: 'thanh_vien', l: 'Tham gia', placeholder: 'Ngăn cách bằng dấu phẩy' },
      { k: 'cap', l: 'Cấp công nhận', t: 'select', o: ['Cơ sở', 'Ngành', 'Toàn quốc'] },
      { k: 'dat_giai', l: 'Đạt giải / Xếp hạng', t: 'select', o: [...GIAI, 'Xếp loại A', 'Xếp loại B', 'Xếp loại C', 'Không đạt'] },
      { k: 'trang_thai', l: 'Trạng thái', t: 'select', o: ['Đăng ký', 'Đã công nhận', 'Đang áp dụng'] },
      { k: 'ngay', l: 'Ngày (đăng ký/công nhận)', t: 'date', req: true },
      { k: 'hieu_qua', l: 'Hiệu quả áp dụng', t: 'textarea', full: true },
      { k: 'ghi_chu', l: 'Ghi chú', t: 'textarea', full: true },
    ],
  },
  huong_dan_sv: {
    table: 'huong_dan_sv', permission: 'r-students', name: 'Hướng dẫn SV NCKH', itemName: 'đề tài SV',
    titleKey: 'ten_de_tai', personKey: 'nguoi_huong_dan', personLabel: 'Người hướng dẫn',
    statusKey: 'trang_thai', statuses: ['Đang thực hiện', 'Đã hoàn thành'], doneStatus: 'Đã hoàn thành',
    badgeKeys: ['sinh_vien', 'ket_qua'], filterKeys: ['ket_qua', 'cap'],
    searchKeys: ['ten_de_tai', 'sinh_vien', 'truong', 'nguoi_huong_dan'],
    dateLabel: 'Ngày bảo vệ',
    fields: [
      { k: 'ten_de_tai', l: 'Tên đề tài', t: 'textarea', req: true, full: true },
      { k: 'sinh_vien', l: 'Sinh viên', req: true },
      { k: 'truong', l: 'Trường / lớp' },
      { k: 'nguoi_huong_dan', l: 'Người hướng dẫn', t: 'person', req: true },
      { k: 'ket_qua', l: 'Kết quả', t: 'select', o: ['Đang thực hiện', 'Đạt', 'Giải Khuyến khích', 'Giải Ba', 'Giải Nhì', 'Giải Nhất'] },
      { k: 'cap', l: 'Cấp', t: 'select', o: ['Cấp trường', 'Cấp Bộ', 'Toàn quốc'] },
      { k: 'trang_thai', l: 'Trạng thái', t: 'select', o: ['Đang thực hiện', 'Đã hoàn thành'] },
      { k: 'ngay', l: 'Ngày (bảo vệ/nghiệm thu)', t: 'date', req: true },
      { k: 'ghi_chu', l: 'Ghi chú', t: 'textarea', full: true },
    ],
  },
  gv_day_gioi: {
    table: 'gv_day_gioi', permission: 'r-teachers', name: 'Giảng viên dạy giỏi', itemName: 'giảng viên dạy giỏi',
    titleKey: 'ho_ten', personKey: 'ho_ten', personLabel: 'Họ và tên',
    statusKey: 'trang_thai', statuses: ['Đăng ký', 'Đã công nhận'], doneStatus: 'Đã công nhận',
    badgeKeys: ['cap', 'nam_hoc'], filterKeys: ['cap'],
    searchKeys: ['ho_ten', 'nam_hoc', 'quyet_dinh'],
    dateLabel: 'Ngày công nhận',
    fields: [
      { k: 'ho_ten', l: 'Họ và tên', t: 'person', req: true },
      { k: 'cap', l: 'Cấp', t: 'select', o: ['Bộ môn', 'Trường/Học viện', 'Toàn quân/Toàn quốc'] },
      { k: 'nam_hoc', l: 'Năm học', placeholder: 'VD: 2025-2026' },
      { k: 'quyet_dinh', l: 'Số quyết định' },
      { k: 'trang_thai', l: 'Trạng thái', t: 'select', o: ['Đăng ký', 'Đã công nhận'] },
      { k: 'ngay', l: 'Ngày công nhận', t: 'date', req: true },
      { k: 'ghi_chu', l: 'Ghi chú', t: 'textarea', full: true },
    ],
  },
  bao_cao_khac: {
    table: 'bao_cao_khac', permission: 'r-other-reports', name: 'Báo cáo khác', itemName: 'báo cáo',
    titleKey: 'noi_dung', personKey: 'phu_trach', personLabel: 'Phụ trách',
    badgeKeys: ['phan_loai'], filterKeys: ['phan_loai'],
    searchKeys: ['noi_dung', 'phu_trach', 'ghi_chu', 'phan_loai'],
    dateLabel: 'Ngày tháng',
    columns: ['noi_dung', 'ngay', 'phu_trach', 'ghi_chu', 'phan_loai'],
    fields: [
      { k: 'noi_dung', l: 'Nội dung', t: 'textarea', req: true, full: true },
      { k: 'ngay', l: 'Ngày tháng', t: 'date', req: true },
      { k: 'phu_trach', l: 'Phụ trách', t: 'person' },
      { k: 'phan_loai', l: 'Phân loại báo cáo', t: 'combo', o: ['Báo cáo định kỳ', 'Báo cáo đột xuất', 'Báo cáo chuyên đề', 'Khác'], placeholder: 'Chọn hoặc gõ phân loại mới' },
      { k: 'ghi_chu', l: 'Ghi chú', t: 'textarea', full: true },
    ],
  },
};
