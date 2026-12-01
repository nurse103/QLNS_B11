import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { runBm11Sync, describeReport } from '../../services/bm11SyncService';

// Nút đồng bộ thủ công với BM11 (đồng bộ tự động vẫn chạy sau mỗi lần lưu)
export const Bm11SyncButton = ({ onDone }: { onDone?: () => void }) => {
    const [running, setRunning] = useState(false);

    const handleClick = async () => {
        setRunning(true);
        try {
            const report = await runBm11Sync();
            alert(describeReport(report));
            onDone?.();
        } catch (err: any) {
            console.error('BM11 sync failed', err);
            alert(`Đồng bộ BM11 thất bại: ${err?.message || 'không kết nối được'}`);
        } finally {
            setRunning(false);
        }
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            disabled={running}
            title="Đồng bộ 2 chiều với app BM11 (đơn vị B11)"
            className="px-4 py-2.5 bg-white border-2 border-slate-100 text-slate-600 rounded-xl flex items-center justify-center gap-2 hover:border-[#009900] hover:text-[#009900] transition-all font-bold text-sm whitespace-nowrap disabled:opacity-60"
        >
            <RefreshCw size={16} className={running ? 'animate-spin' : ''} />
            {running ? 'Đang đồng bộ...' : 'Đồng bộ BM11'}
        </button>
    );
};
