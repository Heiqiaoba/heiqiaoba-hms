/**
 * ExpensesPage - Hotel Expense Management
 * Allows staff to track, filter, and manage all hotel expenses.
 */
import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
    FaPlus,
    FaSearch,
    FaMoneyBillWave,
    FaTrash,
    FaEdit
} from 'react-icons/fa';
import expenseService from '../services/expenseService';
import { useI18n } from '../i18n';

const ExpensesPage = () => {
    const { t } = useI18n();
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingExpense, setEditingExpense] = useState(null);
    const [filterCategory, setFilterCategory] = useState('');
    const [formData, setFormData] = useState({
        category: 'utilities',
        description: '',
        amount: '',
        expense_date: new Date().toISOString().split('T')[0],
        payment_method: 'cash',
        vendor: '',
        notes: ''
    });

    useEffect(() => {
        fetchExpenses();
    }, []);

    const fetchExpenses = async () => {
        try {
            setLoading(true);
            const response = await expenseService.getExpenses();
            if (response.success) {
                setExpenses(response.data || []);
            }
        } catch (error) {
            toast.error(t('Failed to load expenses'));
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.category || !formData.description || !formData.amount) {
            toast.error(t('Please fill in all required fields'));
            return;
        }

        try {
            const expenseData = {
                ...formData,
                amount: parseFloat(formData.amount)
            };

            if (editingExpense) {
                await expenseService.updateExpense(editingExpense.id, expenseData);
                toast.success(t('Expense updated successfully'));
            } else {
                await expenseService.createExpense(expenseData);
                toast.success(t('Expense created successfully'));
            }

            setShowForm(false);
            setEditingExpense(null);
            fetchExpenses();
        } catch (error) {
            console.error('Error saving expense:', error);
            toast.error(error.message || 'Failed to save expense');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this expense?')) return;
        try {
            await expenseService.deleteExpense(id);
            toast.success(t('Expense deleted successfully'));
            fetchExpenses();
        } catch (error) {
            toast.error(t('Failed to delete expense'));
        }
    };

    const getCategoryColor = (category) => {
        const colors = {
            utilities: 'hqb-bg-blue-100 hqb-text-blue-800',
            salaries: 'hqb-bg-green-100 hqb-text-green-800',
            maintenance: 'hqb-bg-orange-100 hqb-text-orange-800',
            supplies: 'hqb-bg-purple-100 hqb-text-purple-800',
            cleaning: 'hqb-bg-indigo-100 hqb-text-indigo-800',
            food: 'hqb-bg-yellow-100 hqb-text-yellow-800',
            transportation: 'hqb-bg-cyan-100 hqb-text-cyan-800',
            marketing: 'hqb-bg-pink-100 hqb-text-pink-800',
            other: 'hqb-bg-gray-100 hqb-text-gray-800'
        };
        return colors[category] || 'hqb-bg-gray-100 hqb-text-gray-800';
    };

    const getCategoryLabel = (category) => {
        const labels = {
            utilities: t('Utilities'),
            salaries: t('Salaries'),
            maintenance: t('Maintenance'),
            supplies: t('Supplies'),
            cleaning: t('Cleaning'),
            food: t('Food & Beverage'),
            transportation: t('Transportation'),
            marketing: t('Marketing'),
            other: t('Other')
        };
        return labels[category] || category;
    };

    const formatCurrency = (value) => {
        const num = Number(value) || 0;
        return num.toFixed(2);
    };

    const totalExpenses = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const thisMonthExpenses = expenses
        .filter(e => { const d = new Date(e.expense_date), now = new Date(); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); })
        .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const averageExpense = expenses.length > 0 ? totalExpenses / expenses.length : 0;

    // Get unique categories for filter
    const categories = [...new Set(expenses.map(e => e.category))];

    // Filter expenses
    const filteredExpenses = expenses.filter(exp => {
        const matchSearch = exp.description?.toLowerCase().includes(search.toLowerCase()) ||
            exp.vendor?.toLowerCase().includes(search.toLowerCase());
        const matchCategory = filterCategory ? exp.category === filterCategory : true;
        return matchSearch && matchCategory;
    });

    return (
        <div>
            {/* Header */}
            <div className="hqb-flex hqb-flex-col sm:hqb-flex-row hqb-justify-between hqb-items-start sm:hqb-items-center hqb-mb-6">
                <div>
                    <h1 className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">{t('expenses.title')}</h1>
                    <p className="hqb-text-gray-600 hqb-mt-1">{t("Track hotel expenses and spending")}</p>
                </div>
                <button
                    onClick={() => {
                        setEditingExpense(null);
                        setFormData({
                            category: 'utilities',
                            description: '',
                            amount: '',
                            expense_date: new Date().toISOString().split('T')[0],
                            payment_method: 'cash',
                            vendor: '',
                            notes: ''
                        });
                        setShowForm(true);
                    }}
                    className="hqb-mt-3 sm:hqb-mt-0 hqb-btn-primary hqb-flex hqb-items-center"
                >
                    <FaPlus className="hqb-mr-2" />
                    Add Expense
                </button>
            </div>

            {/* Stats Cards */}
            <div className="hqb-grid hqb-grid-cols-2 sm:hqb-grid-cols-4 hqb-gap-4 hqb-mb-6">
                <div className="hqb-card">
                    <p className="hqb-text-sm hqb-text-gray-600">{t("Total Expenses")}</p>
                    <p className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">${formatCurrency(totalExpenses)}</p>
                </div>
                <div className="hqb-card">
                    <p className="hqb-text-sm hqb-text-gray-600">{t("This Month")}</p>
                    <p className="hqb-text-2xl hqb-font-bold hqb-text-blue-600">${formatCurrency(thisMonthExpenses)}</p>
                </div>
                <div className="hqb-card">
                    <p className="hqb-text-sm hqb-text-gray-600">{t("Transactions")}</p>
                    <p className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">{expenses.length}</p>
                </div>
                <div className="hqb-card">
                    <p className="hqb-text-sm hqb-text-gray-600">{t("Average")}</p>
                    <p className="hqb-text-2xl hqb-font-bold hqb-text-green-600">${formatCurrency(averageExpense)}</p>
                </div>
            </div>

            {/* Filters */}
            <div className="hqb-card hqb-mb-6">
                <div className="hqb-flex hqb-flex-col sm:hqb-flex-row hqb-gap-4">
                    <div className="hqb-flex-1 hqb-relative">
                        <FaSearch className="hqb-absolute hqb-left-3 hqb-top-1/2 hqb-transform hqb--translate-y-1/2 hqb-text-gray-400" />
                        <input
                            type="text"
                            placeholder={t('Search by description or vendor...')}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="hqb-input-field hqb-pl-10"
                        />
                    </div>
                    <div className="sm:hqb-w-48">
                        <select
                            value={filterCategory}
                            onChange={(e) => setFilterCategory(e.target.value)}
                            className="hqb-input-field"
                        >
                            <option value="">{t("All Categories")}</option>
                            {categories.map(cat => (
                                <option key={cat} value={cat}>{getCategoryLabel(cat)}</option>
                            ))}
                        </select>
                    </div>
                    <button onClick={fetchExpenses} className="hqb-btn-secondary">
                        Refresh
                    </button>
                </div>
            </div>

            {/* Table View */}
            {loading ? (
                <div className="hqb-text-center hqb-py-12">
                    <div className="hqb-animate-spin hqb-rounded-full hqb-h-10 hqb-w-10 hqb-border-b-2 hqb-border-primary-600 hqb-mx-auto"></div>
                    <p className="hqb-mt-3 hqb-text-gray-600">{t("Loading expenses...")}</p>
                </div>
            ) : filteredExpenses.length === 0 ? (
                <div className="hqb-card hqb-text-center hqb-py-12">
                    <FaMoneyBillWave className="hqb-h-16 hqb-w-16 hqb-text-gray-300 hqb-mx-auto hqb-mb-4" />
                    <p className="hqb-text-gray-500 hqb-text-lg">{t("No expenses recorded")}</p>
                    <p className="hqb-text-gray-400 hqb-text-sm">{t("Add your first expense")}</p>
                </div>
            ) : (
                <div className="hqb-card hqb-overflow-x-auto">
                    <table className="hqb-w-full">
                        <thead>
                            <tr className="hqb-border-b hqb-border-gray-200">
                                <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("ID")}</th>
                                <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Category")}</th>
                                <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Description")}</th>
                                <th className="hqb-text-right hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Amount")}</th>
                                <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Date")}</th>
                                <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Payment Method")}</th>
                                <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Vendor")}</th>
                                <th className="hqb-text-left hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Notes")}</th>
                                <th className="hqb-text-center hqb-py-3 hqb-px-4 hqb-text-sm hqb-font-semibold hqb-text-gray-600">{t("Actions")}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredExpenses.map((expense) => (
                                <tr key={expense.id} className="hqb-border-b hqb-border-gray-100 hover:hqb-bg-gray-50 hqb-transition-colors">
                                    <td className="hqb-py-3 hqb-px-4 hqb-text-sm hqb-text-gray-500">{expense.id}</td>
                                    <td className="hqb-py-3 hqb-px-4">
                                        <span className={`hqb-px-2 hqb-py-1 hqb-text-xs hqb-font-medium hqb-rounded-full ${getCategoryColor(expense.category)}`}>
                                            {getCategoryLabel(expense.category)}
                                        </span>
                                    </td>
                                    <td className="hqb-py-3 hqb-px-4 hqb-text-gray-900">{expense.description}</td>
                                    <td className="hqb-py-3 hqb-px-4 hqb-text-right hqb-font-medium hqb-text-primary-600">
                                        ${formatCurrency(expense.amount)}
                                    </td>
                                    <td className="hqb-py-3 hqb-px-4 hqb-text-gray-600 hqb-text-sm">
                                        {new Date(expense.expense_date).toLocaleDateString()}
                                    </td>
                                    <td className="hqb-py-3 hqb-px-4 hqb-text-gray-600 hqb-capitalize hqb-text-sm">
                                        {expense.payment_method?.replace('_', ' ') || '-'}
                                    </td>
                                    <td className="hqb-py-3 hqb-px-4 hqb-text-gray-600">{expense.vendor || '-'}</td>
                                    <td className="hqb-py-3 hqb-px-4 hqb-text-gray-500 hqb-text-sm hqb-max-w-xs hqb-truncate">
                                        {expense.notes || '-'}
                                    </td>
                                    <td className="hqb-py-3 hqb-px-4 hqb-text-center">
                                        <div className="hqb-flex hqb-items-center hqb-justify-center hqb-gap-1">
                                            <button
                                                onClick={() => {
                                                    setEditingExpense(expense);
                                                    setFormData({
                                                        category: expense.category,
                                                        description: expense.description,
                                                        amount: expense.amount,
                                                        expense_date: expense.expense_date,
                                                        payment_method: expense.payment_method,
                                                        vendor: expense.vendor || '',
                                                        notes: expense.notes || ''
                                                    });
                                                    setShowForm(true);
                                                }}
                                                className="hqb-p-1.5 hqb-text-blue-600 hover:hqb-bg-blue-50 hqb-rounded hqb-transition-colors"
                                                title={t('Edit')}
                                            >
                                                <FaEdit className="hqb-h-4 hqb-w-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(expense.id)}
                                                className="hqb-p-1.5 hqb-text-red-600 hover:hqb-bg-red-50 hqb-rounded hqb-transition-colors"
                                                title={t('Delete')}
                                            >
                                                <FaTrash className="hqb-h-4 hqb-w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Add/Edit Expense Modal */}
            {showForm && (
                <div className="hqb-fixed hqb-inset-0 hqb-z-50 hqb-bg-black/50 hqb-flex hqb-items-center hqb-justify-center hqb-p-4">
                    <div className="hqb-bg-white hqb-rounded-xl hqb-shadow-2xl hqb-max-w-md hqb-w-full hqb-max-h-[90vh] hqb-overflow-y-auto">
                        <div className="hqb-p-6 hqb-border-b hqb-border-gray-200 hqb-flex hqb-justify-between hqb-items-center hqb-sticky hqb-top-0 hqb-bg-white">
                            <h2 className="hqb-text-xl hqb-font-bold">
                                {editingExpense ? 'Edit Expense' : 'Add Expense'}
                            </h2>
                            <button
                                onClick={() => setShowForm(false)}
                                className="hqb-text-gray-500 hover:hqb-text-gray-700 hqb-text-2xl"
                            >
                                ×
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="hqb-p-6 hqb-space-y-4">
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    Category <span className="hqb-text-red-500">*</span>
                                </label>
                                <select
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="hqb-input-field"
                                    required
                                >
                                    <option value="utilities">{t("Utilities")}</option>
                                    <option value="salaries">{t("Salaries")}</option>
                                    <option value="maintenance">{t("Maintenance")}</option>
                                    <option value="supplies">{t("Supplies")}</option>
                                    <option value="cleaning">{t("Cleaning")}</option>
                                    <option value="food">{t("Food & Beverage")}</option>
                                    <option value="transportation">{t("Transportation")}</option>
                                    <option value="marketing">{t("Marketing")}</option>
                                    <option value="other">{t("Other")}</option>
                                </select>
                            </div>

                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    Description <span className="hqb-text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="hqb-input-field"
                                    placeholder={t('What was this expense for?')}
                                    required
                                />
                            </div>

                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">
                                    Amount <span className="hqb-text-red-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    value={formData.amount}
                                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                    className="hqb-input-field"
                                    placeholder="0.00"
                                    step="0.01"
                                    min="0.01"
                                    required
                                />
                            </div>

                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Date")}</label>
                                <input
                                    type="date"
                                    value={formData.expense_date}
                                    onChange={(e) => setFormData({ ...formData, expense_date: e.target.value })}
                                    className="hqb-input-field"
                                />
                            </div>

                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Payment Method")}</label>
                                <select
                                    value={formData.payment_method}
                                    onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                                    className="hqb-input-field"
                                >
                                    <option value="cash">{t("Cash")}</option>
                                    <option value="credit_card">{t("Credit Card")}</option>
                                    <option value="bank_transfer">{t("Bank Transfer")}</option>
                                    <option value="check">{t("Check")}</option>
                                    <option value="other">{t("Other")}</option>
                                </select>
                            </div>

                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Vendor")}</label>
                                <input
                                    type="text"
                                    value={formData.vendor}
                                    onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                                    className="hqb-input-field"
                                    placeholder={t('Vendor name')}
                                />
                            </div>

                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700 hqb-mb-1">{t("Notes")}</label>
                                <textarea
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                    rows="2"
                                    className="hqb-input-field"
                                    placeholder={t('Additional notes...')}
                                />
                            </div>

                            <button type="submit" className="hqb-btn-primary hqb-w-full">
                                {editingExpense ? 'Update Expense' : 'Create Expense'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ExpensesPage;
