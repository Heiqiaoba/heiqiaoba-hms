/**
 * FoodMenuPage - Hotel Food & Beverage Menu Management
 * Allows staff to manage food categories and menu items with availability.
 */
import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaUtensils, FaTags } from 'react-icons/fa';
import foodService from '../services/foodService';
import { useI18n } from '../i18n';

const FoodMenuPage = () => {
    const { t } = useI18n();
    const [categories, setCategories] = useState([]);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('items');
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [showItemModal, setShowItemModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [editingItem, setEditingItem] = useState(null);
    const [categoryFilter, setCategoryFilter] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    // Category form state
    const [categoryForm, setCategoryForm] = useState({ name: '', description: '' });
    // Item form state
    const [itemForm, setItemForm] = useState({
        category_id: '',
        name: '',
        description: '',
        price: '',
        is_available: true,
        image_url: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [catRes, itemRes] = await Promise.all([
                foodService.getCategories(),
                foodService.getItems()
            ]);
            if (catRes.success) setCategories(catRes.data || []);
            if (itemRes.success) setItems(itemRes.data || []);
        } catch (error) {
            toast.error(t('Failed to load menu data'));
        } finally {
            setLoading(false);
        }
    };

    // Categories CRUD
    const handleCategorySubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingCategory) {
                await foodService.updateCategory(editingCategory.id, categoryForm);
                toast.success(t('Category updated'));
            } else {
                await foodService.createCategory(categoryForm);
                toast.success(t('Category created'));
            }
            setShowCategoryModal(false);
            setEditingCategory(null);
            setCategoryForm({ name: '', description: '' });
            fetchData();
        } catch (error) {
            toast.error(error.message || 'Failed to save category');
        }
    };

    const handleDeleteCategory = async (id) => {
        if (!window.confirm('Delete this category?')) return;
        try {
            await foodService.deleteCategory(id);
            toast.success(t('Category deleted'));
            fetchData();
        } catch (error) {
            toast.error(t('Failed to delete category'));
        }
    };

    // Items CRUD
    const handleItemSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingItem) {
                await foodService.updateItem(editingItem.id, itemForm);
                toast.success(t('Item updated'));
            } else {
                await foodService.createItem(itemForm);
                toast.success(t('Item created'));
            }
            setShowItemModal(false);
            setEditingItem(null);
            setItemForm({ category_id: '', name: '', description: '', price: '', is_available: true, image_url: '' });
            fetchData();
        } catch (error) {
            toast.error(error.message || 'Failed to save item');
        }
    };

    const handleDeleteItem = async (id) => {
        if (!window.confirm('Delete this item?')) return;
        try {
            await foodService.deleteItem(id);
            toast.success(t('Item deleted'));
            fetchData();
        } catch (error) {
            toast.error(t('Failed to delete item'));
        }
    };

    const filteredItems = items.filter(item => {
        const matchSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.description?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchCategory = categoryFilter ? item.category_id === parseInt(categoryFilter) : true;
        return matchSearch && matchCategory;
    });

    if (loading) {
        return <div className="hqb-text-center hqb-py-12">{t("Loading menu...")}</div>;
    }

    return (
        <div>
            <div className="hqb-flex hqb-justify-between hqb-items-center hqb-mb-6">
                <h1 className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">{t('food.menu.title')}</h1>
                <div className="hqb-flex hqb-gap-2">
                    <button
                        onClick={() => { setEditingCategory(null); setCategoryForm({ name: '', description: '' }); setShowCategoryModal(true); }}
                        className="hqb-btn-secondary hqb-text-sm hqb-flex hqb-items-center hqb-gap-1"
                    >
                        <FaTags /> Add Category
                    </button>
                    <button
                        onClick={() => { setEditingItem(null); setItemForm({ category_id: '', name: '', description: '', price: '', is_available: true, image_url: '' }); setShowItemModal(true); }}
                        className="hqb-btn-primary hqb-text-sm hqb-flex hqb-items-center hqb-gap-1"
                    >
                        <FaPlus /> Add Item
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="hqb-flex hqb-gap-2 hqb-mb-6 hqb-border-b hqb-border-gray-200">
                <button
                    onClick={() => setActiveTab('items')}
                    className={`hqb-px-4 hqb-py-2 hqb-border-b-2 hqb-transition-colors ${activeTab === 'items' ? 'hqb-border-primary-500 hqb-text-primary-600' : 'hqb-border-transparent hqb-text-gray-500 hover:hqb-text-gray-700'}`}
                >
                    <FaUtensils className="hqb-inline hqb-mr-2" /> Food Items
                </button>
                <button
                    onClick={() => setActiveTab('categories')}
                    className={`hqb-px-4 hqb-py-2 hqb-border-b-2 hqb-transition-colors ${activeTab === 'categories' ? 'hqb-border-primary-500 hqb-text-primary-600' : 'hqb-border-transparent hqb-text-gray-500 hover:hqb-text-gray-700'}`}
                >
                    <FaTags className="hqb-inline hqb-mr-2" /> Categories
                </button>
            </div>

            {/* Categories Tab */}
            {activeTab === 'categories' && (
                <div className="hqb-card">
                    {categories.length === 0 ? (
                        <p className="hqb-text-gray-500 hqb-text-center hqb-py-8">{t("No categories yet. Add one!")}</p>
                    ) : (
                        <div className="hqb-grid hqb-grid-cols-1 md:hqb-grid-cols-2 lg:hqb-grid-cols-3 hqb-gap-4">
                            {categories.map(cat => (
                                <div key={cat.id} className="hqb-bg-gray-50 hqb-rounded-lg hqb-p-4 hqb-flex hqb-justify-between hqb-items-center hover:hqb-shadow-md hqb-transition">
                                    <div>
                                        <h3 className="hqb-font-semibold">{cat.name}</h3>
                                        <p className="hqb-text-sm hqb-text-gray-500">{cat.description || 'No description'}</p>
                                    </div>
                                    <div className="hqb-flex hqb-gap-2">
                                        <button
                                            onClick={() => { setEditingCategory(cat); setCategoryForm({ name: cat.name, description: cat.description || '' }); setShowCategoryModal(true); }}
                                            className="hqb-p-1.5 hqb-text-blue-600 hover:hqb-bg-blue-50 hqb-rounded"
                                        >
                                            <FaEdit />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteCategory(cat.id)}
                                            className="hqb-p-1.5 hqb-text-red-600 hover:hqb-bg-red-50 hqb-rounded"
                                        >
                                            <FaTrash />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Items Tab */}
            {activeTab === 'items' && (
                <>
                    {/* Filters */}
                    <div className="hqb-card hqb-mb-6">
                        <div className="hqb-flex hqb-flex-col sm:hqb-flex-row hqb-gap-4">
                            <div className="hqb-flex-1 hqb-relative">
                                <FaSearch className="hqb-absolute hqb-left-3 hqb-top-1/2 hqb-transform hqb--translate-y-1/2 hqb-text-gray-400" />
                                <input
                                    type="text"
                                    placeholder={t('Search items...')}
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="hqb-input-field hqb-pl-10"
                                />
                            </div>
                            <div className="sm:hqb-w-48">
                                <select
                                    value={categoryFilter}
                                    onChange={(e) => setCategoryFilter(e.target.value)}
                                    className="hqb-input-field"
                                >
                                    <option value="">{t("All Categories")}</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Items Grid */}
                    <div className="hqb-grid hqb-grid-cols-1 md:hqb-grid-cols-2 lg:hqb-grid-cols-3 hqb-gap-4">
                        {filteredItems.map(item => {
                            const category = categories.find(c => c.id === item.category_id);
                            return (
                                <div key={item.id} className="hqb-card hover:hqb-shadow-lg hqb-transition">
                                    <div className="hqb-flex hqb-justify-between hqb-items-start">
                                        <div className="hqb-flex-1">
                                            <div className="hqb-flex hqb-items-center hqb-gap-2 hqb-flex-wrap">
                                                <h3 className="hqb-font-semibold hqb-text-gray-900">{item.name}</h3>
                                                <span className={`hqb-px-2 hqb-py-0.5 hqb-text-xs hqb-font-medium hqb-rounded-full ${item.is_available ? 'hqb-bg-green-100 hqb-text-green-800' : 'hqb-bg-red-100 hqb-text-red-800'}`}>
                                                    {item.is_available ? t('Available') : 'Unavailable'}
                                                </span>
                                            </div>
                                            <p className="hqb-text-sm hqb-text-gray-500 hqb-mt-1">{item.description || 'No description'}</p>
                                            <div className="hqb-mt-2 hqb-flex hqb-items-center hqb-gap-3 hqb-text-sm">
                                                <span className="hqb-font-bold hqb-text-primary-600">${item.price}</span>
                                                {category && <span className="hqb-text-gray-400">• {category.name}</span>}
                                            </div>
                                        </div>
                                        <div className="hqb-flex hqb-gap-1">
                                            <button
                                                onClick={() => { setEditingItem(item); setItemForm({ ...item, category_id: item.category_id || '' }); setShowItemModal(true); }}
                                                className="hqb-p-1.5 hqb-text-blue-600 hover:hqb-bg-blue-50 hqb-rounded"
                                            >
                                                <FaEdit />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteItem(item.id)}
                                                className="hqb-p-1.5 hqb-text-red-600 hover:hqb-bg-red-50 hqb-rounded"
                                            >
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        {filteredItems.length === 0 && (
                            <div className="hqb-col-span-full hqb-text-center hqb-py-8 hqb-text-gray-500">{t("No items found")}</div>
                        )}
                    </div>
                </>
            )}

            {/* Category Modal */}
            {showCategoryModal && (
                <div className="hqb-fixed hqb-inset-0 hqb-z-50 hqb-bg-black/50 hqb-flex hqb-items-center hqb-justify-center hqb-p-4">
                    <div className="hqb-bg-white hqb-rounded-xl hqb-shadow-2xl hqb-max-w-md hqb-w-full">
                        <div className="hqb-p-4 hqb-border-b hqb-border-gray-200 hqb-flex hqb-justify-between hqb-items-center">
                            <h2 className="hqb-text-lg hqb-font-bold">{editingCategory ? 'Edit Category' : 'Add Category'}</h2>
                            <button onClick={() => { setShowCategoryModal(false); setEditingCategory(null); }} className="hqb-text-gray-500 hover:hqb-text-gray-700">×</button>
                        </div>
                        <form onSubmit={handleCategorySubmit} className="hqb-p-6 hqb-space-y-4">
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700">{t("Name *")}</label>
                                <input
                                    type="text"
                                    value={categoryForm.name}
                                    onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                                    className="hqb-input-field"
                                    required
                                />
                            </div>
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700">{t("Description")}</label>
                                <textarea
                                    value={categoryForm.description}
                                    onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                                    className="hqb-input-field"
                                    rows="2"
                                />
                            </div>
                            <div className="hqb-flex hqb-justify-end hqb-gap-3">
                                <button type="button" onClick={() => { setShowCategoryModal(false); setEditingCategory(null); }} className="hqb-btn-secondary">{t("Cancel")}</button>
                                <button type="submit" className="hqb-btn-primary">{editingCategory ? 'Update' : 'Create'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Item Modal */}
            {showItemModal && (
                <div className="hqb-fixed hqb-inset-0 hqb-z-50 hqb-bg-black/50 hqb-flex hqb-items-center hqb-justify-center hqb-p-4">
                    <div className="hqb-bg-white hqb-rounded-xl hqb-shadow-2xl hqb-max-w-md hqb-w-full hqb-max-h-[90vh] hqb-overflow-y-auto">
                        <div className="hqb-p-4 hqb-border-b hqb-border-gray-200 hqb-flex hqb-justify-between hqb-items-center hqb-sticky hqb-top-0 hqb-bg-white">
                            <h2 className="hqb-text-lg hqb-font-bold">{editingItem ? 'Edit Item' : 'Add Item'}</h2>
                            <button onClick={() => { setShowItemModal(false); setEditingItem(null); }} className="hqb-text-gray-500 hover:hqb-text-gray-700">×</button>
                        </div>
                        <form onSubmit={handleItemSubmit} className="hqb-p-6 hqb-space-y-4">
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700">{t("Category")}</label>
                                <select
                                    value={itemForm.category_id}
                                    onChange={(e) => setItemForm({ ...itemForm, category_id: e.target.value })}
                                    className="hqb-input-field"
                                >
                                    <option value="">{t("Select category")}</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700">{t("Name *")}</label>
                                <input
                                    type="text"
                                    value={itemForm.name}
                                    onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                                    className="hqb-input-field"
                                    required
                                />
                            </div>
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700">{t("Description")}</label>
                                <textarea
                                    value={itemForm.description}
                                    onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                                    className="hqb-input-field"
                                    rows="2"
                                />
                            </div>
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700">{t("Price *")}</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={itemForm.price}
                                    onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                                    className="hqb-input-field"
                                    required
                                />
                            </div>
                            <div>
                                <label className="hqb-block hqb-text-sm hqb-font-medium hqb-text-gray-700">{t("Image URL")}</label>
                                <input
                                    type="text"
                                    value={itemForm.image_url}
                                    onChange={(e) => setItemForm({ ...itemForm, image_url: e.target.value })}
                                    className="hqb-input-field"
                                    placeholder="https://example.com/image.jpg"
                                />
                            </div>
                            <div className="hqb-flex hqb-items-center hqb-gap-2">
                                <input
                                    type="checkbox"
                                    checked={itemForm.is_available}
                                    onChange={(e) => setItemForm({ ...itemForm, is_available: e.target.checked })}
                                    className="hqb-h-4 hqb-w-4 hqb-text-primary-600 hqb-rounded"
                                />
                                <label className="hqb-text-sm hqb-font-medium hqb-text-gray-700">{t("Available")}</label>
                            </div>
                            <div className="hqb-flex hqb-justify-end hqb-gap-3 hqb-pt-4 hqb-border-t">
                                <button type="button" onClick={() => { setShowItemModal(false); setEditingItem(null); }} className="hqb-btn-secondary">{t("Cancel")}</button>
                                <button type="submit" className="hqb-btn-primary">{editingItem ? 'Update' : 'Create'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FoodMenuPage;
