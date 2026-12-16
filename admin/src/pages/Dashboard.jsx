import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { NavLink } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faDollarSign, faChartLine, faClipboardList, faClock, faPlus, 
  faBoxes, faShoppingCart, faWarehouse, faChartPie, faTags,
  faArrowTrendUp, faArrowTrendDown, faUsers, faRocket, faPercent,
  faBell, faSync, faExclamationTriangle, faTimes, faFire,
  faUserCheck, faUserPlus, faMapMarkerAlt, faExclamationCircle,
  faComments, faStar, faReply, faChartBar, faCalendarAlt,
  faMoneyBillTrendUp, faChartSimple, faCalendarWeek
} from '@fortawesome/free-solid-svg-icons';
import { backendUrl, currency } from "../App";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Bar, Doughnut, Pie, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, BarElement,
  ArcElement, Title, Tooltip, Legend, Filler
);

// Constants
const API_BASE = `${import.meta.env.VITE_BACKEND_URL}/api`;
const TIME_RANGES = ['daily', 'weekly', 'monthly'];
const CHART_TYPES = ['pie', 'bar'];
const PROFIT_PERIODS = ['3months', '6months', '12months', '24months'];
const PROFIT_GROWTH_TYPES = ['monthly', 'yoy', 'detailed'];

// Reusable Components
const StatCard = React.memo(({ title, value, icon, color, change, subtitle, trend }) => (
  <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#E8EFE2] hover:border-[#587a3b]/50 shadow-xs transition-all duration-200">
    <div className="flex items-start justify-between gap-3">
      <div className="flex-1 min-w-0">
        <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1 truncate">{title}</p>
        <p className="text-lg sm:text-2xl font-bold text-[#17220E] truncate">
          {typeof value === 'number' && value >= 1000 ? `Rs. ${value.toLocaleString()}` : value}
        </p>
        {subtitle && <p className="text-[11px] text-gray-500 mt-1 truncate">{subtitle}</p>}
        {change && (
          <div className="flex items-center mt-1.5">
            <FontAwesomeIcon 
              icon={change > 0 ? faArrowTrendUp : faArrowTrendDown} 
              className={`text-xs mr-1 ${change > 0 ? 'text-[#587a3b]' : 'text-red-600'}`} 
            />
            <p className={`text-xs font-semibold ${change > 0 ? 'text-[#587a3b]' : 'text-red-600'}`}>
              {change > 0 ? '+' : ''}{change}%
            </p>
          </div>
        )}
        {trend && <div className="flex items-center mt-1"><span className="text-xs text-gray-500">{trend}</span></div>}
      </div>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color} shadow-xs flex-shrink-0`}>
        <FontAwesomeIcon icon={icon} className="text-sm text-white" />
      </div>
    </div>
  </div>
));

const StatusBadge = React.memo(({ status }) => {
  const colors = { 
    Delivered: 'bg-[#F5F8F2] text-[#3b5327] border border-[#D2DEC5]', 
    Processing: 'bg-blue-50 text-blue-800 border border-blue-200', 
    Shipped: 'bg-amber-50 text-amber-800 border border-amber-200',
    'Order Placed': 'bg-purple-50 text-purple-800 border border-purple-200',
    Packing: 'bg-orange-50 text-orange-800 border border-orange-200'
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${colors[status] || 'bg-gray-100 text-gray-800'}`}>
      {status}
    </span>
  );
});

const StockBadge = React.memo(({ stock }) => (
  <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${
    stock <= 2 ? 'bg-red-100 text-red-800' : 
    stock <= 5 ? 'bg-amber-100 text-amber-800' : 
    'bg-[#F5F8F2] text-[#3b5327]'
  }`}>
    {stock} left
  </span>
));

const ChartToggle = React.memo(({ chartKey, currentView, onToggle, options = CHART_TYPES }) => (
  <div className="flex gap-1 bg-[#F5F8F2] border border-[#E8EFE2] rounded-xl p-1">
    {options.map(type => (
      <button
        key={type}
        onClick={() => onToggle(type)}
        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
          currentView === type ? 'bg-[#587a3b] text-white shadow-xs' : 'text-gray-600 hover:text-[#17220E]'
        }`}
      >
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </button>
    ))}
  </div>
));

