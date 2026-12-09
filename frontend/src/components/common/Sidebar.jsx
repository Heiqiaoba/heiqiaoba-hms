import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n';
import toast from 'react-hot-toast';
import {
  FaHome,
  FaUsers,
  FaBed,
  FaCalendarCheck,
  FaCreditCard,
  FaChartBar,
  FaBroom,
  FaTools,
  FaCog,
  FaSignOutAlt,
  FaHotel,
  FaBell,
  FaUserCircle,
  FaFileInvoice,
  FaMoneyBillWave,
  // ✅ Food Module Icons
  FaUtensils,
  FaShoppingCart,
  FaList
} from 'react-icons/fa';

const Sidebar = ({ isOpen = false, onClose = () => {} }) => {
  const { user, logout } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();

  const menuItems = [
    { path: '/', icon: FaHome, label: t('nav.dashboard') },
    { path: '/guests', icon: FaUsers, label: t('nav.guests') },
    { path: '/rooms', icon: FaBed, label: t('nav.rooms') },
    { path: '/reservations', icon: FaCalendarCheck, label: t('nav.reservations') },
    { path: '/payments', icon: FaCreditCard, label: t('nav.payments') },
    { path: '/invoices', icon: FaFileInvoice, label: t('nav.invoices') },
    { path: '/expenses', icon: FaMoneyBillWave, label: t('nav.expenses') },
    // ✅ Food Module Links
    { path: '/food/menu', icon: FaUtensils, label: t('nav.menu') },
    { path: '/food/place-order', icon: FaShoppingCart, label: t('nav.placeOrder') },
    { path: '/food/orders', icon: FaList, label: t('nav.foodOrders') },
    { path: '/housekeeping', icon: FaBroom, label: t('nav.housekeeping') },
    { path: '/maintenance', icon: FaTools, label: t('nav.maintenance') },
    { path: '/reports', icon: FaChartBar, label: t('nav.reports') },
    { path: '/notifications', icon: FaBell, label: t('nav.notifications') },
  ];

  // Admin/Manager only items
  if (user?.role === 'admin' || user?.role === 'manager') {
    menuItems.push({ path: '/settings', icon: FaCog, label: t('nav.settings') });
  }

  const handleLogout = () => {
    logout();
    toast.success(t('Logged out successfully'));
    navigate('/login');
  };

  // Get user initials
  const getInitials = () => {
    if (user?.name) {
      const names = user.name.split(' ');
      if (names.length >= 2) {
        return `${names[0].charAt(0)}${names[1].charAt(0)}`.toUpperCase();
      }
      return user.name.charAt(0).toUpperCase();
    }
    return 'U';
  };

  return (
    <aside className={`hqb-fixed hqb-top-0 hqb-left-0 hqb-z-40 hqb-w-64 hqb-h-screen hqb-bg-gradient-to-b hqb-from-gray-900 hqb-to-gray-800 hqb-text-white hqb-transition-transform ${isOpen ? 'hqb-translate-x-0' : 'hqb--translate-x-full'} sm:hqb-translate-x-0 hqb-shadow-2xl`}>
      <div className="hqb-h-full hqb-flex hqb-flex-col">
        {/* Logo */}
        <div className="hqb-flex hqb-items-center hqb-justify-center hqb-h-20 hqb-border-b hqb-border-gray-700/50">
          <div className="hqb-flex hqb-items-center">
            <div className="hqb-bg-primary-600 hqb-p-2 hqb-rounded-xl">
              <FaHotel className="hqb-h-6 hqb-w-6 hqb-text-white" />
            </div>
            <div className="hqb-ml-3">
              <span className="hqb-text-xl hqb-font-bold hqb-text-white">{t("HeiQiaoBa HMS")}</span>
              <p className="hqb-text-xs hqb-text-gray-400">{t("Management System")}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="hqb-flex-1 hqb-overflow-y-auto hqb-py-4 hqb-px-3">
          <p className="hqb-text-xs hqb-text-gray-500 hqb-uppercase hqb-tracking-wider hqb-px-3 hqb-mb-3">{t("Main Menu")}</p>
          <ul className="hqb-space-y-1">
            {menuItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `hqb-flex hqb-items-center hqb-px-4 hqb-py-3 hqb-rounded-lg hqb-transition-all hqb-duration-200 ${
                      isActive
                        ? 'hqb-bg-primary-600 hqb-text-white hqb-shadow-lg hqb-shadow-primary-600/30'
                        : 'hqb-text-gray-300 hover:hqb-bg-gray-800/50 hover:hqb-text-white'
                    }`
                  }
                >
                  <item.icon className="hqb-h-5 hqb-w-5 hqb-mr-3" />
                  <span className="hqb-text-sm hqb-font-medium">{item.label}</span>
                  {item.path === '/' && (
                    <span className="hqb-ml-auto hqb-bg-primary-400/20 hqb-text-primary-300 hqb-text-xs hqb-px-2 hqb-py-0.5 hqb-rounded-full">
                      Home
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* User Info & Logout */}
        <div className="hqb-border-t hqb-border-gray-700/50 hqb-p-4">
          <div className="hqb-flex hqb-items-center hqb-mb-3 hqb-bg-gray-800/50 hqb-rounded-xl hqb-p-3">
            <div className="hqb-w-10 hqb-h-10 hqb-rounded-full hqb-bg-gradient-to-br hqb-from-primary-500 hqb-to-primary-600 hqb-flex hqb-items-center hqb-justify-center hqb-text-white hqb-font-bold hqb-text-sm hqb-shadow-lg">
              {getInitials()}
            </div>
            <div className="hqb-ml-3 hqb-flex-1 hqb-min-w-0">
              <p className="hqb-text-sm hqb-font-medium hqb-text-white hqb-truncate">
                {user?.name || t('User')}
              </p>
              <p className="hqb-text-xs hqb-text-gray-400 hqb-capitalize hqb-truncate">
                {user?.role || t('Role')}
              </p>
            </div>
            <FaUserCircle className="hqb-h-5 hqb-w-5 hqb-text-gray-500" />
          </div>
          
          <button
            onClick={handleLogout}
            className="hqb-flex hqb-items-center hqb-w-full hqb-px-4 hqb-py-2.5 hqb-text-sm hqb-text-red-400 hover:hqb-bg-red-900/20 hqb-rounded-lg hqb-transition-colors group"
          >
            <FaSignOutAlt className="hqb-h-4 hqb-w-4 hqb-mr-3 group-hover:hqb-scale-110 hqb-transition-transform" />
            <span>{t("Logout")}</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
