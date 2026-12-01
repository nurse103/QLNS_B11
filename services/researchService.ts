import { supabase } from './supabaseClient';
import { triggerBm11Sync } from './bm11SyncService';

// Dịch vụ dùng chung cho các bảng NCKH phụ: bai_bao, hoi_thao, bao_cao_kh, sang_kien.
// Xóa là xóa mềm (deleted_at) để lần đồng bộ BM11 sau biết mà xóa theo.

export type ResearchRecord = Record<string, any> & {
  id: string;
  dsnv_id?: number | null;
  minh_chung?: string[];
  created_at?: string;
  updated_at?: string;
};

export interface ResearchQuery {
  page: number;
  pageSize: number;
  search?: string;
  searchKeys: string[];
  filters?: Record<string, string>;
  year?: string;
}

// PostgREST .or() dùng dấu phẩy/ngoặc làm cú pháp – loại bỏ khỏi từ khóa
const cleanTerm = (s: string) => s.replace(/[,()%*]/g, ' ').trim();

const applyCommon = (q: any, opts: ResearchQuery) => {
  q = q.is('deleted_at', null);
  const term = cleanTerm(opts.search || '');
  if (term) q = q.or(opts.searchKeys.map(k => `${k}.ilike.%${term}%`).join(','));
  Object.entries(opts.filters || {}).forEach(([k, v]) => { if (v) q = q.eq(k, v); });
  if (opts.year) q = q.gte('ngay', `${opts.year}-01-01`).lte('ngay', `${opts.year}-12-31`);
  return q;
};

export const getResearchRecords = async (table: string, opts: ResearchQuery) => {
  const from = (opts.page - 1) * opts.pageSize;
  const { data, error, count } = await applyCommon(
    supabase.from(table).select('*', { count: 'exact' }), opts)
    .order('ngay', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
    .range(from, from + opts.pageSize - 1);
  if (error) throw error;
  return { data: (data || []) as ResearchRecord[], totalCount: count || 0 };
};

// Đếm theo từng giá trị trạng thái (không phân trang, bỏ qua bộ lọc)
export const getResearchStats = async (table: string, statusKey?: string, statuses: string[] = []) => {
  const head = () => supabase.from(table).select('id', { count: 'exact', head: true }).is('deleted_at', null);
  const [total, ...rest] = await Promise.all([head(), ...(statusKey ? statuses : []).map(s => head().eq(statusKey!, s))]);
  const byStatus: Record<string, number> = {};
  statuses.forEach((s, i) => { byStatus[s] = rest[i].count || 0; });
  return { total: total.count || 0, byStatus };
};

// Các giá trị đã dùng trong 1 cột (gợi ý cho ô "combo", vd. Phân loại báo cáo)
export const getDistinctValues = async (table: string, column: string) => {
  const { data, error } = await supabase.from(table).select(column).is('deleted_at', null).not(column, 'is', null).limit(5000);
  if (error) throw error;
  return [...new Set((data || []).map((r: any) => String(r[column]).trim()).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'vi'));
};

const strip = (rec: Partial<ResearchRecord>) => {
  const { id, created_at, updated_at, created_by, deleted_at, bm11_id, bm11_updated_at, ...rest } = rec as any;
  // Chuỗi rỗng → null để cột DATE không lỗi
  Object.keys(rest).forEach(k => { if (rest[k] === '') rest[k] = null; });
  return rest;
};

export const createResearchRecord = async (table: string, rec: Partial<ResearchRecord>, userId?: string) => {
  const { data, error } = await supabase.from(table)
    .insert([{ ...strip(rec), created_by: userId || null }]).select().single();
  if (error) throw error;
  triggerBm11Sync();
  return data as ResearchRecord;
};

export const updateResearchRecord = async (table: string, id: string, rec: Partial<ResearchRecord>) => {
  const { data, error } = await supabase.from(table).update(strip(rec)).eq('id', id).select().single();
  if (error) throw error;
  triggerBm11Sync();
  return data as ResearchRecord;
};

export const deleteResearchRecord = async (table: string, id: string) => {
  const { error } = await supabase.from(table).update({ deleted_at: new Date().toISOString() }).eq('id', id);
  if (error) throw error;
  triggerBm11Sync();
};
