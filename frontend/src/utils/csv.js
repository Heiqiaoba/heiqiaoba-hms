// 通用 CSV 导出：把对象数组按指定列导出为 CSV 文件（UTF-8 BOM，Excel 可直接打开）
const escapeCell = (value) => {
    const s = value === null || value === undefined ? '' : String(value);
    return `"${s.replace(/"/g, '""')}"`;
};

export const exportCsv = (rows, columns, filename) => {
    if (!rows || rows.length === 0) return false;
    const header = columns.map((c) => escapeCell(c.label)).join(',');
    const body = rows.map((row) =>
        columns.map((c) => escapeCell(typeof c.key === 'function' ? c.key(row) : row[c.key])).join(',')
    ).join('\r\n');
    const blob = new Blob(['\uFEFF' + header + '\r\n' + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    return true;
};
