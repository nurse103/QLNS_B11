// Đồng bộ NCKH với app BM11 (hsccbv103, đơn vị B11).
// Toàn bộ logic đồng bộ chạy ở máy chủ BM11 (/api/sync/run); app này chỉ kích hoạt.

const BM11_URL = ((import.meta as any).env?.VITE_BM11_URL || 'https://hsccbv103.pages.dev').replace(/\/+$/, '');

export interface Bm11SyncReport {
  busy?: boolean;
  at?: string;
  modules?: Record<string, Record<string, number>>;
  warnings?: string[];
  changes?: number;
  error?: string;
}

export const runBm11Sync = async (): Promise<Bm11SyncReport> => {
  const res = await fetch(`${BM11_URL}/api/sync/run`, { method: 'POST' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `BM11 trả lỗi ${res.status}`);
  return data;
};

// Gọi sau mỗi lần thêm/sửa/xóa: gom nhiều thao tác liên tiếp thành 1 lần, không chờ kết quả
let timer: ReturnType<typeof setTimeout> | undefined;
export const triggerBm11Sync = () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    fetch(`${BM11_URL}/api/sync/run`, { method: 'POST', keepalive: true }).catch(() => { /* lần sau sẽ đồng bộ bù */ });
  }, 1500);
};

const LABELS: Record<string, string> = {
  pushed: 'cập nhật lên BM11', created_bm11: 'tạo mới bên BM11', deleted_bm11: 'xóa bên BM11',
  pulled: 'cập nhật từ BM11', created_qlns: 'tạo mới từ BM11', deleted_qlns: 'xóa theo BM11',
};
export const describeReport = (r: Bm11SyncReport) => {
  if (r.busy) return 'BM11 đang đồng bộ, vui lòng thử lại sau ít giây.';
  const sum: Record<string, number> = {};
  Object.values(r.modules || {}).forEach(m => Object.entries(m).forEach(([k, v]) => { sum[k] = (sum[k] || 0) + v; }));
  const parts = Object.entries(LABELS).filter(([k]) => sum[k]).map(([k, l]) => `${sum[k]} ${l}`);
  const msg = parts.length ? `Đã đồng bộ: ${parts.join(', ')}.` : 'Dữ liệu hai bên đã khớp, không có thay đổi.';
  return [msg, ...(r.warnings || [])].join('\n');
};