const TimeRangeSelector = ({ currentRange, onRangeChange, options }) => (
  <div className="flex gap-1 bg-white border border-[#E8EFE2] rounded-xl p-1">
    {options.map(range => (
      <button 
        key={range} 
        onClick={() => onRangeChange(range)} 
        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
          currentRange === range ? 'bg-[#587a3b] text-white shadow-xs' : 'text-gray-600 hover:text-[#17220E]'
        }`}
      >
        {range.charAt(0).toUpperCase() + range.slice(1)}
      </button>
    ))}
  </div>
);

const LoadingSpinner = () => (
  <div className="min-h-[60vh] flex items-center justify-center p-4">
    <div className="text-center">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#587a3b] mx-auto"></div>
      <p className="mt-3 text-sm text-[#3b5327] font-medium">Loading dashboard analytics...</p>
    </div>
  </div>
);

const EmptyState = ({ icon, message }) => (
  <div className="flex items-center justify-center h-full text-gray-500 p-3 sm:p-4">
    <div className="text-center">
      <FontAwesomeIcon icon={icon} className="text-2xl sm:text-3xl lg:text-4xl text-gray-300 mb-1 sm:mb-2" />
      <p className="text-xs sm:text-sm">{message}</p>
    </div>
  </div>
);

// Custom Hook for API calls
const useApi = () => {
  const fetchData = useCallback(async (url, options = {}) => {
    try {
      const response = await fetch(url, options);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error(`Error fetching ${url}:`, error);
      throw error;
    }
  }, []);

  return { fetchData };
};

const Dashboard = () => {
  // State management
  const [dashboardData, setDashboardData] = useState({
    stats: {},
    recentOrders: [],
    topProducts: [],
    lowStockProducts: [],
    customerInsights: {},
    dealData: { topDeals: [], dealPerformance: [], dealStats: {} },
    alerts: []
  });
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('monthly');
  const [showAlertsModal, setShowAlertsModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [chartViews, setChartViews] = useState({
    revenue: 'pie',
    customers: 'pie',
    products: 'bar',
    profitTrend: 'line'
  });
  const [profitTimeRange, setProfitTimeRange] = useState('6months');
  const [profitGrowthType, setProfitGrowthType] = useState('monthly');
  const [profitTrend, setProfitTrend] = useState([]);
  const [profitGrowth, setProfitGrowth] = useState([]);
  const [yearOverYearProfit, setYearOverYearProfit] = useState([]);
  const [profitGrowthSummary, setProfitGrowthSummary] = useState({});

  const { fetchData } = useApi();

  // Memoized data calculations
  const combinedMetrics = useMemo(() => {
    const { stats } = dashboardData;
    const productRevenue = stats.totalProductRevenue || 0;
    const dealRevenue = stats.totalDealRevenue || 0;
    const totalRevenue = productRevenue + dealRevenue;
    
    const productCost = stats.totalProductCost || 0;
    const dealCost = stats.totalDealCost || 0;
    const totalCost = productCost + dealCost;
    
    const productProfit = stats.totalProductProfit || 0;
    const dealProfit = stats.totalDealProfit || 0;
    const totalProfit = productProfit + dealProfit;

    return {
      productRevenue,
      productCost,
      productProfit,
      dealRevenue,
      dealCost,
      dealProfit,
      totalRevenue,
      totalCost,
      totalProfit,
      totalProductSold: stats.totalItemsSold - (stats.dealsSold || 0),
      totalInventoryValue: (stats.inventoryValue || 0) + (stats.dealInventoryValue || 0)
    };
  }, [dashboardData.stats]);

  const totalNotificationsCount = useMemo(() => {
    return dashboardData.alerts.filter(alert => !alert.read).length;
  }, [dashboardData.alerts]);

  // API calls
  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchData(`${API_BASE}/dashboard/stats?timeRange=${timeRange}`);
      setDashboardData(data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, [timeRange, fetchData]);

  // Fetch profit trend data
  const fetchProfitTrend = useCallback(async () => {
    try {
      const data = await fetchData(`${API_BASE}/dashboard/profit-trend?period=${profitTimeRange}`);
      if (data.trend && data.trend.length > 0) {
        setProfitTrend(data.trend);
      } else {
        setProfitTrend([]);
      }
    } catch (error) {
      console.error('Error fetching profit trend:', error);
      setProfitTrend([]);
    }
  }, [profitTimeRange, fetchData]);

  // Fetch detailed profit growth data
  const fetchProfitGrowth = useCallback(async () => {
    try {
      const data = await fetchData(`${API_BASE}/dashboard/profit-growth?period=${profitTimeRange}`);
      if (data.profitGrowth && data.profitGrowth.length > 0) {
        setProfitGrowth(data.profitGrowth);
        setProfitGrowthSummary(data.summary || {});
      } else {
        setProfitGrowth([]);
        setProfitGrowthSummary({});
      }
    } catch (error) {
      console.error('Error fetching profit growth:', error);
      setProfitGrowth([]);
      setProfitGrowthSummary({});
    }
  }, [profitTimeRange, fetchData]);

  // Fetch year-over-year profit growth
  const fetchYearOverYearProfit = useCallback(async () => {
    try {
      const data = await fetchData(`${API_BASE}/dashboard/profit-growth/yoy`);
      if (data.comparison && data.comparison.length > 0) {
        setYearOverYearProfit(data);
      } else {
        setYearOverYearProfit({ comparison: [], summary: {} });
      }
    } catch (error) {
      console.error('Error fetching year-over-year profit growth:', error);
      setYearOverYearProfit({ comparison: [], summary: {} });
    }
  }, [fetchData]);

  // Event handlers
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      fetchDashboardData(), 
      fetchProfitTrend(),
      fetchProfitGrowth(),
      fetchYearOverYearProfit()
    ]);
    setRefreshing(false);
  }, [fetchDashboardData, fetchProfitTrend, fetchProfitGrowth, fetchYearOverYearProfit]);

  const handleChartToggle = useCallback((chartKey, viewType) => {
    setChartViews(prev => ({
      ...prev,
      [chartKey]: viewType
    }));
  }, []);

  const handleTimeRangeChange = useCallback((range) => {
    setTimeRange(range);
  }, []);

  const handleProfitGrowthTypeChange = useCallback((type) => {
    setProfitGrowthType(type);
  }, []);

  // Effects
  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  useEffect(() => {
    fetchProfitTrend();
    fetchProfitGrowth();
    fetchYearOverYearProfit();
  }, [fetchProfitTrend, fetchProfitGrowth, fetchYearOverYearProfit]);

  // Chart data preparation using actual backend data
  const chartConfigs = useMemo(() => {
    const { customerInsights, topProducts } = dashboardData;

    const getProductNames = () => {
      if (topProducts?.length > 0) {
        return topProducts.map(product => product.name || `Product ${product._id}`);
      }
      return ['No Product Data'];
    };

    const getProductSalesData = () => {
      if (topProducts?.length > 0) {
        return topProducts.map(product => product.totalSales || 0);
      }
      return [0];
    };

    const sharedTooltip = {
      backgroundColor: '#17220E',
      titleColor: '#F5F8F2',
      bodyColor: '#E8EFE2',
      padding: 12,
      cornerRadius: 10,
      displayColors: true,
      boxPadding: 5,
    };

    const sharedGrid = {
      color: 'rgba(23, 34, 14, 0.06)',
      drawBorder: false,
    };

    const profitTrendConfigs = {
      line: {
        data: {
          labels: profitTrend.map(item => item.period),
          datasets: [{
            label: 'Net Profit (Rs.)',
            data: profitTrend.map(item => item.profit),
            borderColor: '#587a3b',
            backgroundColor: 'rgba(88, 122, 59, 0.14)',
            pointBackgroundColor: '#3b5327',
            pointBorderColor: '#ffffff',
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6,
            borderWidth: 2.5,
            tension: 0.4,
            fill: true,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: sharedTooltip,
          },
          scales: {
            y: {
              beginAtZero: true,
              grid: sharedGrid,
              border: { display: false },
              ticks: {
                color: '#6b7280',
                font: { size: 11 },
                callback: (value) => 'Rs. ' + value.toLocaleString(),
              }
            },
            x: {
              grid: { display: false },
              border: { display: false },
              ticks: { color: '#6b7280', font: { size: 11 } }
            }
          }
        }
      },
      bar: {
        data: {
          labels: profitTrend.map(item => item.period),
          datasets: [{
            label: 'Net Profit (Rs.)',
            data: profitTrend.map(item => item.profit),
            backgroundColor: '#587a3b',
            hoverBackgroundColor: '#3b5327',
            borderRadius: 8,
            borderSkipped: false,
            maxBarThickness: 38,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: sharedTooltip,
          },
          scales: {
            y: {
              beginAtZero: true,
              grid: sharedGrid,
              border: { display: false },
              ticks: {
                color: '#6b7280',
                font: { size: 11 },
                callback: (value) => 'Rs. ' + value.toLocaleString(),
              }
            },
            x: {
              grid: { display: false },
              border: { display: false },
              ticks: { color: '#6b7280', font: { size: 11 } }
            }
          }
        }
      }
    };

    return {
      profitTrend: profitTrendConfigs,
      revenue: {
        pie: {
          data: {
            labels: ['Product Revenue', 'Total Cost', 'Net Profit'],
            datasets: [{
              data: [combinedMetrics.productRevenue, combinedMetrics.productCost, combinedMetrics.productProfit],
              backgroundColor: ['#587a3b', '#D97757', '#17220E'],
              borderColor: '#ffffff',
              borderWidth: 3,
              hoverOffset: 6,
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '66%',
            plugins: {
              legend: {
                position: 'bottom',
                labels: { usePointStyle: true, padding: 16, font: { size: 11 }, color: '#17220E' }
              },
              tooltip: sharedTooltip,
            }
          }
        },
        bar: {
          data: {
            labels: ['Product Revenue', 'Total Cost', 'Net Profit'],
            datasets: [{
              label: 'Amount (Rs.)',
              data: [combinedMetrics.productRevenue, combinedMetrics.productCost, combinedMetrics.productProfit],
              backgroundColor: ['#587a3b', '#D97757', '#17220E'],
              borderRadius: 8,
              borderSkipped: false,
              maxBarThickness: 48,
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: sharedTooltip,
            },
            scales: {
              y: {
                beginAtZero: true,
                grid: sharedGrid,
                border: { display: false },
                ticks: {
                  color: '#6b7280',
                  font: { size: 11 },
                  callback: (value) => 'Rs. ' + value.toLocaleString(),
                }
              },
              x: {
                grid: { display: false },
                border: { display: false },
                ticks: { color: '#6b7280', font: { size: 11 } }
              }
            }
          }
        }
      },
      customers: {
        pie: {
          data: {
            labels: ['New Customers', 'Returning Customers'],
            datasets: [{
              data: [customerInsights.newCustomers || 0, customerInsights.repeatBuyers || 0],
              backgroundColor: ['#9BB783', '#3b5327'],
              borderColor: '#ffffff',
              borderWidth: 3,
              hoverOffset: 6,
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '66%',
            plugins: {
              legend: {
                position: 'bottom',
                labels: { usePointStyle: true, padding: 16, font: { size: 11 }, color: '#17220E' }
              },
              tooltip: sharedTooltip,
            }
          }
        },
        bar: {
          data: {
            labels: ['New Customers', 'Returning Customers'],
            datasets: [{
              label: 'Customers',
              data: [customerInsights.newCustomers || 0, customerInsights.repeatBuyers || 0],
              backgroundColor: ['#9BB783', '#3b5327'],
              borderRadius: 8,
              borderSkipped: false,
              maxBarThickness: 56,
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: sharedTooltip,
            },
            scales: {
              y: {
                beginAtZero: true,
                grid: sharedGrid,
                border: { display: false },
                ticks: { color: '#6b7280', font: { size: 11 } }
              },
              x: {
                grid: { display: false },
                border: { display: false },
                ticks: { color: '#6b7280', font: { size: 11 } }
              }
            }
          }
        }
      },
      products: {
        pie: {
          data: {
            labels: getProductNames(),
            datasets: [{
              data: getProductSalesData(),
              backgroundColor: ['#17220E', '#3b5327', '#587a3b', '#83a364', '#b2c79e', '#d2dec5'],
              borderColor: '#ffffff',
              borderWidth: 3,
              hoverOffset: 6,
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '62%',
            plugins: {
              legend: {
                position: 'bottom',
                labels: { usePointStyle: true, padding: 12, font: { size: 11 }, color: '#17220E' }
              },
              tooltip: sharedTooltip,
            }
          }
        },
        bar: {
          data: {
            labels: getProductNames(),
            datasets: [{
              label: 'Units Sold',
              data: getProductSalesData(),
              backgroundColor: '#587a3b',
              hoverBackgroundColor: '#3b5327',
              borderRadius: 8,
              borderSkipped: false,
              maxBarThickness: 40,
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: sharedTooltip,
            },
            scales: {
              y: {
                beginAtZero: true,
                grid: sharedGrid,
                border: { display: false },
                ticks: { color: '#6b7280', font: { size: 11 } }
              },
              x: {
                grid: { display: false },
                border: { display: false },
                ticks: {
                  color: '#6b7280',
                  font: { size: 10 },
                  maxRotation: 25,
                  minRotation: 0
                }
              }
            }
          }
        }
      }
    };
  }, [dashboardData, combinedMetrics, profitTrend]);

  // Quick actions configuration
  const quickActions = useMemo(() => [
    { to: "/add", icon: faPlus, text: "Add Product", color: "bg-[#587a3b]" },
    { to: "/list", icon: faBoxes, text: "Manage Products", color: "bg-[#3b5327]" },
    { to: "/orders", icon: faShoppingCart, text: "View Orders", color: "bg-[#17220E]" },
    { to: "/content-management", icon: faRocket, text: "Content & CMS", color: "bg-[#587a3b]" },
  ], []);

  // Profit Growth Summary Cards
  const ProfitSummaryCards = useMemo(() => {
    if (!profitGrowthSummary || Object.keys(profitGrowthSummary).length === 0) {
      return null;
    }

    const {
      totalProfit = 0,
      averageMonthlyProfit = 0,
      totalMonths = 0,
      profitableMonths = 0,
      profitabilityRate = 0,
      bestMonth = null,
      worstMonth = null
    } = profitGrowthSummary;

    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-4 mb-4 sm:mb-5 lg:mb-6">
        <StatCard 
          title="Total Profit" 
          value={`Rs. ${totalProfit.toLocaleString()}`}
          icon={faMoneyBillTrendUp}
          color="bg-green-500"
          subtitle={`${totalMonths} months`}
        />
        <StatCard 
          title="Avg Monthly" 
          value={`Rs. ${averageMonthlyProfit.toLocaleString()}`}
          icon={faChartSimple}
          color="bg-blue-500"
          subtitle={`${profitabilityRate.toFixed(1)}% profitable`}
        />
        <StatCard 
          title="Profitable Months" 
          value={profitableMonths}
          icon={faCalendarWeek}
          color="bg-emerald-500"
          subtitle={`${totalMonths} total`}
        />
        <StatCard 
          title="Best Month" 
          value={bestMonth ? `Rs. ${bestMonth.profit.toLocaleString()}` : 'N/A'}
          icon={faChartLine}
          color="bg-purple-500"
          subtitle={bestMonth ? bestMonth.period : 'No data'}
        />
      </div>
    );
  }, [profitGrowthSummary]);

  // Alerts Modal Component
  const AlertsModal = useCallback(() => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-white rounded-2xl shadow-xl sm:shadow-2xl max-w-2xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-3 sm:p-4 border-b border-gray-200 bg-white sticky top-0">
          <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-3">
            <FontAwesomeIcon icon={faBell} className="text-yellow-500 text-sm sm:text-base lg:text-lg" />
            <h3 className="text-sm sm:text-base lg:text-lg font-semibold text-gray-900">Notifications</h3>
            <span className="bg-red-500 text-white text-[10px] sm:text-xs px-1 sm:px-1.5 lg:px-2 py-0.5 sm:py-1 rounded-full">
              {totalNotificationsCount} new
            </span>
          </div>
          <button onClick={() => setShowAlertsModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors p-1">
            <FontAwesomeIcon icon={faTimes} className="text-sm sm:text-base" />
          </button>
        </div>
        <div className="overflow-y-auto max-h-[calc(95vh-120px)] sm:max-h-[calc(90vh-120px)]">
          {/* Regular Alerts Section */}
          {dashboardData.alerts.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {dashboardData.alerts.map(alert => (
                <div key={alert.id} className={`p-2 sm:p-3 lg:p-4 transition-colors ${!alert.read ? 'bg-yellow-50' : 'hover:bg-gray-50'}`}>
                  <div className="flex items-start gap-1.5 sm:gap-2 lg:gap-3">
                    <div className={`w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                      alert.priority === 'high' ? 'bg-red-100' : 'bg-yellow-100'
                    }`}>
                      <FontAwesomeIcon 
                        icon={faExclamationTriangle} 
                        className={`text-[10px] sm:text-xs lg:text-sm ${alert.priority === 'high' ? 'text-red-600' : 'text-yellow-600'}`} 
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 sm:gap-2 mb-0.5">
                        <h4 className={`font-medium text-xs sm:text-sm truncate ${!alert.read ? 'text-yellow-900' : 'text-gray-900'}`}>
                          {alert.title}
                        </h4>
                        {!alert.read && <span className="bg-yellow-500 text-white text-[8px] sm:text-xs px-1 sm:px-1.5 py-0.5 rounded-full whitespace-nowrap">New</span>}
                      </div>
                      <p className={`text-[10px] sm:text-xs mb-0.5 truncate ${!alert.read ? 'text-yellow-800' : 'text-gray-600'}`}>
                        {alert.message}
                      </p>
                      <p className="text-[8px] sm:text-xs text-gray-500">
                        {new Date(alert.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 sm:py-10 lg:py-12">
              <FontAwesomeIcon icon={faBell} className="text-gray-300 text-2xl sm:text-3xl lg:text-4xl mb-2 sm:mb-3 lg:mb-4" />
              <p className="text-xs sm:text-sm text-gray-500">No new notifications</p>
            </div>
          )}
        </div>
        <div className="p-2 sm:p-3 lg:p-4 border-t border-gray-200 bg-gray-50">
          <button 
            onClick={() => setShowAlertsModal(false)} 
            className="w-full bg-black text-white py-1.5 sm:py-2 lg:py-3 rounded-lg hover:bg-gray-800 transition-colors text-xs sm:text-sm"
          >
            Close Notifications
          </button>
        </div>
      </div>
    </div>
  ), [dashboardData.alerts, totalNotificationsCount]);

  if (loading) {
    return <LoadingSpinner />;
  }

  const { stats, recentOrders, topProducts, lowStockProducts, dealData, customerInsights } = dashboardData;

  return (
    <div className="space-y-6">
      <div className="w-full">
        {/* Header */}
        <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h2 className="prata-regular text-2xl text-[#17220E]">Store Analytics</h2>
            <p className="text-gray-500 mt-0.5 text-xs sm:text-sm">Welcome back! Here&apos;s what&apos;s happening with your store today.</p>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
            <TimeRangeSelector 
              currentRange={timeRange} 
              onRangeChange={handleTimeRangeChange}
              options={TIME_RANGES}
            />
            <button 
              onClick={handleRefresh}
              disabled={refreshing}
              className="p-2.5 rounded-xl bg-white border border-[#E8EFE2] text-[#3b5327] hover:border-[#587a3b] transition-colors disabled:opacity-50 cursor-pointer"
              title="Refresh data"
            >
              <FontAwesomeIcon 
                icon={faSync} 
                className={`text-sm ${refreshing ? 'animate-spin' : ''}`} 
              />
            </button>
            <button 
              onClick={() => setShowAlertsModal(true)} 
              className="relative p-2.5 rounded-xl bg-white border border-[#E8EFE2] text-[#3b5327] hover:border-[#587a3b] transition-colors cursor-pointer"
              title="View notifications"
            >
              <FontAwesomeIcon icon={faBell} className="text-sm" />
              {totalNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full h-4 w-4 flex items-center justify-center font-bold">
                  {totalNotificationsCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Primary Financial & Order KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4">
          <StatCard 
            title="Product Revenue" 
            value={`Rs. ${combinedMetrics.productRevenue?.toLocaleString()}`} 
            subtitle={`${timeRange.charAt(0).toUpperCase() + timeRange.slice(1)} sales`}
            icon={faDollarSign} 
            color="bg-[#587a3b]" 
          />
          <StatCard 
            title="Product Cost" 
            value={`Rs. ${combinedMetrics.productCost?.toLocaleString()}`} 
            subtitle="Cost of goods sold"
            icon={faChartLine} 
            color="bg-[#D97757]" 
          />
          <StatCard 
            title="Net Profit" 
            value={`Rs. ${combinedMetrics.productProfit?.toLocaleString()}`} 
            subtitle={combinedMetrics.productRevenue > 0 ? `${((combinedMetrics.productProfit / combinedMetrics.productRevenue) * 100).toFixed(1)}% margin` : 'Margin'}
            icon={faChartPie} 
            color="bg-[#17220E]" 
          />
          <StatCard 
            title="Total Orders" 
            value={stats.totalOrders || 0} 
            subtitle={`Pending: ${stats.pendingOrders || 0}`}
            icon={faClipboardList} 
            color="bg-[#3b5327]" 
          />
        </div>

        {/* Operations & Inventory KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <StatCard 
            title="Total Products" 
            value={stats.totalProducts || 0} 
            icon={faBoxes} 
            color="bg-[#587a3b]" 
          />
          <StatCard 
            title="Products Sold" 
            value={Math.max(0, combinedMetrics.totalProductSold || 0)} 
            icon={faShoppingCart} 
            color="bg-[#3b5327]" 
          />
          <StatCard 
            title="Inventory Value" 
            value={`Rs. ${(stats.inventoryValue || 0).toLocaleString()}`} 
            icon={faWarehouse} 
            color="bg-[#17220E]" 
          />
          <StatCard 
            title="Pending Orders" 
            value={stats.pendingOrders || 0} 
            icon={faClock} 
            color="bg-amber-600" 
          />
        </div>

        {/* Profit Summary Cards (if available) */}
        {ProfitSummaryCards}

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6">
          {/* Profit Trend Chart */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-[#E8EFE2]">
            <div className="flex flex-wrap items-center justify-between mb-4 gap-2">
              <div>
                <h3 className="prata-regular text-base sm:text-lg text-[#17220E]">Profit Trend</h3>
                <p className="text-[11px] text-gray-500">Monthly net profit performance</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={profitTimeRange}
                  onChange={(e) => setProfitTimeRange(e.target.value)}
                  className="text-xs font-semibold bg-[#F5F8F2] border border-[#E8EFE2] text-[#3b5327] rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-[#587a3b] cursor-pointer"
                >
                  <option value="3months">3 Months</option>
                  <option value="6months">6 Months</option>
                  <option value="12months">12 Months</option>
                </select>
                <ChartToggle 
                  chartKey="profitTrend" 
                  currentView={chartViews.profitTrend} 
                  onToggle={(view) => handleChartToggle('profitTrend', view)}
                  options={['line', 'bar']}
                />
              </div>
            </div>
            <div className="h-60 sm:h-64">
              {profitTrend.length > 0 ? (
                chartViews.profitTrend === 'line' ? (
                  <Line {...chartConfigs.profitTrend.line} />
                ) : (
                  <Bar {...chartConfigs.profitTrend.bar} />
                )
              ) : (
                <EmptyState icon={faChartLine} message="No profit trend data available" />
              )}
            </div>
          </div>

          {/* Revenue & Profit Chart */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-[#E8EFE2]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
              <div>
                <h3 className="prata-regular text-base sm:text-lg text-[#17220E]">Revenue, Cost &amp; Profit</h3>
                <p className="text-[11px] text-gray-500">Financial breakdown</p>
              </div>
              <ChartToggle 
                chartKey="revenue" 
                currentView={chartViews.revenue} 
                onToggle={(view) => handleChartToggle('revenue', view)} 
              />
            </div>
            <div className="h-60 sm:h-64">
              {chartViews.revenue === 'pie' ? (
                <Doughnut {...chartConfigs.revenue.pie} />
              ) : (
                <Bar {...chartConfigs.revenue.bar} />
              )}
            </div>
          </div>

          {/* Product Sales Chart */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-[#E8EFE2]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
              <div>
                <h3 className="prata-regular text-base sm:text-lg text-[#17220E]">Top Selling Products</h3>
                <p className="text-[11px] text-gray-500">Best performers by units sold</p>
              </div>
              <ChartToggle 
                chartKey="products" 
                currentView={chartViews.products} 
                onToggle={(view) => handleChartToggle('products', view)} 
              />
            </div>
            <div className="h-60 sm:h-64">
              {topProducts.length > 0 ? (
                chartViews.products === 'pie' ? (
                  <Doughnut {...chartConfigs.products.pie} />
                ) : (
                  <Bar {...chartConfigs.products.bar} />
                )
              ) : (
                <EmptyState icon={faChartBar} message="No product sales data" />
              )}
            </div>
          </div>

          {/* Customer Distribution Chart */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-[#E8EFE2]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
              <div>
                <h3 className="prata-regular text-base sm:text-lg text-[#17220E]">Customer Analytics</h3>
                <p className="text-[11px] text-gray-500">New vs returning buyers</p>
              </div>
              <ChartToggle 
                chartKey="customers" 
                currentView={chartViews.customers} 
                onToggle={(view) => handleChartToggle('customers', view)} 
              />
            </div>
            <div className="h-60 sm:h-64">
              {customerInsights.newCustomers > 0 || customerInsights.repeatBuyers > 0 ? (
                chartViews.customers === 'pie' ? (
                  <Doughnut {...chartConfigs.customers.pie} />
                ) : (
                  <Bar {...chartConfigs.customers.bar} />
                )
              ) : (
                <EmptyState icon={faUsers} message="No customer data available" />
              )}
            </div>
          </div>
        </div>

        {/* Recent Orders & Low Stock */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6">
          {/* Recent Orders */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-[#E8EFE2]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="prata-regular text-base sm:text-lg text-[#17220E]">Recent Orders</h3>
              <NavLink to="/orders" className="text-[#587a3b] hover:text-[#3b5327] text-xs font-semibold">
                View all →
              </NavLink>
            </div>
            <div className="space-y-2">
              {recentOrders.length > 0 ? (
                recentOrders.map(order => (
                  <div key={order._id} className="flex items-center justify-between p-2.5 bg-[#F5F8F2]/60 border border-[#E8EFE2] rounded-xl hover:border-[#587a3b]/40 transition-colors">
                    <div className="flex items-center min-w-0 flex-1">
                      <div className="w-8 h-8 bg-[#E8EFE2] rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                        <FontAwesomeIcon icon={faUsers} className="text-[#3b5327] text-xs" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[#17220E] text-xs truncate">#{order._id?.toString().slice(-6).toUpperCase()}</p>
                        <div className="flex items-center text-[11px] text-gray-500">
                          <FontAwesomeIcon icon={faMapMarkerAlt} className="text-[10px] mr-1 flex-shrink-0 text-[#587a3b]" />
                          <span className="truncate">{order.user?.location || 'Unknown'}</span>
                        </div>
                        <p className="text-[11px] text-gray-500 truncate">
                          {order.items?.slice(0, 1).map(item => `${item.quantity}x ${item.name}`).join(', ')}
                          {order.items?.length > 1 && ` +${order.items.length - 1}`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right ml-2 flex-shrink-0">
                      <p className="font-bold text-[#17220E] text-xs mb-1">Rs. {order.amount}</p>
                      <StatusBadge status={order.status} />
                    </div>
                  </div>
                ))
              ) : (
                <EmptyState icon={faShoppingCart} message="No recent orders" />
              )}
            </div>
          </div>

          {/* Low Stock Section */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-[#E8EFE2]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="prata-regular text-base sm:text-lg text-[#17220E]">Low Stock Alert</h3>
              <NavLink to="/list" className="text-[#587a3b] hover:text-[#3b5327] text-xs font-semibold">
                Manage Inventory →
              </NavLink>
            </div>
            <div className="space-y-2">
              {lowStockProducts.length > 0 ? (
                lowStockProducts.map((product) => (
                  <div key={product._id} className="flex items-center justify-between p-2.5 bg-red-50/70 border border-red-100 rounded-xl hover:bg-red-50 transition-colors">
                    <div className="flex items-center min-w-0 flex-1">
                      <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                        <FontAwesomeIcon icon={faExclamationCircle} className="text-red-600 text-xs" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[#17220E] text-xs truncate">{product.name}</p>
                        <p className="text-[11px] text-gray-500 truncate">{product.category} • Ideal: {product.idealStock}</p>
                      </div>
                    </div>
                    <div className="text-right ml-2 flex-shrink-0">
                      <StockBadge stock={product.quantity} />
                      <p className="text-[11px] text-gray-600 mt-1">Rs. {(product.quantity * product.cost).toLocaleString()}</p>
                    </div>
                  </div>
                ))
              ) : (
                <EmptyState icon={faBoxes} message="All products are well stocked" />
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-[#E8EFE2]">
          <h2 className="prata-regular text-base sm:text-lg text-[#17220E] mb-3">Quick Actions</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {quickActions.map((action, i) => (
              <NavLink 
                key={i} 
                to={action.to} 
                className="flex items-center gap-3 p-3 rounded-xl bg-[#F5F8F2] border border-[#E8EFE2] transition-all hover:border-[#587a3b] hover:shadow-xs"
              >
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${action.color}`}>
                  <FontAwesomeIcon icon={action.icon} className="text-white text-xs" />
                </div>
                <span className="font-semibold text-[#17220E] text-xs truncate">{action.text}</span>
              </NavLink>
            ))}
          </div>
        </div>

        {/* Notifications Modal */}
        {showAlertsModal && <AlertsModal />}
      </div>
    </div>
  );
};

export default Dashboard;