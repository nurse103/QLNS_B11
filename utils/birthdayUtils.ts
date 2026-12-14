// Đọc ngày sinh theo giờ địa phương, tránh lệch ngày do múi giờ khi chuỗi là "YYYY-MM-DD".
// Hỗ trợ: "YYYY-MM-DD", "YYYY-MM-DDTHH:mm...", "DD/MM/YYYY".
export const parseBirthDate = (value: string | null | undefined): Date | null => {
    if (!value) return null;
    const s = value.trim();
    let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (m) return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
};

export const formatBirthDate = (value: string | null | undefined): string => {
    const d = parseBirthDate(value);
    if (!d) return '---';
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    return `${dd}/${mm}/${d.getFullYear()}`;
};
