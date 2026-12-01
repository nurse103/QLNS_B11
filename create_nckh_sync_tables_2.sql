-- ============================================================
-- BẢNG NCKH BỔ SUNG (đợt 2) – đồng bộ với app BM11 (hsccbv103, đơn vị B11)
-- Chạy trong Supabase → SQL Editor SAU create_nckh_sync_tables.sql. Chạy lại vẫn an toàn.
--
--   Menu QLNS               Bảng QLNS      Module BM11
--   Hướng dẫn SV NCKH       huong_dan_sv   huong_dan_sv
--   Giảng viên dạy giỏi     gv_day_gioi    gv_day_gioi
--   Báo cáo khác            bao_cao_khac   bao_cao_khac (mới ở cả 2 app)
-- ============================================================

-- ---------- 1. Hướng dẫn sinh viên NCKH ----------
CREATE TABLE IF NOT EXISTS public.huong_dan_sv (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    dsnv_id BIGINT REFERENCES public.dsnv(id) ON DELETE SET NULL,
    ten_de_tai TEXT NOT NULL,
    sinh_vien TEXT,
    truong TEXT,                  -- trường / lớp
    nguoi_huong_dan TEXT,         -- họ tên người hướng dẫn
    ket_qua TEXT,                 -- Đang thực hiện | Đạt | Giải KK/Ba/Nhì/Nhất
    cap TEXT,                     -- Cấp trường | Cấp Bộ | Toàn quốc
    trang_thai TEXT,              -- Đang thực hiện | Đã hoàn thành
    ngay DATE,                    -- ngày bảo vệ / nghiệm thu
    ghi_chu TEXT,
    minh_chung JSONB DEFAULT '[]'::jsonb,
    bm11_id TEXT UNIQUE,
    bm11_updated_at TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ,
    created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- 2. Giảng viên dạy giỏi ----------
CREATE TABLE IF NOT EXISTS public.gv_day_gioi (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    dsnv_id BIGINT REFERENCES public.dsnv(id) ON DELETE SET NULL,
    ho_ten TEXT NOT NULL,
    cap TEXT,                     -- Bộ môn | Trường/Học viện | Toàn quân/Toàn quốc
    nam_hoc TEXT,
    quyet_dinh TEXT,              -- số quyết định
    trang_thai TEXT,              -- Đăng ký | Đã công nhận
    ngay DATE,                    -- ngày công nhận
    ghi_chu TEXT,
    minh_chung JSONB DEFAULT '[]'::jsonb,
    bm11_id TEXT UNIQUE,
    bm11_updated_at TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ,
    created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- 3. Báo cáo khác ----------
CREATE TABLE IF NOT EXISTS public.bao_cao_khac (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    dsnv_id BIGINT REFERENCES public.dsnv(id) ON DELETE SET NULL,
    noi_dung TEXT NOT NULL,
    ngay DATE,                    -- ngày tháng
    phu_trach TEXT,               -- họ tên người phụ trách
    ghi_chu TEXT,
    phan_loai TEXT,               -- phân loại báo cáo (người dùng tự thêm)
    minh_chung JSONB DEFAULT '[]'::jsonb,
    bm11_id TEXT UNIQUE,
    bm11_updated_at TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ,
    created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- Trigger updated_at + chỉ mục + RLS (giống các bảng NCKH khác) ----------
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['huong_dan_sv', 'gv_day_gioi', 'bao_cao_khac'] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%1$s_updated_at ON public.%1$I', t);
    EXECUTE format('CREATE TRIGGER trg_%1$s_updated_at BEFORE UPDATE ON public.%1$I
                    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at()', t);
    EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%1$s_dsnv ON public.%1$I(dsnv_id)', t);
    EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%1$s_updated ON public.%1$I(updated_at)', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('DROP POLICY IF EXISTS %1$s_all ON public.%1$I', t);
    EXECUTE format('CREATE POLICY %1$s_all ON public.%1$I FOR ALL USING (true) WITH CHECK (true)', t);
  END LOOP;
END $$;

NOTIFY pgrst, 'reload schema';
