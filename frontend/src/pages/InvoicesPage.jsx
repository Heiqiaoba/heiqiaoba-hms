import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { 
  FaFileInvoice, 
  FaSearch, 
  FaPlus, 
  FaDownload, 
  FaEnvelope,
  FaPrint,
  FaMoneyBillWave,
  FaCalendar,
  FaUser
} from 'react-icons/fa';
import invoiceService from '../services/invoiceService';
import InvoiceForm from '../components/invoices/InvoiceForm';
import emailService from '../services/emailService';

const InvoicesPage = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  
  // ✅ NEW: Stats state
  const [stats, setStats] = useState({
    total: 0,
    paid: 0,
    overdue: 0,
    draft: 0,
    sent: 0,
    totalAmount: 0
  });
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    fetchInvoices();
    fetchStats();
  }, [filterStatus]);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const response = await invoiceService.getInvoices(1, 50, filterStatus);
      setInvoices(response.data || []);
    } catch (error) {
      toast.error('Failed to load invoices');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ NEW: Fetch stats from backend
  const fetchStats = async () => {
    try {
      setStatsLoading(true);
      const response = await invoiceService.getStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error fetching invoice stats:', error);
    } finally {
      setStatsLoading(false);
    }
  };

  const handleDownload = async (id) => {
    try {
      const response = await invoiceService.downloadInvoice(id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Invoice downloaded successfully');
    } catch (error) {
      toast.error('Failed to download invoice');
    }
  };

  const handleSendEmail = async (id) => {
    if (!window.confirm('Send invoice email to guest?')) return;
    
    try {
      await emailService.sendInvoiceEmail(id);
      toast.success('✅ Invoice email sent successfully!');
      fetchInvoices();
      fetchStats(); // ✅ Refresh stats after sending
    } catch (error) {
      toast.error('Failed to send invoice email');
      console.error('Error:', error);
    }
  };

  const handlePrint = async (id) => {
    try {
      // 不能直接 window.open：新窗口不会携带 Authorization，打印接口会 401。
      // 先带 token 取到数据，再用同源 blob 打开可打印页面。
      const response = await invoiceService.getPrintData(id);
      const data = response.data || response;
      const win = window.open('', '_blank');
      if (!win) {
        toast.error('Please allow pop-ups to print invoices');
        return;
      }
      const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Invoice #${esc(id)}</title></head><body>
        <h2>HeiQiaoBa HMS · Invoice #${esc(data.invoice_number || id)}</h2>
        <pre>${esc(JSON.stringify(data, null, 2))}</pre>
        <script>window.onload=function(){window.print()}<\/script>
      </body></html>`);
      win.document.close();
    } catch (error) {
      toast.error('Failed to load invoice for printing');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      draft: 'hqb-bg-gray-100 hqb-text-gray-800',
      sent: 'hqb-bg-blue-100 hqb-text-blue-800',
      paid: 'hqb-bg-green-100 hqb-text-green-800',
      overdue: 'hqb-bg-red-100 hqb-text-red-800',
      cancelled: 'hqb-bg-gray-100 hqb-text-gray-800'
    };
    return colors[status] || 'hqb-bg-gray-100 hqb-text-gray-800';
  };

  // Filter invoices by search
  const filteredInvoices = invoices.filter(inv => {
    const matchSearch = 
      `${inv.first_name} ${inv.last_name}`.toLowerCase().includes(search.toLowerCase()) ||
      inv.invoice_number?.toLowerCase().includes(search.toLowerCase()) ||
      inv.reservation_number?.toLowerCase().includes(search.toLowerCase());
    return matchSearch;
  });

  // Format currency helper
  const formatCurrency = (value) => {
    const num = Number(value) || 0;
    return num.toFixed(2);
  };

  return (
    <div>
      {/* Header */}
      <div className="hqb-flex hqb-flex-col sm:hqb-flex-row hqb-justify-between hqb-items-start sm:hqb-items-center hqb-mb-6">
        <div>
          <h1 className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">Invoices</h1>
          <p className="hqb-text-gray-600 hqb-mt-1">Manage guest invoices and billing</p>
        </div>
        <button
          onClick={() => {
            setEditingInvoice(null);
            setShowForm(true);
          }}
          className="hqb-mt-3 sm:hqb-mt-0 hqb-btn-primary hqb-flex hqb-items-center"
        >
          <FaPlus className="hqb-mr-2" />
          Generate Invoice
        </button>
      </div>

      {/* Stats Cards – ✅ Using stats from backend */}
      <div className="hqb-grid hqb-grid-cols-2 sm:hqb-grid-cols-4 hqb-gap-4 hqb-mb-6">
        <div className="hqb-card hqb-bg-white">
          <div className="hqb-flex hqb-items-center hqb-justify-between">
            <div>
              <p className="hqb-text-sm hqb-text-gray-600">Total Invoices</p>
              <p className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">
                {statsLoading ? '...' : stats.total}
              </p>
            </div>
            <div className="hqb-p-3 hqb-bg-gray-100 hqb-rounded-lg">
              <FaFileInvoice className="hqb-h-5 hqb-w-5 hqb-text-gray-600" />
            </div>
          </div>
        </div>
        <div className="hqb-card hqb-bg-white">
          <div className="hqb-flex hqb-items-center hqb-justify-between">
            <div>
              <p className="hqb-text-sm hqb-text-gray-600">Paid</p>
              <p className="hqb-text-2xl hqb-font-bold hqb-text-green-600">
                {statsLoading ? '...' : stats.paid}
              </p>
            </div>
            <div className="hqb-p-3 hqb-bg-green-100 hqb-rounded-lg">
              <FaMoneyBillWave className="hqb-h-5 hqb-w-5 hqb-text-green-600" />
            </div>
          </div>
        </div>
        <div className="hqb-card hqb-bg-white">
          <div className="hqb-flex hqb-items-center hqb-justify-between">
            <div>
              <p className="hqb-text-sm hqb-text-gray-600">Overdue</p>
              <p className="hqb-text-2xl hqb-font-bold hqb-text-red-600">
                {statsLoading ? '...' : stats.overdue}
              </p>
            </div>
            <div className="hqb-p-3 hqb-bg-red-100 hqb-rounded-lg">
              <FaCalendar className="hqb-h-5 hqb-w-5 hqb-text-red-600" />
            </div>
          </div>
        </div>
        <div className="hqb-card hqb-bg-white">
          <div className="hqb-flex hqb-items-center hqb-justify-between">
            <div>
              <p className="hqb-text-sm hqb-text-gray-600">Total Amount</p>
              <p className="hqb-text-2xl hqb-font-bold hqb-text-primary-600">
                ${statsLoading ? '...' : formatCurrency(stats.totalAmount)}
              </p>
            </div>
            <div className="hqb-p-3 hqb-bg-primary-100 hqb-rounded-lg">
              <FaMoneyBillWave className="hqb-h-5 hqb-w-5 hqb-text-primary-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="hqb-card hqb-mb-6">
        <div className="hqb-flex hqb-flex-col sm:hqb-flex-row hqb-gap-4">
          <div className="hqb-flex-1 hqb-relative">
            <FaSearch className="hqb-absolute hqb-left-3 hqb-top-1/2 hqb-transform hqb--translate-y-1/2 hqb-text-gray-400" />
            <input
              type="text"
              placeholder="Search by guest name, invoice #, or reservation #..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="hqb-input-field hqb-pl-10"
            />
          </div>
          <div className="sm:hqb-w-48">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="hqb-input-field"
            >
              <option value="">All Status</option>
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <button onClick={() => { fetchInvoices(); fetchStats(); }} className="hqb-btn-secondary">
            Refresh
          </button>
        </div>
      </div>

      {/* Invoices List */}
      {loading ? (
        <div className="hqb-text-center hqb-py-12">
          <div className="hqb-animate-spin hqb-rounded-full hqb-h-10 hqb-w-10 hqb-border-b-2 hqb-border-primary-600 hqb-mx-auto"></div>
          <p className="hqb-mt-3 hqb-text-gray-600">Loading invoices...</p>
        </div>
      ) : filteredInvoices.length === 0 ? (
        <div className="hqb-card hqb-text-center hqb-py-12">
          <FaFileInvoice className="hqb-h-16 hqb-w-16 hqb-text-gray-300 hqb-mx-auto hqb-mb-4" />
          <p className="hqb-text-gray-500 hqb-text-lg">No invoices found</p>
          <p className="hqb-text-gray-400 hqb-text-sm">Generate your first invoice</p>
        </div>
      ) : (
        <div className="hqb-space-y-3">
          {filteredInvoices.map((invoice) => (
            <div key={invoice.id} className="hqb-card hover:hqb-shadow-lg hqb-transition-shadow">
              <div className="hqb-flex hqb-flex-col md:hqb-flex-row md:hqb-items-center hqb-justify-between hqb-gap-4">
                {/* Invoice Info */}
                <div className="hqb-flex hqb-items-start hqb-space-x-4">
                  <div className="hqb-text-2xl">
                    <FaFileInvoice className="hqb-text-primary-600" />
                  </div>
                  <div>
                    <div className="hqb-flex hqb-items-center hqb-gap-2 hqb-flex-wrap">
                      <h3 className="hqb-font-semibold hqb-text-gray-900">
                        {invoice.first_name} {invoice.last_name}
                      </h3>
                      <span className={`hqb-px-2 hqb-py-0.5 hqb-text-xs hqb-font-medium hqb-rounded-full ${getStatusColor(invoice.status)}`}>
                        {invoice.status || 'Draft'}
                      </span>
                    </div>
                    <div className="hqb-flex hqb-flex-wrap hqb-items-center hqb-gap-3 hqb-text-sm hqb-text-gray-600 hqb-mt-1">
                      <span className="hqb-flex hqb-items-center hqb-gap-1">
                        <FaFileInvoice className="hqb-h-3 hqb-w-3" />
                        #{invoice.invoice_number}
                      </span>
                      <span>•</span>
                      <span className="hqb-flex hqb-items-center hqb-gap-1">
                        <FaUser className="hqb-h-3 hqb-w-3" />
                        Res: #{invoice.reservation_number}
                      </span>
                      <span>•</span>
                      <span className="hqb-flex hqb-items-center hqb-gap-1">
                        <FaCalendar className="hqb-h-3 hqb-w-3" />
                        {new Date(invoice.invoice_date).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Amount & Actions */}
                <div className="hqb-flex hqb-items-center hqb-gap-4">
                  <div className="hqb-text-right">
                    <p className="hqb-text-lg hqb-font-bold hqb-text-primary-600">
                      ${formatCurrency(invoice.total)}
                    </p>
                    <p className="hqb-text-xs hqb-text-gray-500">
                      Paid: ${formatCurrency(invoice.paid_amount)}
                    </p>
                  </div>

                  <div className="hqb-flex hqb-items-center hqb-gap-1">
                    <button
                      onClick={() => handleDownload(invoice.id)}
                      className="hqb-p-2 hqb-text-blue-600 hover:hqb-bg-blue-50 hqb-rounded-lg hqb-transition-colors"
                      title="Download PDF"
                    >
                      <FaDownload className="hqb-h-4 hqb-w-4" />
                    </button>
                    <button
                      onClick={() => handlePrint(invoice.id)}
                      className="hqb-p-2 hqb-text-gray-600 hover:hqb-bg-gray-50 hqb-rounded-lg hqb-transition-colors"
                      title="Print"
                    >
                      <FaPrint className="hqb-h-4 hqb-w-4" />
                    </button>
                    {invoice.status !== 'paid' && (
                      <button
                        onClick={() => handleSendEmail(invoice.id)}
                        className="hqb-p-2 hqb-text-green-600 hover:hqb-bg-green-50 hqb-rounded-lg hqb-transition-colors"
                        title="Send Invoice Email"
                      >
                        <FaEnvelope className="hqb-h-4 hqb-w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Invoice Form Modal */}
      {showForm && (
        <InvoiceForm
          invoice={editingInvoice}
          onClose={() => {
            setShowForm(false);
            setEditingInvoice(null);
          }}
          onSuccess={() => {
            setShowForm(false);
            setEditingInvoice(null);
            fetchInvoices();
            fetchStats(); // ✅ Refresh stats after creating invoice
          }}
        />
      )}
    </div>
  );
};

export default InvoicesPage;