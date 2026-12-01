import React, { useEffect, useMemo, useState } from 'react';
import {
    BookOpen, Plus, Search, Edit, Trash2, Save, X, ChevronLeft, ChevronRight,
    Paperclip, FileDown, Upload, Copy, ExternalLink, Calendar, User, CheckCircle2, Clock,
} from 'lucide-react';
import {
    getResearchRecords, getResearchStats, getDistinctValues, createResearchRecord,
    updateResearchRecord, deleteResearchRecord, ResearchRecord,
} from '../../services/researchService';
import { uploadNCKHFiles } from '../../services/nckhService';
import { getPersonnel } from '../../services/personnelService';
import { usePermissions } from '../../hooks/usePermissions';
import { Employee } from '../../types';
import { RESEARCH_CONFIGS, ResearchField } from './researchConfigs';
import { Bm11SyncButton } from './Bm11SyncButton';

const PAGE_SIZE = 10;
const fmtDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString('vi-VN') : '—');
const thisYear = new Date().getFullYear();
const YEARS = Array.from({ length: 10 }, (_, i) => String(thisYear - i));

const inputCls = 'w-full bg-white border-2 border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 focus:border-[#009900] focus:ring-4 focus:ring-green-50 outline-none transition-all shadow-sm';
const labelCls = 'block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 px-1';
const filterCls = 'px-4 py-2.5 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-[#009900] outline-none font-bold text-[10px] uppercase tracking-wider text-slate-500 appearance-none shadow-sm cursor-pointer min-w-[130px]';
const STAT_COLORS = ['bg-amber-50 text-amber-600', 'bg-sky-50 text-sky-600', 'bg-violet-50 text-violet-600', 'bg-emerald-50 text-emerald-600'];

const fileIcon = (url: string) => {
    const ext = url.split('?')[0].split('.').pop()?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext || '')) return <Upload size={14} className="text-pink-500" />;
    if (ext === 'pdf') return <Paperclip size={14} className="text-rose-500" />;
    return <FileDown size={14} className="text-blue-500" />;
};

