import { API_URL } from '../services/api';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  FaBed,
  FaUsers,
  FaMoneyBillWave,
  FaCalendarCheck,
  FaDoorOpen,
  FaExclamationTriangle,
  FaCheckCircle,
  FaClock,
  FaChartLine,
  FaCreditCard,
  FaWallet,
  FaUtensils,
  FaShoppingCart,
  FaList
} from 'react-icons/fa';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler
} from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import dashboardService from '../services/dashboardService';
import foodService from '../services/foodService';
import { useI18n } from '../i18n';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler
);

const DashboardPage = () => {
    const { t } = useI18n();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalRooms: 0,
    availableRooms: 0,
    occupiedRooms: 0,
    reservedRooms: 0,
    dirtyRooms: 0,
    occupancyRate: 0,
    todayArrivals: 0,
    todayDepartures: 0,
    currentGuests: 0,
    todayRevenue: 0,
    monthlyRevenue: 0,
    totalGuests: 0,
    outstandingBalance: 0,
    totalExpenses: 0,
    monthlyExpenses: 0,
    netProfit: 0
  });
  const [foodStats, setFoodStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    byStatus: [],
    recentOrders: []
  });
  const [occupancyData, setOccupancyData] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [paymentBreakdown, setPaymentBreakdown] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      const results = await Promise.allSettled([
        dashboardService.getStats(),
        dashboardService.getOccupancyData(30),
        dashboardService.getRevenueData('monthly'),
        dashboardService.getPaymentBreakdown(),
        dashboardService.getRecentActivity(10),
        foodService.getStats()
      ]);

      const [statsRes, occupancyRes, revenueRes, paymentRes, activityRes, foodRes] = results;

      if (statsRes.status === 'fulfilled' && statsRes.value?.success) {
        setStats(statsRes.value.data);
      }

      // 接口失败时保持空数组：绝不生成伪造的经营数据展示给管理者
      if (occupancyRes.status === 'fulfilled' && occupancyRes.value?.success) {
        setOccupancyData(occupancyRes.value.data || []);
      } else {
        setOccupancyData([]);
      }

      if (revenueRes.status === 'fulfilled' && revenueRes.value?.success) {
        setRevenueData(revenueRes.value.data || []);
      } else {
        setRevenueData([]);
      }

      if (paymentRes.status === 'fulfilled' && paymentRes.value?.success) {
        setPaymentBreakdown(paymentRes.value.data || []);
      } else {
        setPaymentBreakdown([]);
      }

      if (activityRes.status === 'fulfilled' && activityRes.value?.success) {
        setRecentActivity(activityRes.value.data || []);
      } else {
        setRecentActivity([]);
      }

      if (foodRes.status === 'fulfilled' && foodRes.value?.success) {
        setFoodStats(foodRes.value.data);
      } else {
        setFoodStats({
          totalOrders: 0,
          totalRevenue: 0,
          monthlyRevenue: 0,
          byStatus: [],
          recentOrders: []
        });
      }
      
      await fetchExpensesData();
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error(t('Failed to load some dashboard data'));
    } finally {
      setLoading(false);
    }
  };

  const fetchExpensesData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/expenses`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (data.success) {
        const expenses = data.data || [];
        const totalExpenses = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
        const monthlyExpenses = expenses
          .filter(e => { const d = new Date(e.expense_date), now = new Date(); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); })
          .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
        
        setStats(prev => ({
          ...prev,
          totalExpenses,
          monthlyExpenses,
          netProfit: (prev.monthlyRevenue || 0) - monthlyExpenses
        }));
      }
    } catch (error) {
      console.error('Error fetching expenses:', error);
    }
  };

  // Chart configurations
  const occupancyChartData = {
    labels: occupancyData.map(d => d.date) || [],
    datasets: [
      {
        label: t('Occupied'),
        data: occupancyData.map(d => d.occupied || 0) || [],
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 2
      },
      {
        label: t('Reserved'),
        data: occupancyData.map(d => d.reserved || 0) || [],
        backgroundColor: 'rgba(251, 191, 36, 0.5)',
        borderColor: 'rgb(251, 191, 36)',
        borderWidth: 2
      }
    ]
  };

  const revenueChartData = {
    labels: revenueData.map(d => d.label) || [],
    datasets: [{
      label: 'Revenue',
      data: revenueData.map(d => d.revenue || 0) || [],
      backgroundColor: 'rgba(16, 185, 129, 0.2)',
      borderColor: 'rgb(16, 185, 129)',
      borderWidth: 2,
      fill: true,
      tension: 0.4
    }]
  };

  const paymentChartData = {
    labels: paymentBreakdown.map(d => d.payment_method?.replace('_', ' ') || t('Other')) || [],
    datasets: [{
      data: paymentBreakdown.map(d => d.total || 0) || [],
      backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'],
      borderWidth: 1
    }]
  };

  const foodStatusChartData = {
    labels: foodStats.byStatus.map(s => s.status || 'unknown') || [],
    datasets: [{
      data: foodStats.byStatus.map(s => s.count || 0) || [],
      backgroundColor: ['#f59e0b', '#3b82f6', '#10b981', '#8b5cf6', '#ef4444'],
      borderWidth: 1
    }]
  };

  const StatCard = ({ icon: Icon, title, value, color, subtitle, prefix = '' }) => (
    <div className="hqb-card hover:hqb-shadow-lg hqb-transition-all hqb-duration-300">
      <div className="hqb-flex hqb-items-start hqb-justify-between">
        <div>
          <p className="hqb-text-sm hqb-text-gray-600">{title}</p>
          <p className="hqb-text-2xl hqb-font-bold hqb-text-gray-900 hqb-mt-1">
            {prefix}{typeof value === 'number' ? value.toLocaleString() : value}
          </p>
          {subtitle && <p className="hqb-text-xs hqb-text-gray-500 hqb-mt-1">{subtitle}</p>}
        </div>
        <div className={`hqb-p-3 hqb-rounded-lg ${color}`}>
          <Icon className="hqb-h-6 hqb-w-6 hqb-text-white" />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="hqb-flex hqb-items-center hqb-justify-center hqb-h-96">
        <div className="hqb-text-center">
          <div className="hqb-animate-spin hqb-rounded-full hqb-h-12 hqb-w-12 hqb-border-b-2 hqb-border-primary-600 hqb-mx-auto"></div>
          <p className="hqb-mt-4 hqb-text-gray-600">{t("Loading dashboard...")}</p>
        </div>
      </div>
    );
  }

  // Calculate total revenue
  const totalRevenue = (stats.monthlyRevenue || 0) + (foodStats.monthlyRevenue || 0);

  return (
    <div>
      <div className="hqb-mb-8">
        <h1 className="hqb-text-2xl hqb-font-bold hqb-text-gray-900">
          Welcome back, {user?.name || t('User')}! 👋
        </h1>
        <p className="hqb-text-gray-600 hqb-mt-1">{t("Here's what's happening with your hotel today")}</p>
      </div>

      {/* Stats Grid - Row 1 (with Food Revenue & Total Revenue) */}
      <div className="hqb-grid hqb-grid-cols-1 sm:hqb-grid-cols-2 lg:hqb-grid-cols-6 hqb-gap-4 hqb-mb-6">
        <StatCard
          icon={FaBed}
          title={t('Total Rooms')}
          value={stats.totalRooms || 0}
          color="hqb-bg-primary-500"
          subtitle={`${stats.availableRooms || 0} available • ${stats.occupiedRooms || 0} occupied`}
        />
        <StatCard
          icon={FaDoorOpen}
          title={t('Occupancy Rate')}
          value={`${stats.occupancyRate || 0}%`}
          color="hqb-bg-green-500"
          subtitle={`${stats.occupiedRooms || 0} rooms occupied`}
        />
        <StatCard
          icon={FaUsers}
          title={t('Current Guests')}
          value={stats.currentGuests || 0}
          color="hqb-bg-blue-500"
          subtitle={`${stats.todayArrivals || 0} arriving today`}
        />
        <StatCard
          icon={FaMoneyBillWave}
          title={t('Hotel Revenue')}
          value={stats.monthlyRevenue || 0}
          color="hqb-bg-yellow-500"
          prefix="$"
          subtitle={t('This month')}
        />
        <StatCard
          icon={FaUtensils}
          title={t('Food Revenue')}
          value={foodStats.monthlyRevenue || 0}
          color="hqb-bg-amber-500"
          prefix="$"
          subtitle={t('This month')}
        />
        <StatCard
          icon={FaMoneyBillWave}
          title={t('Total Revenue')}
          value={totalRevenue}
          color="hqb-bg-emerald-500"
          prefix="$"
          subtitle={t('Hotel + Food')}
        />
      </div>

      {/* Stats Grid - Row 2 */}
      <div className="hqb-grid hqb-grid-cols-1 sm:hqb-grid-cols-2 lg:hqb-grid-cols-4 hqb-gap-4 hqb-mb-8">
        <StatCard
          icon={FaCalendarCheck}
          title="Today's Arrivals"
          value={stats.todayArrivals || 0}
          color="hqb-bg-indigo-500"
        />
        <StatCard
          icon={FaClock}
          title="Today's Departures"
          value={stats.todayDepartures || 0}
          color="hqb-bg-purple-500"
        />
        <StatCard
          icon={FaExclamationTriangle}
          title={t('Dirty Rooms')}
          value={stats.dirtyRooms || 0}
          color="hqb-bg-red-500"
          subtitle={t('Need cleaning')}
        />
        <StatCard
          icon={FaCreditCard}
          title={t('Outstanding Balance')}
          value={stats.outstandingBalance || 0}
          color="hqb-bg-orange-500"
          prefix="$"
        />
      </div>

      {/* Food Stats Row */}
      <div className="hqb-grid hqb-grid-cols-1 sm:hqb-grid-cols-2 lg:hqb-grid-cols-4 hqb-gap-4 hqb-mb-8">
        <StatCard
          icon={FaUtensils}
          title={t('Total Food Orders')}
          value={foodStats.totalOrders || 0}
          color="hqb-bg-amber-500"
        />
        <StatCard
          icon={FaShoppingCart}
          title={t('Food Revenue (All Time)')}
          value={foodStats.totalRevenue || 0}
          color="hqb-bg-emerald-500"
          prefix="$"
        />
        <StatCard
          icon={FaList}
          title={t('Pending Orders')}
          value={foodStats.byStatus?.find(s => s.status === 'pending')?.count || 0}
          color="hqb-bg-yellow-500"
        />
        <StatCard
          icon={FaCheckCircle}
          title={t('Ready Orders')}
          value={foodStats.byStatus?.find(s => s.status === 'ready')?.count || 0}
          color="hqb-bg-green-500"
        />
      </div>

      {/* Expenses & Profit Row */}
      <div className="hqb-grid hqb-grid-cols-1 sm:hqb-grid-cols-2 lg:hqb-grid-cols-3 hqb-gap-4 hqb-mb-8">
        <StatCard
          icon={FaWallet}
          title={t('Total Expenses')}
          value={stats.totalExpenses || 0}
          color="hqb-bg-red-500"
          prefix="$"
        />
        <StatCard
          icon={FaWallet}
          title={t('Monthly Expenses')}
          value={stats.monthlyExpenses || 0}
          color="hqb-bg-orange-500"
          prefix="$"
        />
        <StatCard
          icon={FaMoneyBillWave}
          title={t('Net Profit')}
          value={stats.netProfit || 0}
          color={stats.netProfit >= 0 ? 'hqb-bg-green-500' : 'hqb-bg-red-500'}
          prefix="$"
          subtitle={stats.netProfit >= 0 ? '💰 Profitable' : '📉 Loss'}
        />
      </div>

      {/* Charts Section */}
      <div className="hqb-grid hqb-grid-cols-1 lg:hqb-grid-cols-2 hqb-gap-6 hqb-mb-8">
        <div className="hqb-card">
          <h3 className="hqb-text-lg hqb-font-semibold hqb-text-gray-900 hqb-mb-4 hqb-flex hqb-items-center hqb-gap-2">
            <FaChartLine className="hqb-text-primary-500" />
            Room Occupancy (30 Days)
          </h3>
          <div className="hqb-h-64">
            {occupancyData.length > 0 ? (
              <Bar 
                data={occupancyChartData} 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: 'top' } },
                  scales: { y: { beginAtZero: true } }
                }}
              />
            ) : (
              <div className="hqb-flex hqb-items-center hqb-justify-center hqb-h-full hqb-text-gray-500">{t("No occupancy data")}</div>
            )}
          </div>
        </div>

        <div className="hqb-card">
          <h3 className="hqb-text-lg hqb-font-semibold hqb-text-gray-900 hqb-mb-4 hqb-flex hqb-items-center hqb-gap-2">
            <FaMoneyBillWave className="hqb-text-green-500" />
            Monthly Revenue
          </h3>
          <div className="hqb-h-64">
            {revenueData.length > 0 ? (
              <Line 
                data={revenueChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: 'top' } },
                  scales: { y: { beginAtZero: true, ticks: { callback: (value) => '$' + value } } }
                }}
              />
            ) : (
              <div className="hqb-flex hqb-items-center hqb-justify-center hqb-h-full hqb-text-gray-500">{t("No revenue data")}</div>
            )}
          </div>
        </div>
      </div>

      {/* Third Row - Food Status & Payment Breakdown & Recent Activity */}
      <div className="hqb-grid hqb-grid-cols-1 lg:hqb-grid-cols-3 hqb-gap-6 hqb-mb-8">
        <div className="hqb-card lg:hqb-col-span-1">
          <h3 className="hqb-text-lg hqb-font-semibold hqb-text-gray-900 hqb-mb-4 hqb-flex hqb-items-center hqb-gap-2">
            <FaUtensils className="hqb-text-amber-500" />
            Food Orders by Status
          </h3>
          <div className="hqb-h-48">
            {foodStats.byStatus && foodStats.byStatus.length > 0 ? (
              <Pie 
                data={foodStatusChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: { boxWidth: 10, padding: 10, font: { size: 10 } }
                    }
                  }
                }}
              />
            ) : (
              <div className="hqb-flex hqb-items-center hqb-justify-center hqb-h-full hqb-text-gray-500">{t("No food orders")}</div>
            )}
          </div>
        </div>

        <div className="hqb-card lg:hqb-col-span-1">
          <h3 className="hqb-text-lg hqb-font-semibold hqb-text-gray-900 hqb-mb-4 hqb-flex hqb-items-center hqb-gap-2">
            <FaCreditCard className="hqb-text-purple-500" />
            Payment Methods
          </h3>
          <div className="hqb-h-48">
            {paymentBreakdown.length > 0 ? (
              <Pie 
                data={paymentChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: { boxWidth: 10, padding: 10, font: { size: 10 } }
                    }
                  }
                }}
              />
            ) : (
              <div className="hqb-flex hqb-items-center hqb-justify-center hqb-h-full hqb-text-gray-500">{t("No payment data")}</div>
            )}
          </div>
        </div>

        <div className="hqb-card lg:hqb-col-span-1">
          <h3 className="hqb-text-lg hqb-font-semibold hqb-text-gray-900 hqb-mb-4">{t("Recent Activity")}</h3>
          <div className="hqb-space-y-3 hqb-max-h-64 hqb-overflow-y-auto">
            {recentActivity.length === 0 ? (
              <p className="hqb-text-gray-500 hqb-text-center hqb-py-4">{t("No recent activity")}</p>
            ) : (
              recentActivity.map((activity, index) => (
                <div key={index} className="hqb-flex hqb-items-center hqb-justify-between hqb-p-3 hqb-bg-gray-50 hqb-rounded-lg hover:hqb-bg-gray-100 hqb-transition-colors">
                  <div className="hqb-flex hqb-items-center hqb-gap-3">
                    {activity.type === 'reservation' ? (
                      <FaCalendarCheck className="hqb-text-blue-500" />
                    ) : (
                      <FaMoneyBillWave className="hqb-text-green-500" />
                    )}
                    <div>
                      <p className="hqb-text-sm hqb-font-medium hqb-text-gray-900">
                        {activity.type === 'reservation' ? t('Reservation') : 'Payment'}
                        {activity.guest_name && ` - ${activity.guest_name}`}
                      </p>
                      <p className="hqb-text-xs hqb-text-gray-500">
                        {activity.type === 'reservation' 
                          ? `Room ${activity.room_number || ''} • ${activity.status || t('Pending')}`
                          : `$${activity.amount || 0} • ${activity.payment_method?.replace('_', ' ') || ''}`
                        }
                      </p>
                    </div>
                  </div>
                  <span className="hqb-text-xs hqb-text-gray-400">
                    {activity.created_at ? new Date(activity.created_at).toLocaleDateString() : ''}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
