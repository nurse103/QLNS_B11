import React, { useEffect, useMemo, useState } from 'react';
import { Cake, Search, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import { getPersonnel, Employee } from '../services/personnelService';
import { parseBirthDate, formatBirthDate } from '../utils/birthdayUtils';

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

export const BirthdayModule: React.FC = () => {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [loading, setLoading] = useState(true);
    const [month, setMonth] = useState<number>(new Date().getMonth() + 1);
    const [searchTerm, setSearchTerm] = useState('');
    const [onlyActive, setOnlyActive] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                setEmployees(await getPersonnel());
            } catch (err) {
                console.error('Failed to load personnel:', err);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const rows = useMemo(() => {
        const q = searchTerm.trim().toLowerCase();
        const thisYear = new Date().getFullYear();
        return employees
            .filter(e => !onlyActive || e.trang_thai === 'Đang làm việc')
            .map(e => ({ emp: e, date: parseBirthDate(e.ngay_sinh) }))
            .filter((r): r is { emp: Employee; date: Date } => !!r.date && r.date.getMonth() + 1 === month)
            .filter(r => !q || r.emp.ho_va_ten?.toLowerCase().includes(q))
            .sort((a, b) => a.date.getDate() - b.date.getDate() || a.date.getFullYear() - b.date.getFullYear())
            .map(r => ({ ...r, age: thisYear - r.date.getFullYear() }));
    }, [employees, month, searchTerm, onlyActive]);

    const today = new Date();
    const isToday = (d: Date) => d.getDate() === today.getDate() && d.getMonth() === today.getMonth();

    const handleExport = () => {
        const data = rows.map((r, i) => ({
            'STT': i + 1,
            'Họ và tên': r.emp.ho_va_ten,
            'Ngày sinh': formatBirthDate(r.emp.ngay_sinh),
            'Tuổi (năm nay)': r.age,
            'Giới tính': r.emp.gioi_tinh || '',
            'Cấp bậc': r.emp.cap_bac || '',
            'Chức vụ': r.emp.chuc_vu || '',
            'Điện thoại': r.emp.dien_thoai || '',
        }));
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, `Thang ${month}`);
        XLSX.writeFile(wb, `Sinh_nhat_thang_${month}.xlsx`);
    };

    return (
        <div className="p-4 md:p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-pink-100 text-pink-600 rounded-xl"><Cake size={24} /></div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Sinh nhật theo tháng</h1>
                        <p className="text-sm text-slate-500">Chọn tháng để xem danh sách nhân viên có sinh nhật</p>
                    </div>
                </div>
                <button
                    onClick={handleExport}
                    disabled={rows.length === 0}
                    className="flex items-center gap-2 px-4 py-2 bg-[#009900] text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
                >
                    <FileSpreadsheet size={18} /> Xuất Excel
                </button>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center gap-4">
                <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-slate-700 whitespace-nowrap">Tháng sinh nhật:</label>
                    <select
                        value={month}
                        onChange={e => setMonth(Number(e.target.value))}
                        className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#009900] bg-white"
                    >
                        {MONTHS.map(m => <option key={m} value={m}>Tháng {m}</option>)}
                    </select>
                </div>
                <div className="flex flex-wrap gap-1">
                    {MONTHS.map(m => (
                        <button
                            key={m}
                            onClick={() => setMonth(m)}
                            className={`w-9 h-9 rounded-lg text-sm font-semibold transition-colors ${m === month ? 'bg-pink-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-pink-50 hover:text-pink-700'}`}
                        >
                            {m}
                        </button>
                    ))}
                </div>
                <div className="relative md:ml-auto md:w-64">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        placeholder="Tìm theo họ tên..."
                        className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#009900]"
                    />
                </div>
                <label className="flex items-center gap-2 text-sm text-slate-600 whitespace-nowrap">
                    <input type="checkbox" checked={onlyActive} onChange={e => setOnlyActive(e.target.checked)} />
                    Chỉ đang làm việc
                </label>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-slate-800">Sinh nhật tháng {month}</h3>
                    <span className="bg-pink-100 text-pink-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">{rows.length} người</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-[#009900] text-white font-medium">
                            <tr>
                                <th className="px-4 py-3 w-14 text-center">STT</th>
                                <th className="px-4 py-3">Họ và tên</th>
                                <th className="px-4 py-3">Ngày sinh</th>
                                <th className="px-4 py-3 text-center">Tuổi</th>
                                <th className="px-4 py-3">Giới tính</th>
                                <th className="px-4 py-3">Cấp bậc</th>
                                <th className="px-4 py-3">Chức vụ</th>
                                <th className="px-4 py-3">Điện thoại</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan={8} className="px-4 py-10 text-center text-slate-500">Đang tải...</td></tr>
                            ) : rows.length === 0 ? (
                                <tr><td colSpan={8} className="px-4 py-10 text-center text-slate-500 italic">Không có sinh nhật trong tháng {month}</td></tr>
                            ) : rows.map((r, i) => (
                                <tr key={r.emp.id} className={isToday(r.date) ? 'bg-pink-50' : 'hover:bg-slate-50'}>
                                    <td className="px-4 py-3 text-center text-slate-500">{i + 1}</td>
                                    <td className="px-4 py-3 font-medium text-slate-800">
                                        {r.emp.ho_va_ten}
                                        {isToday(r.date) && <span className="ml-2 text-xs font-semibold text-pink-600">🎂 Hôm nay</span>}
                                    </td>
                                    <td className="px-4 py-3 font-semibold text-pink-700">{formatBirthDate(r.emp.ngay_sinh)}</td>
                                    <td className="px-4 py-3 text-center">{r.age}</td>
                                    <td className="px-4 py-3">{r.emp.gioi_tinh || '---'}</td>
                                    <td className="px-4 py-3">{r.emp.cap_bac || '---'}</td>
                                    <td className="px-4 py-3">{r.emp.chuc_vu || '---'}</td>
                                    <td className="px-4 py-3">{r.emp.dien_thoai || '---'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default BirthdayModule;
