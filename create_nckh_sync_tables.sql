-- ============================================================
-- BẢNG NCKH CÒN THIẾU + CỘT ĐỒNG BỘ VỚI APP BM11 (hsccbv103, đơn vị B11)
-- Chạy trong Supabase → SQL Editor. Chạy lại nhiều lần vẫn an toàn.
--
--   Menu QLNS            Bảng QLNS     Module BM11
--   Đề tài NCKH          nckh          nckh        (đã có – bổ sung cột)
--   Bài báo              bai_bao       bai_bao     (mới)
--   Hội thao kỹ thuật    hoi_thao      hnkh        (mới)
--   Tham dự báo cáo      bao_cao_kh    bao_cao_kh  (mới)
--   Sáng kiến            sang_kien     sang_kien   (mới – chưa có trong menu)
--
-- Tên cột giữ giống key trong BM11 để việc đồng bộ ánh xạ 1-1.
-- Cột chung cho đồng bộ:
--   bm11_id          : id bản ghi bên BM11 (NULL = chưa đẩy lên)
--   bm11_updated_at  : updated_at bên BM11 tại lần đồng bộ gần nhất
--   deleted_at       : xóa mềm, để lần đồng bộ sau xóa theo bên kia
--   dsnv_id          : người đứng tên chính (khớp theo họ tên với dsnv)
-- ============================================================

-- Hàm cập nhật updated_at tự động
CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS trigger AS $$
BEGIN NEW.updated_at := now(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

-- ---------- 1. Bài báo ----------
CREATE TABLE IF NOT EXISTS public.bai_bao (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    dsnv_id BIGINT REFERENCES public.dsnv(id) ON DELETE SET NULL,
    ten_bai TEXT NOT NULL,
    tac_gia TEXT,                 -- tác giả chính (họ tên)
    dong_tac_gia TEXT,            -- đồng tác giả
    tap_chi TEXT,
    so_tap TEXT,                  -- Số / Tập / Trang
    loai TEXT,                    -- Trong nước | Quốc tế (ISI/Scopus) | Quốc tế khác
    cap TEXT,                     -- Trong nước | Quốc tế
    trang_thai TEXT,              -- Đã gửi | Đang phản biện | Đã chấp nhận | Đã xuất bản
    ngay DATE,                    -- ngày xuất bản
    link TEXT,                    -- DOI/URL
    ghi_chu TEXT,
    minh_chung JSONB DEFAULT '[]'::jsonb,
    bm11_id TEXT UNIQUE,
    bm11_updated_at TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ,
    created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- 2. Hội thao kỹ thuật (BM11: hnkh) ----------
CREATE TABLE IF NOT EXISTS public.hoi_thao (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    dsnv_id BIGINT REFERENCES public.dsnv(id) ON DELETE SET NULL,
    ten_hoi_nghi TEXT NOT NULL,   -- tên hội thao
    ten_ky_thuat TEXT,
    nguoi_tham_du TEXT,           -- đứng tên chính (họ tên)
    thanh_vien TEXT,              -- người tham dự khác
    dia_diem TEXT,
    cap TEXT,                     -- Bệnh viện | Học viện | Toàn quân | Trong nước | Quốc tế
    vai_tro TEXT,                 -- Tham dự | Báo cáo viên | Chủ tọa
    dat_giai TEXT,                -- Giải Nhất ... Không đạt giải
    trang_thai TEXT,              -- Đăng ký | Đã tham dự
    ngay DATE,
    ghi_chu TEXT,
    minh_chung JSONB DEFAULT '[]'::jsonb,
    bm11_id TEXT UNIQUE,
    bm11_updated_at TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ,
    created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- 3. Tham dự báo cáo (BM11: Báo cáo khoa học) ----------
CREATE TABLE IF NOT EXISTS public.bao_cao_kh (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    dsnv_id BIGINT REFERENCES public.dsnv(id) ON DELETE SET NULL,
    ten_bao_cao TEXT NOT NULL,
    tac_gia TEXT,                 -- người báo cáo / tác giả (họ tên)
    noi_bao_cao TEXT,             -- hội nghị / buổi sinh hoạt khoa học
    cap TEXT,                     -- Khoa | Bệnh viện | Toàn quốc | Quốc tế
    hinh_thuc TEXT,               -- Báo cáo miệng | Poster
    trang_thai TEXT,              -- Đăng ký | Đã báo cáo
    ngay DATE,
    ghi_chu TEXT,
    minh_chung JSONB DEFAULT '[]'::jsonb,
    bm11_id TEXT UNIQUE,
    bm11_updated_at TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ,
    created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- 4. Sáng kiến cải tiến ----------
CREATE TABLE IF NOT EXISTS public.sang_kien (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    dsnv_id BIGINT REFERENCES public.dsnv(id) ON DELETE SET NULL,
    ten TEXT NOT NULL,
    tac_gia TEXT,                 -- họ tên tác giả
    thanh_vien TEXT,              -- người tham gia
    cap TEXT,                     -- Cơ sở | Ngành | Toàn quốc
    dat_giai TEXT,                -- Giải Nhất ... Xếp loại A/B/C | Không đạt
    trang_thai TEXT,              -- Đăng ký | Đã công nhận | Đang áp dụng
    ngay DATE,
    hieu_qua TEXT,
    ghi_chu TEXT,
    minh_chung JSONB DEFAULT '[]'::jsonb,
    bm11_id TEXT UNIQUE,
    bm11_updated_at TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ,
    created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- 5. Bổ sung cho bảng nckh đã có ----------
-- nckh của QLNS lưu mỗi người 1 dòng; BM11 lưu mỗi đề tài 1 dòng.
-- Các dòng cùng đề tài dùng chung bm11_id (nên KHÔNG unique).
ALTER TABLE public.nckh ADD COLUMN IF NOT EXISTS thanh_vien TEXT;
ALTER TABLE public.nckh ADD COLUMN IF NOT EXISTS ghi_chu TEXT;
ALTER TABLE public.nckh ADD COLUMN IF NOT EXISTS bm11_id TEXT;
ALTER TABLE public.nckh ADD COLUMN IF NOT EXISTS bm11_updated_at TIMESTAMPTZ;
ALTER TABLE public.nckh ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS idx_nckh_bm11_id ON public.nckh(bm11_id);
-- BM11 có thêm trạng thái 'Đăng ký'
ALTER TABLE public.nckh DROP CONSTRAINT IF EXISTS nckh_trang_thai_check;
ALTER TABLE public.nckh ADD CONSTRAINT nckh_trang_thai_check
    CHECK (trang_thai IN ('Đăng ký', 'Đang thực hiện', 'Đã nghiệm thu'));

-- ---------- Trigger updated_at + RLS (giống nckh: app dùng anon key) ----------
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['nckh', 'bai_bao', 'hoi_thao', 'bao_cao_kh', 'sang_kien'] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%1$s_updated_at ON public.%1$I', t);
    EXECUTE format('CREATE TRIGGER trg_%1$s_updated_at BEFORE UPDATE ON public.%1$I
                    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at()', t);
    EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%1$s_dsnv ON public.%1$I(dsnv_id)', t);
    EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%1$s_updated ON public.%1$I(updated_at)', t);
    IF t <> 'nckh' THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
      EXECUTE format('DROP POLICY IF EXISTS %1$s_all ON public.%1$I', t);
      EXECUTE format('CREATE POLICY %1$s_all ON public.%1$I FOR ALL USING (true) WITH CHECK (true)', t);
    END IF;
  END LOOP;
END $$;

-- Báo PostgREST nạp lại schema để API thấy bảng mới ngay
NOTIFY pgrst, 'reload schema';
