import { tPlain as t } from '../i18n';
// 发票 PDF 生成（jsPDF + autoTable），下载与打印共用
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const money = (v) => {
    const n = Number(v) || 0;
    return n.toFixed(2);
};

// 从后端 /api/invoices/:id/download 的响应中取出发票数据
export const extractInvoice = (response) => {
    const payload = response?.data ?? response;
    return payload?.data ?? payload;
};

// 生成 jsPDF 文档
export const buildInvoicePdf = (invoice) => {
    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 30, 30);
    doc.text(t('HeiQiaoBa HMS'), 14, 20);

    doc.setFontSize(13);
    doc.setFont('helvetica', 'normal');
    doc.text(`Invoice #${invoice.invoice_number || invoice.id}`, 14, 30);

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 38);
    doc.setTextColor(0, 0, 0);

    autoTable(doc, {
        startY: 46,
        head: [['Field', 'Value']],
        body: [
            [t('Guest'), `${invoice.first_name || ''} ${invoice.last_name || ''}`.trim() || '-'],
            [t('Email'), invoice.email || '-'],
            [t('Phone'), invoice.phone || '-'],
            [t('Address'), invoice.address || '-'],
            [t('Reservation'), invoice.reservation_number || '-'],
            [t('Room'), invoice.room_number || '-'],
            ['Room Type', invoice.room_type_name || '-'],
            ['Check-in', invoice.check_in_date || '-'],
            ['Check-out', invoice.check_out_date || '-'],
            ['Invoice Date', invoice.invoice_date || '-'],
            ['Due Date', invoice.due_date || '-'],
            [t('Status'), invoice.status || '-']
        ]
    });

    const afterInfo = doc.lastAutoTable?.finalY || 46;
    autoTable(doc, {
        startY: afterInfo + 8,
        head: [[t('Description'), t('Amount')]],
        body: [
            ['Subtotal', money(invoice.subtotal)],
            ['Tax', money(invoice.tax)],
            [t('Discount'), money(invoice.discount)],
            [t('Total'), money(invoice.total)],
            [t('Paid'), money(invoice.paid_amount)],
            ['Balance', money(invoice.balance)]
        ],
        foot: [['TOTAL DUE', money(invoice.balance)]]
    });

    if (invoice.notes) {
        const afterAmount = doc.lastAutoTable?.finalY || 200;
        doc.setFontSize(10);
        doc.text(`Notes: ${invoice.notes}`, 14, afterAmount + 10);
    }

    return doc;
};

// 下载 PDF
export const downloadInvoicePdf = (invoice, filename) => {
    const doc = buildInvoicePdf(invoice);
    doc.save(filename || `HeiQiaoBa-HMS-invoice-${invoice.invoice_number || invoice.id}.pdf`);
};

// 打印：用 blob URL 打开 PDF（新窗口无需 Authorization，数据已由前端取到）
export const printInvoicePdf = (invoice) => {
    const doc = buildInvoicePdf(invoice);
    const blob = doc.output('blob');
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '_blank');
    if (!win) {
        URL.revokeObjectURL(url);
        return false;
    }
    // 页面关闭后回收 blob URL
    win.addEventListener?.('beforeunload', () => URL.revokeObjectURL(url));
    return true;
};