export const ResearchRecordsModule = ({ type }: { type: keyof typeof RESEARCH_CONFIGS }) => {
    const cfg = RESEARCH_CONFIGS[type];
    const { can_add, can_edit, can_delete } = usePermissions(cfg.permission);
    const fieldOf = (k: string) => cfg.fields.find(f => f.k === k);
    const statusKey = cfg.statusKey || '';   // bảng không có trạng thái (vd. Báo cáo khác) → ''
    const statuses = statusKey ? cfg.statuses || [] : [];
    const comboKeys = cfg.fields.filter(f => f.t === 'combo').map(f => f.k);
    // Gợi ý cho ô combo = lựa chọn mặc định + giá trị đã dùng trong cột
    const [used, setUsed] = useState<Record<string, string[]>>({});
    const optionsOf = (f?: ResearchField) => {
        if (!f) return [];
        const base = (f.o || []).filter(Boolean);
        return f.t === 'combo' ? [...base, ...(used[f.k] || []).filter(v => !base.includes(v))] : base;
    };

    const [list, setList] = useState<ResearchRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalCount, setTotalCount] = useState(0);
    const [stats, setStats] = useState<{ total: number; byStatus: Record<string, number> }>({ total: 0, byStatus: {} });
    const [page, setPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [debounced, setDebounced] = useState('');
    const [filters, setFilters] = useState<Record<string, string>>({});
    const [year, setYear] = useState('');
    const [personnel, setPersonnel] = useState<Employee[]>([]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState<Partial<ResearchRecord>>({});
    const [personSearch, setPersonSearch] = useState('');
    const [showSuggest, setShowSuggest] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [selected, setSelected] = useState<ResearchRecord | null>(null);

    useEffect(() => {
        const h = setTimeout(() => { setDebounced(searchTerm); setPage(1); }, 400);
        return () => clearTimeout(h);
    }, [searchTerm]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [res, st] = await Promise.all([
                getResearchRecords(cfg.table, { page, pageSize: PAGE_SIZE, search: debounced, searchKeys: cfg.searchKeys, filters, year }),
                getResearchStats(cfg.table, statusKey, statuses),
            ]);
            setList(res.data);
            setTotalCount(res.totalCount);
            setStats(st);
            if (comboKeys.length) {
                const vals = await Promise.all(comboKeys.map(k => getDistinctValues(cfg.table, k)));
                setUsed(Object.fromEntries(comboKeys.map((k, i) => [k, vals[i]])));
            }
        } catch (err) {
            console.error(`Failed to fetch ${cfg.table}`, err);
        } finally {
            setLoading(false);
        }
    };

    // Route truyền key={type} nên đổi trang là mount lại, không cần reset state
    useEffect(() => { fetchData(); }, [page, debounced, filters, year]);

    useEffect(() => {
        getPersonnel().then(setPersonnel).catch(err => console.error('Failed to fetch personnel', err));
    }, []);

    const personMatches = useMemo(() => {
        const q = personSearch.trim().toLowerCase();
        if (!q) return [];
        return personnel.filter(p => p.ho_va_ten?.toLowerCase().includes(q)).slice(0, 30);
    }, [personSearch, personnel]);

    const setField = (k: string, v: any) => setFormData(prev => ({ ...prev, [k]: v }));

    const openForm = (data: Partial<ResearchRecord>) => {
        setFormData(data);
        setPersonSearch(data[cfg.personKey] || '');
        setShowSuggest(false);
        setIsModalOpen(true);
    };

    const handleAddNew = () => openForm({
        ...(statusKey ? { [statusKey]: statuses[0] } : {}),
        ngay: new Date().toISOString().split('T')[0],
        minh_chung: [],
    });

    const handleClone = (item: ResearchRecord) => {
        const { id, created_at, updated_at, bm11_id, bm11_updated_at, ...rest } = item as any;
        openForm({ ...rest, [cfg.titleKey]: `${rest[cfg.titleKey] || ''} (Bản sao)` });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const missing = cfg.fields.filter(f => f.req && !String(formData[f.k] ?? '').trim()).map(f => f.l);
        if (missing.length) { alert(`Vui lòng nhập: ${missing.join(', ')}`); return; }
        setSaving(true);
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            if (formData.id) await updateResearchRecord(cfg.table, formData.id, formData);
            else await createResearchRecord(cfg.table, formData, user.id);
            setIsModalOpen(false);
            setFormData({});
            fetchData();
        } catch (err: any) {
            console.error('Submit failed:', err);
            alert(`Lưu thất bại: ${err?.message || 'lỗi không xác định'}`);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (item: ResearchRecord) => {
        if (!window.confirm(`Xóa ${cfg.itemName} "${item[cfg.titleKey]}"?`)) return;
        try {
            await deleteResearchRecord(cfg.table, item.id);
            fetchData();
        } catch (err) {
            console.error('Delete failed:', err);
            alert('Xóa thất bại!');
        }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        e.target.value = '';
        if (!files.length) return;
        setUploading(true);
        try {
            const urls = await uploadNCKHFiles(files);
            setFormData(prev => ({ ...prev, minh_chung: [...(prev.minh_chung || []), ...urls] }));
        } catch (err) {
            console.error('Upload failed', err);
            alert('Tải lên tệp thất bại!');
        } finally {
            setUploading(false);
        }
    };

    const totalPages = Math.ceil(totalCount / PAGE_SIZE);
    const statusBadge = (s?: string) => {
        if (!s) return null;
        const done = s === cfg.doneStatus;
        return (
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border ${done ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-amber-100 text-amber-700 border-amber-200'}`}>
                {done ? <CheckCircle2 size={10} className="mr-1.5" /> : <Clock size={10} className="mr-1.5" />}{s}
            </span>
        );
    };
    const badges = (item: ResearchRecord) => cfg.badgeKeys.filter(k => item[k]).map(k => (
        <span key={k} className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded uppercase tracking-tighter border border-emerald-100 max-w-[260px] truncate">{item[k]}</span>
    ));

    const renderField = (f: ResearchField) => {
        const val = formData[f.k] ?? '';
        if (f.t === 'person') {
            return (
                <div className="relative">
                    <User className="absolute left-4 top-4 text-slate-400" size={16} />
                    <input
                        type="text"
                        placeholder="Tìm tên nhân viên hoặc nhập họ tên..."
                        value={personSearch}
                        onChange={e => {
                            setPersonSearch(e.target.value);
                            setShowSuggest(true);
                            // Nhập tay (người ngoài khoa) → bỏ liên kết dsnv
                            setFormData(prev => ({ ...prev, [f.k]: e.target.value, dsnv_id: null }));
                        }}
                        onFocus={() => setShowSuggest(true)}
                        onBlur={() => setTimeout(() => setShowSuggest(false), 150)}
                        className={`${inputCls} pl-12`}
                    />
                    {formData.dsnv_id ? (
                        <p className="text-[10px] text-emerald-600 font-bold mt-1 px-1">✓ Đã liên kết danh sách nhân viên</p>
                    ) : personSearch ? (
                        <p className="text-[10px] text-slate-400 font-medium mt-1 px-1">Chưa liên kết nhân viên — chọn từ gợi ý nếu là người trong khoa</p>
                    ) : null}
                    {showSuggest && personMatches.length > 0 && (
                        <div className="absolute z-50 w-full mt-2 bg-white border border-slate-100 rounded-2xl shadow-2xl max-h-60 overflow-y-auto custom-scrollbar">
                            {personMatches.map(p => (
                                <button
                                    key={p.id}
                                    type="button"
                                    onMouseDown={e => e.preventDefault()}
                                    onClick={() => {
                                        setFormData(prev => ({ ...prev, dsnv_id: p.id, [f.k]: p.ho_va_ten }));
                                        setPersonSearch(p.ho_va_ten);
                                        setShowSuggest(false);
                                    }}
                                    className="w-full text-left px-5 py-3 text-sm font-bold text-slate-700 hover:bg-green-50 hover:text-[#009900] transition-colors border-b border-slate-50 last:border-none"
                                >
                                    {p.ho_va_ten}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            );
        }
        if (f.t === 'textarea') {
            return <textarea rows={f.k === cfg.titleKey ? 3 : 2} value={val} placeholder={f.placeholder} onChange={e => setField(f.k, e.target.value)} className={inputCls} />;
        }
        if (f.t === 'select') {
            // Giữ cả giá trị lạ (vd. đồng bộ từ BM11) để không mất dữ liệu
            const opts = [...(f.o || [])];
            if (val && !opts.includes(val)) opts.push(val);
            return (
                <select value={val} onChange={e => setField(f.k, e.target.value)} className={`${inputCls} cursor-pointer`}>
                    {!opts.includes('') && <option value="">— Chọn —</option>}
                    {opts.map(o => <option key={o} value={o}>{o || '— Không —'}</option>)}
                </select>
            );
        }
        if (f.t === 'combo') {
            // Gõ tự do để thêm phân loại mới; datalist gợi ý các giá trị có sẵn
            return (
                <>
                    <input type="text" list={`opts-${f.k}`} value={val} placeholder={f.placeholder} onChange={e => setField(f.k, e.target.value)} className={inputCls} />
                    <datalist id={`opts-${f.k}`}>{optionsOf(f).map(o => <option key={o} value={o} />)}</datalist>
                </>
            );
        }
        if (f.t === 'date') {
            return (
                <div className="relative">
                    <Calendar className="absolute left-4 top-4 text-slate-400" size={16} />
                    <input type="date" value={val ? String(val).slice(0, 10) : ''} onChange={e => setField(f.k, e.target.value)} className={`${inputCls} pl-12`} />
                </div>
            );
        }
        return <input type={f.t === 'url' ? 'url' : 'text'} value={val} placeholder={f.placeholder} onChange={e => setField(f.k, e.target.value)} className={inputCls} />;
    };

    const detailRows = (item: ResearchRecord) => cfg.fields
        .filter(f => f.k !== cfg.titleKey && item[f.k])
        .map(f => (
            <div key={f.k} className={`p-4 bg-slate-50 rounded-2xl ${f.full ? 'col-span-2' : ''}`}>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{f.l}</p>
                {f.t === 'url'
                    ? <a href={item[f.k]} target="_blank" rel="noreferrer" className="font-bold text-blue-600 text-sm break-all">{item[f.k]}</a>
                    : <p className="font-bold text-slate-700 text-sm whitespace-pre-line">{f.t === 'date' ? fmtDate(item[f.k]) : item[f.k]}</p>}
            </div>
        ));

    const filesList = (urls: string[]) => (
        <div className="space-y-2">
            {urls.map((url, idx) => (
                <a key={idx} href={url} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3 bg-white border border-slate-100 rounded-xl text-sm font-bold text-blue-600 hover:bg-blue-50 transition-colors">
                    <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center">{fileIcon(url)}</div>
                    <span className="flex-1 truncate">Minh chứng {idx + 1}</span>
                    <ExternalLink size={14} className="text-slate-400" />
                </a>
            ))}
        </div>
    );

    // TT + cột dữ liệu + Thao tác
    const colCount = 2 + (cfg.columns ? cfg.columns.length : (statusKey ? 4 : 3));

    return (
        <div className="space-y-6 animate-fade-in pb-20">
            {/* Thống kê nhanh */}
            <div className={`grid grid-cols-2 gap-4 ${statuses.length >= 3 ? 'md:grid-cols-5' : 'md:grid-cols-3'}`}>
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0"><BookOpen size={24} /></div>
                    <div className="min-w-0">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">Tổng {cfg.itemName}</p>
                        <p className="text-2xl font-black text-slate-800">{stats.total}</p>
                    </div>
                </div>
                {statuses.map((s, i) => (
                    <button
                        key={s}
                        type="button"
                        onClick={() => { setFilters(prev => ({ ...prev, [statusKey]: prev[statusKey] === s ? '' : s })); setPage(1); }}
                        className={`bg-white p-4 rounded-2xl shadow-sm border flex items-center gap-4 text-left transition-all hover:shadow-md ${filters[statusKey] === s ? 'border-[#009900] ring-2 ring-green-50' : 'border-slate-100'}`}
                    >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${s === cfg.doneStatus ? 'bg-emerald-50 text-emerald-600' : STAT_COLORS[i % STAT_COLORS.length]}`}>
                            {s === cfg.doneStatus ? <CheckCircle2 size={24} /> : <Clock size={24} />}
                        </div>
                        <div className="min-w-0">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate">{s}</p>
                            <p className="text-2xl font-black text-slate-800">{stats.byStatus[s] || 0}</p>
                        </div>
                    </button>
                ))}
            </div>

            {/* Tìm kiếm & lọc */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder={`Tìm ${cfg.itemName}, tác giả...`}
                            className="pl-10 pr-4 py-2.5 w-full bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-[#009900] outline-none font-medium text-sm text-slate-700"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        {statusKey && (
                            <select className={filterCls} value={filters[statusKey] || ''} onChange={e => { setFilters(p => ({ ...p, [statusKey]: e.target.value })); setPage(1); }}>
                                <option value="">Tất cả trạng thái</option>
                                {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        )}
                        {cfg.filterKeys.map(k => {
                            const f = fieldOf(k);
                            return (
                                <select key={k} className={filterCls} value={filters[k] || ''} onChange={e => { setFilters(p => ({ ...p, [k]: e.target.value })); setPage(1); }}>
                                    <option value="">{f?.l}: tất cả</option>
                                    {optionsOf(f).map(o => <option key={o} value={o}>{o}</option>)}
                                </select>
                            );
                        })}
                        <select className={filterCls} value={year} onChange={e => { setYear(e.target.value); setPage(1); }}>
                            <option value="">Tất cả năm</option>
                            {YEARS.map(y => <option key={y} value={y}>Năm {y}</option>)}
                        </select>
                        {can_add && <Bm11SyncButton onDone={fetchData} />}
                        {can_add && (
                            <button onClick={handleAddNew} className="px-6 py-2.5 bg-[#009900] text-white rounded-xl flex items-center justify-center gap-2 hover:bg-[#007700] transition-all shadow-lg shadow-green-100 font-bold text-sm whitespace-nowrap">
                                <Plus size={18} /> Thêm {cfg.itemName}
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Danh sách */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                {/* Bảng – máy tính */}
                <div className="hidden lg:block overflow-x-auto">
                    <table className="w-full text-sm text-left border-collapse">
                        <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-widest text-[10px]">
                            <tr>
                                <th className="px-4 py-4 text-center w-12">TT</th>
                                {cfg.columns ? cfg.columns.map(k => (
                                    <th key={k} className={`px-6 py-4 ${fieldOf(k)?.t === 'date' ? 'text-center' : ''}`}>{fieldOf(k)?.l}</th>
                                )) : (
                                    <>
                                        <th className="px-6 py-4">{fieldOf(cfg.titleKey)?.l}</th>
                                        <th className="px-6 py-4">{cfg.personLabel}</th>
                                        <th className="px-6 py-4 text-center">{cfg.dateLabel}</th>
                                        {statusKey && <th className="px-6 py-4 text-center">Trạng thái</th>}
                                    </>
                                )}
                                <th className="px-6 py-4 text-center w-44">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                <tr><td colSpan={colCount} className="px-6 py-12 text-center text-slate-400">Đang tải dữ liệu...</td></tr>
                            ) : list.length > 0 ? list.map((item, idx) => (
                                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-4 py-4 text-center text-xs font-black text-slate-400">{(page - 1) * PAGE_SIZE + idx + 1}</td>
                                    {cfg.columns ? cfg.columns.map(k => {
                                        const f = fieldOf(k);
                                        if (k === cfg.titleKey) return (
                                            <td key={k} className="px-6 py-4 cursor-pointer" onClick={() => setSelected(item)}>
                                                <p className="font-black text-slate-800 leading-tight group-hover:text-[#009900] transition-colors whitespace-pre-line">{item[k]}</p>
                                            </td>
                                        );
                                        if (f?.t === 'date') return <td key={k} className="px-6 py-4 text-center text-xs font-black text-slate-600 whitespace-nowrap">{fmtDate(item[k])}</td>;
                                        if (f?.t === 'combo' || f?.t === 'select') return (
                                            <td key={k} className="px-6 py-4">{item[k] && <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded uppercase tracking-tighter border border-emerald-100">{item[k]}</span>}</td>
                                        );
                                        return <td key={k} className={`px-6 py-4 whitespace-pre-line ${f?.t === 'person' ? 'font-bold text-slate-700' : 'text-slate-600'}`}>{item[k]}</td>;
                                    }) : (
                                        <>
                                            <td className="px-6 py-4 cursor-pointer" onClick={() => setSelected(item)}>
                                                <p className="font-black text-slate-800 leading-tight mb-1.5 group-hover:text-[#009900] transition-colors">{item[cfg.titleKey]}</p>
                                                <div className="flex flex-wrap items-center gap-2">{badges(item)}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="font-bold text-slate-700 flex items-center gap-1.5">
                                                    <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] text-slate-500 shrink-0">{String(item[cfg.personKey] || '?').trim().split(' ').pop()?.charAt(0)}</span>
                                                    {item[cfg.personKey]}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center text-xs font-black text-slate-600 whitespace-nowrap">{fmtDate(item.ngay)}</td>
                                            {statusKey && <td className="px-6 py-4 text-center">{statusBadge(item[statusKey])}</td>}
                                        </>
                                    )}
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-center gap-1">
                                            {!!item.minh_chung?.length && (
                                                <button onClick={() => setSelected(item)} className="relative p-2 bg-slate-100 text-slate-500 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors" title="Xem minh chứng">
                                                    <Paperclip size={16} />
                                                    <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[8px] w-4 h-4 rounded-full flex items-center justify-center font-bold border border-white">{item.minh_chung.length}</span>
                                                </button>
                                            )}
                                            {can_add && (
                                                <button onClick={() => handleClone(item)} className="p-2 text-slate-400 hover:bg-sky-50 hover:text-sky-600 rounded-lg transition-colors" title="Sao chép"><Copy size={16} /></button>
                                            )}
                                            {can_edit && (
                                                <button onClick={() => openForm({ ...item })} className="p-2 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 rounded-lg transition-colors" title="Sửa"><Edit size={16} /></button>
                                            )}
                                            {can_delete && (
                                                <button onClick={() => handleDelete(item)} className="p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 rounded-lg transition-colors" title="Xóa"><Trash2 size={16} /></button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr><td colSpan={colCount} className="px-6 py-20 text-center">
                                    <div className="flex flex-col items-center gap-3 text-slate-300">
                                        <BookOpen size={48} className="opacity-20" />
                                        <p className="text-sm font-bold">Chưa có dữ liệu {cfg.itemName}</p>
                                    </div>
                                </td></tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Thẻ – điện thoại */}
                <div className="lg:hidden divide-y divide-slate-100">
                    {loading ? (
                        <div className="p-12 text-center text-slate-400 font-bold italic">Đang tải dữ liệu...</div>
                    ) : list.length > 0 ? list.map(item => (
                        <button key={item.id} onClick={() => setSelected(item)} className="w-full text-left p-5 space-y-3 hover:bg-slate-50 active:bg-slate-100 transition-colors">
                            <div className="flex justify-between items-start gap-3">
                                <div className="space-y-1.5 flex-1 min-w-0">
                                    <p className="font-black text-slate-800 leading-tight line-clamp-2">{item[cfg.titleKey]}</p>
                                    <div className="flex flex-wrap gap-2">{badges(item)}{statusBadge(item[statusKey])}</div>
                                </div>
                                <div className="shrink-0 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500"><ChevronRight size={16} /></div>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                                <span className="font-bold text-slate-600 truncate">{item[cfg.personKey]}</span>
                                <span className="text-slate-400">· {fmtDate(item.ngay)}</span>
                                {!!item.minh_chung?.length && <span className="text-blue-500 font-bold flex items-center gap-1"><Paperclip size={11} />{item.minh_chung.length}</span>}
                            </div>
                        </button>
                    )) : (
                        <div className="p-16 text-center text-slate-300 font-bold">Chưa có dữ liệu {cfg.itemName}</div>
                    )}
                </div>

                {/* Phân trang */}
                {totalPages > 1 && (
                    <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex justify-between items-center">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            Trang {page} / {totalPages} <span className="mx-2 text-slate-200">|</span> {totalCount} bản ghi
                        </span>
                        <div className="flex items-center gap-2">
                            <button disabled={page === 1} onClick={() => setPage(page - 1)} className="w-8 h-8 flex items-center justify-center bg-white border border-slate-200 rounded-lg text-slate-600 disabled:opacity-30 hover:border-[#009900] hover:text-[#009900] shadow-sm"><ChevronLeft size={18} /></button>
                            <button disabled={page === totalPages} onClick={() => setPage(page + 1)} className="w-8 h-8 flex items-center justify-center bg-white border border-slate-200 rounded-lg text-slate-600 disabled:opacity-30 hover:border-[#009900] hover:text-[#009900] shadow-sm"><ChevronRight size={18} /></button>
                        </div>
                    </div>
                )}
            </div>

            {/* Chi tiết (sheet dưới trên điện thoại, hộp giữa trên máy tính) */}
            {selected && (
                <div className="fixed inset-0 z-[200] flex items-end lg:items-center justify-center">
                    <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setSelected(null)} />
                    <div className="relative w-full lg:max-w-2xl bg-white rounded-t-3xl lg:rounded-3xl shadow-2xl max-h-[90vh] flex flex-col animate-slide-up">
                        <div className="px-6 pt-6 pb-4 border-b border-slate-100 shrink-0">
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Chi tiết {cfg.itemName}</p>
                                    <h3 className="font-black text-slate-800 text-base leading-tight">{selected[cfg.titleKey]}</h3>
                                </div>
                                <button onClick={() => setSelected(null)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 shrink-0"><X size={20} /></button>
                            </div>
                            <div className="flex flex-wrap gap-2 mt-3">{badges(selected)}{statusBadge(selected[statusKey])}</div>
                        </div>
                        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 custom-scrollbar">
                            <div className="grid grid-cols-2 gap-3">{detailRows(selected)}</div>
                            {!!selected.minh_chung?.length && (
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Minh chứng ({selected.minh_chung.length} tệp)</p>
                                    {filesList(selected.minh_chung)}
                                </div>
                            )}
                        </div>
                        {(can_edit || can_delete) && (
                            <div className="px-6 pb-6 pt-4 border-t border-slate-100 flex gap-3 shrink-0">
                                {can_edit && (
                                    <button onClick={() => { openForm({ ...selected }); setSelected(null); }} className="flex-1 py-3.5 bg-emerald-50 text-emerald-600 text-[11px] font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-2 border border-emerald-100"><Edit size={16} /> Sửa</button>
                                )}
                                {can_delete && (
                                    <button onClick={() => { const it = selected; setSelected(null); handleDelete(it); }} className="flex-1 py-3.5 bg-rose-50 text-rose-600 text-[11px] font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-2 border border-rose-100"><Trash2 size={16} /> Xóa</button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Form thêm / sửa */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-zoom-in">
                        <div className="px-8 py-6 border-b border-slate-50 flex justify-between items-center bg-white">
                            <h2 className="text-xl font-black text-slate-800 flex items-center gap-3">
                                <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600"><BookOpen size={20} /></div>
                                {formData.id ? `Cập nhật ${cfg.itemName}` : `Thêm ${cfg.itemName}`}
                            </h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-3 hover:bg-slate-50 rounded-2xl text-slate-400 hover:text-slate-600"><X size={20} /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto custom-scrollbar bg-slate-50/30">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4">
                                {cfg.fields.map(f => (
                                    <div key={f.k} className={f.full ? 'md:col-span-2' : ''}>
                                        <label className={labelCls}>{f.l} {f.req && <span className="text-rose-500">*</span>}</label>
                                        {renderField(f)}
                                    </div>
                                ))}

                                <div className="md:col-span-2">
                                    <label className={labelCls}>Hồ sơ minh chứng <span className="text-slate-300 font-medium">(nhiều tệp)</span></label>
                                    <label className={`group flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-3xl py-6 px-6 cursor-pointer hover:border-emerald-500 transition-all ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
                                        <Upload size={22} className="text-slate-400 group-hover:text-emerald-600 mb-2" />
                                        <p className="text-xs font-black text-slate-500 uppercase tracking-widest">{uploading ? 'Đang tải lên...' : 'Nhấp để chọn tệp'}</p>
                                        <input type="file" multiple className="hidden" onChange={handleFileChange} />
                                    </label>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                                        {(formData.minh_chung || []).map((url: string, idx: number) => (
                                            <div key={idx} className="flex items-center gap-3 p-3 bg-white border border-slate-100 rounded-2xl shadow-sm">
                                                <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center">{fileIcon(url)}</div>
                                                <a href={url} target="_blank" rel="noreferrer" className="flex-1 text-[11px] font-bold text-slate-600 truncate hover:text-blue-600">Tệp đính kèm {idx + 1}</a>
                                                <button type="button" onClick={() => setField('minh_chung', (formData.minh_chung || []).filter((_: string, i: number) => i !== idx))} className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl"><Trash2 size={14} /></button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-6 sticky bottom-0 bg-white sm:bg-transparent flex-col-reverse sm:flex-row border-t border-slate-100 sm:border-none -mx-8 px-8 pb-4">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="w-full sm:w-auto px-8 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-slate-100 rounded-2xl">Hủy bỏ</button>
                                <button type="submit" disabled={uploading || saving} className={`w-full sm:w-auto px-12 py-4 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-xl flex items-center justify-center gap-3 ${uploading || saving ? 'bg-slate-300 cursor-not-allowed shadow-none' : 'bg-[#009900] hover:bg-[#007700] shadow-green-100'}`}>
                                    <Save size={18} /> {saving ? 'Đang lưu...' : uploading ? 'Đang xử lý file...' : 'Lưu dữ liệu'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ResearchRecordsModule;
