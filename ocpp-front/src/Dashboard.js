import React, { useState, useEffect } from 'react';
import { 
  User, 
  Battery, 
  MessageSquare, 
  TrendingUp, 
  TrendingDown,
  Users,
  Zap,
  Star,
  AlertTriangle,
  Activity,
  Calendar,
  BarChart3,
  DollarSign,
  Target,
  Clock,
  Shield,
  RefreshCw,  // Add this import
  AlertCircle,
  BatteryCharging
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

// Simple auth helper
const getToken = () => {
  return localStorage?.getItem('token');
};

const Dashboard = () => {
  // Navigation helpers
  const goToUserManagement = () => {
    window.location.href = 'http://localhost:3000/users';
  };

  const goToChargerManagement = () => {
    window.location.href = 'http://localhost:3000/chargers';
  };

  const goToFeedbackManagement = () => {
    window.location.href = 'http://localhost:3000/feedback';
  };

  // State management
  const [users, setUsers] = useState([]);
  const [chargePoints, setChargePoints] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dashboardStats, setDashboardStats] = useState({
  totalUsers: 0,
  activeUsers: 0,
  adminUsers: 0,
  inactiveUsers: 0,
  newUsersThisMonth: 0,
  userGrowthRate: 0
  });
  const [chargerStats, setChargerStats] = useState({
    totalChargers: 0,
    availableChargers: 0,
    chargingChargers: 0,
    finishingChargers: 0,
    utilizationRate: 0,
    averageSessionTime: 0,
    totalSessions: 0,
    totalEnergy: 0
  });


  // API endpoints - assuming both services run on different ports
  const USERS_API_URL = 'http://localhost:8080/api/users';
  const CPS_API_URL = 'http://localhost:8081/api/cps';
  const TRANSACTIONS_API_URL = 'http://localhost:8082/api/transactions'; // Transaction service port
  const FEEDBACK_API_URL = 'http://localhost:8082/api/feedbacks'; // Feedback service port (may be same as transactions)


  // Feedback stats from API
  const [feedbackStats, setFeedbackStats] = useState({
    totalFeedback: 0,
    averageRating: 0,
    newFeedback: 0,
    resolved: 0,
    pendingReviews: 0,
    satisfactionRate: 0
  });

  // Colors for charts
  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];


  // Fetch real data from microservices (users, chargers, feedback)
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const token = getToken();
        if (!token) throw new Error('No authentication token found');
        const headers = {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        };
        // Fetch users, chargers, transactions, feedbacks in parallel
        const [usersResponse, cpsResponse, transactionsResponse, feedbackResponse] = await Promise.all([
          fetch(USERS_API_URL, { headers }),
          fetch(CPS_API_URL, { headers }).catch(err => {
            console.warn('CPS service unavailable:', err);
            return { ok: false, json: () => Promise.resolve([]) };
          }),
          fetch(TRANSACTIONS_API_URL, { headers }).catch(err => {
            console.warn('Transactions service unavailable:', err);
            return { ok: false, json: () => Promise.resolve([]) };
          }),
          fetch(FEEDBACK_API_URL, { headers }).catch(err => {
            console.warn('Feedback service unavailable:', err);
            return { ok: false, json: () => Promise.resolve([]) };
          })
        ]);
        if (!usersResponse.ok) throw new Error('Failed to fetch users');
        const usersData = await usersResponse.json();
        const userList = Array.isArray(usersData) ? usersData : Array.isArray(usersData.users) ? usersData.users : [];
        setUsers(userList);

        let cpsList = [];
        if (cpsResponse.ok) {
          const cpsData = await cpsResponse.json();
          cpsList = Array.isArray(cpsData) ? cpsData : Array.isArray(cpsData.cps) ? cpsData.cps : [];
          setChargePoints(cpsList);
        }

        let transactionsList = [];
        if (transactionsResponse.ok) {
          const transactionsData = await transactionsResponse.json();
          transactionsList = Array.isArray(transactionsData) ? transactionsData : Array.isArray(transactionsData.transactions) ? transactionsData.transactions : [];
          setTransactions(transactionsList);
        }

        let feedbackList = [];
        if (feedbackResponse.ok) {
          const feedbackData = await feedbackResponse.json();
          feedbackList = Array.isArray(feedbackData) ? feedbackData : Array.isArray(feedbackData.feedbacks) ? feedbackData.feedbacks : [];
        }

        calculateDashboardStats(userList);
        calculateChargerStats(cpsList, transactionsList);
        calculateFeedbackStats(feedbackList);
      } catch (err) {
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Add real-time updates
  useEffect(() => {
    const updateInterval = setInterval(() => {
      fetchDashboardData();
    }, 30000); // Update every 30 seconds

    return () => clearInterval(updateInterval);
  }, []);

  // Fetch dashboard data function
  const fetchDashboardData = async () => {
    try {
      const token = getToken();
      if (!token) throw new Error('No authentication token found');
      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };
      
      const [usersResponse, cpsResponse, transactionsResponse, feedbackResponse] = await Promise.all([
        fetch(USERS_API_URL, { headers }),
        fetch(CPS_API_URL, { headers }).catch(err => {
          console.warn('CPS service unavailable:', err);
          return { ok: false, json: () => Promise.resolve([]) };
        }),
        fetch(TRANSACTIONS_API_URL, { headers }).catch(err => {
          console.warn('Transactions service unavailable:', err);
          return { ok: false, json: () => Promise.resolve([]) };
        }),
        fetch(FEEDBACK_API_URL, { headers }).catch(err => {
          console.warn('Feedback service unavailable:', err);
          return { ok: false, json: () => Promise.resolve([]) };
        })
      ]);

      // Process responses and update states
      if (!usersResponse.ok) throw new Error('Failed to fetch users');
      const usersData = await usersResponse.json();
      const userList = Array.isArray(usersData) ? usersData : Array.isArray(usersData.users) ? usersData.users : [];
      setUsers(userList);

      // Handle CPS data
      let cpsList = [];
      if (cpsResponse.ok) {
        const cpsData = await cpsResponse.json();
        cpsList = Array.isArray(cpsData) ? cpsData : Array.isArray(cpsData.cps) ? cpsData.cps : [];
        setChargePoints(cpsList);
      }

      // Handle transactions data
      let transactionsList = [];
      if (transactionsResponse.ok) {
        const transactionsData = await transactionsResponse.json();
        transactionsList = Array.isArray(transactionsData) ? transactionsData : Array.isArray(transactionsData.transactions) ? transactionsData.transactions : [];
        setTransactions(transactionsList);
      }

      // Handle feedback data
      let feedbackList = [];
      if (feedbackResponse.ok) {
        const feedbackData = await feedbackResponse.json();
        feedbackList = Array.isArray(feedbackData) ? feedbackData : Array.isArray(feedbackData.feedbacks) ? feedbackData.feedbacks : [];
      }

      // Calculate statistics
      calculateDashboardStats(userList);
      calculateChargerStats(cpsList, transactionsList);
      calculateFeedbackStats(feedbackList);
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } 
  };

  // Calculate feedback statistics
  const calculateFeedbackStats = (feedbackList) => {
    const totalFeedback = feedbackList.length;
    const averageRating = totalFeedback > 0 ? (feedbackList.reduce((sum, f) => sum + (f.rating || 0), 0) / totalFeedback).toFixed(1) : 0;
    const newFeedback = feedbackList.filter(f => f.status === 'New').length;
    const resolved = feedbackList.filter(f => f.status === 'Resolved').length;
    const pendingReviews = feedbackList.filter(f => f.status === 'In Progress' || f.status === 'New').length;
    const satisfactionRate = totalFeedback > 0 ? Math.round((feedbackList.filter(f => f.rating >= 4).length / totalFeedback) * 100) : 0;
    setFeedbackStats({ totalFeedback, averageRating, newFeedback, resolved, pendingReviews, satisfactionRate });
  };

  // Calculate real dashboard statistics
  const calculateDashboardStats = (userList) => {
    const totalUsers = userList.length;
    const activeUsers = userList.filter(u => 
      u.status === 'active' || u.is_active === true || (!u.status && !u.hasOwnProperty('is_active'))
    ).length;
    const adminUsers = userList.filter(u => 
      u.role === 'admin' || u.user_type === 'admin' || u.is_admin === true
    ).length;
    const inactiveUsers = totalUsers - activeUsers;
    
    // Estimate new users this month (assuming created_at or similar field exists)
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const newUsersThisMonth = userList.filter(u => {
      if (u.created_at) {
        const createdDate = new Date(u.created_at);
        return createdDate.getMonth() === currentMonth && createdDate.getFullYear() === currentYear;
      }
      return false;
    }).length || Math.floor(totalUsers * 0.15); // Fallback to 15% estimate

    const userGrowthRate = totalUsers > 0 ? ((newUsersThisMonth / totalUsers) * 100).toFixed(1) : 0;

    setDashboardStats({
      totalUsers,
      activeUsers,
      adminUsers,
      inactiveUsers,
      newUsersThisMonth,
      userGrowthRate: parseFloat(userGrowthRate)
    });
  };

  // Calculate real charger statistics with transactions data
  const calculateChargerStats = (cpsList, transactionsList = []) => {
    // Map backend status values to frontend categories
    const statusMap = {
      'Available': 'Available',
      'Charging': 'Charging',
      'Finishing': 'Finishing',
      'Reserved': 'Reserved',
      'Maintenance': 'Maintenance',
      'active': 'Available',
      'charging': 'Charging',
      'finishing': 'Finishing',
    };

    const getStatus = cp => statusMap[cp.status] || cp.status;
    if (cpsList.length === 0) {
      setChargerStats({
        totalChargers: 0,
        availableChargers: 0,
        chargingChargers: 0,
        finishingChargers: 0,
        utilizationRate: 0,
        averageSessionTime: 0,
        totalSessions: 0,
        totalEnergy: 0
      });
      return;
    }

    const totalChargers = cpsList.length;
    const availableChargers = cpsList.filter(cp => getStatus(cp) === 'Available' && cp.enabled !== false).length;
    const chargingChargers = cpsList.filter(cp => getStatus(cp) === 'Charging').length;
    const finishingChargers = cpsList.filter(cp => getStatus(cp) === 'Finishing').length;

    // Calculate utilization rate based on charging chargers
    const utilizationRate = totalChargers > 0 ? Math.round((chargingChargers / totalChargers) * 100) : 0;

    // Calculate real statistics from transactions
    const completedTransactions = transactionsList.filter(t => t.status === 'completed' || t.status === 'COMPLETED' || (t.endTime && t.startTime));
    const activeTransactions = transactionsList.filter(t => t.status === 'active' || t.status === 'ACTIVE' || t.status === 'STARTED' || (!t.endTime && t.startTime));
    
    // Calculate total sessions from transactions or charger data
    const totalSessions = completedTransactions.length || cpsList.reduce((sum, cp) => 
      sum + (cp.sessions || cp.total_sessions || cp.session_count || 0), 0
    );

    // Calculate total energy from transactions (meter value difference)
    const totalEnergy = completedTransactions.reduce((sum, t) => {
      const energy = (t.lastMeterValue || 0) - (t.startMeterValue || 0);
      return sum + (energy > 0 ? energy : 0);
    }, 0) || cpsList.reduce((sum, cp) => 
      sum + (cp.total_energy || cp.energy_delivered || 0), 0
    );

    // Calculate average session time from transactions
    let averageSessionTime = 0;
    if (completedTransactions.length > 0) {
      const totalMinutes = completedTransactions.reduce((sum, t) => {
        if (t.startTime && t.endTime) {
          const start = new Date(t.startTime);
          const end = new Date(t.endTime);
          return sum + ((end - start) / (1000 * 60)); // Convert to minutes
        }
        return sum;
      }, 0);
      averageSessionTime = Math.round(totalMinutes / completedTransactions.length);
    } else if (totalSessions > 0 && totalEnergy > 0) {
      // Fallback calculation
      averageSessionTime = Math.round((totalEnergy / totalSessions) * 2.5);
    }

    setChargerStats({
      totalChargers,
      availableChargers,
      chargingChargers,
      finishingChargers,
      utilizationRate,
      averageSessionTime,
      totalSessions,
      totalEnergy: Math.round(totalEnergy * 100) / 100 // Round to 2 decimal places
    });
  };

  // Generate chart data based on real user data
  const generateUserGrowthData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonth = new Date().getMonth();
    
    // Group users by creation month
    const usersByMonth = users.reduce((acc, user) => {
      if (user.created_at) {
        const createdDate = new Date(user.created_at);
        const monthIndex = createdDate.getMonth();
        const monthName = months[monthIndex];
        if (!acc[monthName]) {
          acc[monthName] = 0;
        }
        acc[monthName]++;
      }
      return acc;
    }, {});

    // Generate data for last 8 months
    const last8Months = [];
    let cumulativeUsers = 0;
    for (let i = 7; i >= 0; i--) {
      const monthIndex = (currentMonth - i + 12) % 12;
      const monthName = months[monthIndex];
      const newUsersThisMonth = usersByMonth[monthName] || 0;
      cumulativeUsers += newUsersThisMonth;
      last8Months.push({
        month: monthName,
        users: cumulativeUsers,
        newUsers: newUsersThisMonth
      });
    }

    return last8Months;
  };

  const generateChargerUtilizationData = () => {
    if (chargePoints.length === 0) {
      return [];
    }

    // Calculate real utilization and sessions from transactions
    return chargePoints.slice(0, 6).map((cp) => {
      // Get transactions for this charger
      const chargerTransactions = transactions.filter(t => t.chargerId === cp.id);
      const completedTransactions = chargerTransactions.filter(t => 
        t.status === 'completed' || t.status === 'COMPLETED' || (t.endTime && t.startTime)
      );
      
      // Calculate sessions from transactions or charger data
      const sessions = completedTransactions.length || cp.sessions || cp.total_sessions || cp.session_count || 0;
      
      // Calculate utilization based on status
      let utilization = 0;
      if (cp.status === 'Charging') {
        utilization = 100;
      } else if (cp.status === 'Finishing') {
        utilization = 75;
      } else if (cp.status === 'Reserved') {
        utilization = 50;
      } else if (cp.status === 'Available') {
        utilization = 0;
      } else {
        utilization = 0;
      }

      return {
        station: cp.name || cp.identifier || `Charger ${cp.id}`,
        utilization,
        sessions
      };
    });
  };

  // User distribution data for pie chart based on real data
  const userDistributionData = users.reduce((acc, user) => {
    const role = user.role || user.user_type || 'user';
    const existing = acc.find(item => item.name === role);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({ name: role, value: 1 });
    }
    return acc;
  }, []);

  // Generate transaction time data for chart
  const generateTransactionTimeData = () => {
    if (transactions.length === 0) return [];

    // Group transactions by date
    const transactionsByDate = transactions.reduce((acc, t) => {
      if (t.startTime || t.createdAt) {
        const date = new Date(t.startTime || t.createdAt);
        const dateKey = date.toISOString().split('T')[0];
        if (!acc[dateKey]) {
          acc[dateKey] = { completed: 0, active: 0 };
        }
        if (t.status === 'completed' || t.status === 'COMPLETED' || (t.endTime && t.startTime)) {
          acc[dateKey].completed++;
        } else if (t.status === 'active' || t.status === 'ACTIVE' || t.status === 'STARTED' || (!t.endTime && t.startTime)) {
          acc[dateKey].active++;
        }
      }
      return acc;
    }, {});

    // Get last 7 days
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateKey = date.toISOString().split('T')[0];
      const dayData = transactionsByDate[dateKey] || { completed: 0, active: 0 };
      last7Days.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        ...dayData
      });
    }

    return last7Days;
  };

  const formatPercentage = (value, total) => {
    return total > 0 ? ((value / total) * 100).toFixed(1) : 0;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  const userGrowthData = generateUserGrowthData();
  const chargerUtilizationData = generateChargerUtilizationData();


  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Enhanced Header */}
        <div className="mb-8 bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
              <BarChart3 className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-800 bg-clip-text text-transparent mb-2">
                Dashboard Overview
              </h1>
              <p className="text-gray-600 text-lg">Real-time insights into your EV charging network</p>
            </div>
          </div>
        </div>

        {/* Enhanced live status indicator */}
        <div className="mb-6 flex items-center justify-between bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl border border-green-200 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute top-0 left-0 w-3 h-3">
                <span className="absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75 animate-ping"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </div>
            </div>
            <span className="text-green-700 font-semibold">System Status: Operational</span>
          </div>
          <div className="flex items-center space-x-4 text-sm text-green-700 font-medium">
            <span className="flex items-center gap-1">
              <Zap className="w-4 h-4" />
              {chargerStats.availableChargers} Available Chargers
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              {dashboardStats.activeUsers} Active Users
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <BatteryCharging className="w-4 h-4" />
              {chargerStats.chargingChargers} Charging Now
            </span>
          </div>
        </div>

        {/* Main KPI Cards with enhanced colors */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* User Statistics Card - Blue Theme */}
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-white/20 backdrop-blur-sm rounded-lg">
                <Users className="w-6 h-6 text-white" />
              </div>
              <span className="px-2 py-1 text-xs font-semibold bg-white/25 text-white rounded-full backdrop-blur-sm">
                +{dashboardStats.userGrowthRate}%
              </span>
            </div>
            <h3 className="text-2xl font-bold text-white">{dashboardStats.totalUsers}</h3>
            <p className="text-sm text-blue-100 mt-1">Total Users</p>
            <div className="mt-4 flex items-center text-xs text-blue-100">
              <Activity className="w-4 h-4 mr-1" />
              {dashboardStats.activeUsers} active now
            </div>
          </div>

          {/* Network Utilization Card - Purple Theme */}
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-white/20 backdrop-blur-sm rounded-lg">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <span className="px-2 py-1 text-xs font-semibold bg-white/25 text-white rounded-full backdrop-blur-sm">
                {chargerStats.totalSessions} sessions
              </span>
            </div>
            <h3 className="text-2xl font-bold text-white">{chargerStats.utilizationRate}%</h3>
            <p className="text-sm text-purple-100 mt-1">Network Utilization</p>
            <div className="mt-4 flex items-center text-xs text-purple-100">
              <Battery className="w-4 h-4 mr-1" />
              {chargerStats.chargingChargers} charging now
            </div>
          </div>

          {/* Satisfaction Rate Card - Green Theme */}
          <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-white/20 backdrop-blur-sm rounded-lg">
                <Star className="w-6 h-6 text-white" />
              </div>
              <span className="px-2 py-1 text-xs font-semibold bg-white/25 text-white rounded-full backdrop-blur-sm">
                {feedbackStats.averageRating}/5.0
              </span>
            </div>
            <h3 className="text-2xl font-bold text-white">{feedbackStats.satisfactionRate}%</h3>
            <p className="text-sm text-emerald-100 mt-1">Satisfaction Rate</p>
            <div className="mt-4 flex items-center text-xs text-emerald-100">
              <MessageSquare className="w-4 h-4 mr-1" />
              {feedbackStats.totalFeedback} total reviews
            </div>
          </div>

          {/* Energy Delivered Card - Orange Theme */}
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-white/20 backdrop-blur-sm rounded-lg">
                <Battery className="w-6 h-6 text-white" />
              </div>
              <span className="px-2 py-1 text-xs font-semibold bg-white/25 text-white rounded-full backdrop-blur-sm">
                Today
              </span>
            </div>
            <h3 className="text-2xl font-bold text-white">{chargerStats.totalEnergy.toLocaleString()} kWh</h3>
            <p className="text-sm text-orange-100 mt-1">Energy Delivered</p>
            <div className="mt-4 flex items-center text-xs text-orange-100">
              <Clock className="w-4 h-4 mr-1" />
              {chargerStats.averageSessionTime} min avg. session
            </div>
          </div>
        </div>

        {/* Secondary Stats Grid - Uniform sizing and spacing */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          {[
            {
              title: "Available Chargers",
              value: `${chargerStats.availableChargers}/${chargerStats.totalChargers}`,
              icon: <Zap className="w-5 h-5 text-green-500" />,
              color: "green"
            },
            {
              title: "Charging Chargers",
              value: `${chargerStats.chargingChargers}/${chargerStats.totalChargers}`,
              icon: <BatteryCharging className="w-5 h-5 text-blue-500" />,
              color: "blue"
            },
            {
              title: "Active Users",
              value: `${dashboardStats.activeUsers}/${dashboardStats.totalUsers}`,
              icon: <Users className="w-5 h-5 text-yellow-500" />,
              color: "yellow"
            },
            {
              title: "New Users",
              value: dashboardStats.newUsersThisMonth,
              icon: <TrendingUp className="w-5 h-5 text-purple-500" />,
              color: "purple"
            }
          ].map((stat, index) => (
            <div key={index} className="bg-white p-4 rounded-lg shadow-md border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <div className={`p-2 bg-${stat.color}-50 rounded-lg`}>
                  {stat.icon}
                </div>
              </div>
              <h4 className="text-xl font-bold text-gray-900">{stat.value}</h4>
              <p className="text-xs text-gray-600">{stat.title}</p>
            </div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* User Growth Chart */}
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  User Growth Trend
                </h3>
              </div>
              <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={userGrowthData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                    <Area 
                      type="monotone" 
                      dataKey="users" 
                      stackId="1" 
                      stroke="#3B82F6" 
                      fill="#3B82F6" 
                      fillOpacity={0.6} 
                      name="Total Users"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="newUsers" 
                      stackId="2" 
                      stroke="#10B981" 
                      fill="#10B981" 
                      fillOpacity={0.8} 
                      name="New Users"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* User Distribution Pie Chart */}
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                <Users className="w-5 h-5 mr-2" />
                User Distribution
              </h3>
              <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={userDistributionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={120}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {userDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Charger Utilization Bar Chart - Full Width */}
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              Station Performance Overview
            </h3>
            {chargerUtilizationData.length === 0 ? (
              <div className="h-[400px] flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <BarChart3 className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p>No charger data available</p>
                </div>
              </div>
            ) : (
              <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart 
                    data={chargerUtilizationData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="station" />
                    <YAxis />
                    <Tooltip />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                    <Bar 
                      dataKey="utilization" 
                      fill="#F59E0B" 
                      name="Utilization %" 
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar 
                      dataKey="sessions" 
                      fill="#3B82F6" 
                      name="Total Sessions"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Transactions Over Time Chart */}
          {transactions.length > 0 && (
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                <Activity className="w-5 h-5 mr-2" />
                Transactions Over Time
              </h3>
              <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={generateTransactionTimeData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="completed" 
                      stroke="#10B981" 
                      strokeWidth={2}
                      name="Completed"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="active" 
                      stroke="#3B82F6" 
                      strokeWidth={2}
                      name="Active"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow cursor-pointer" onClick={goToUserManagement}>
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-lg font-semibold text-gray-900">Manage Users</h4>
                <p className="text-gray-600">Add, edit, or remove users</p>
                <p className="text-sm text-blue-600 mt-1">{dashboardStats.activeUsers} active users</p>
              </div>
              <User className="w-8 h-8 text-blue-600" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow cursor-pointer" onClick={goToChargerManagement}>
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-lg font-semibold text-gray-900">Charger Network</h4>
                <p className="text-gray-600">Monitor and manage chargers</p>
                <p className="text-sm text-green-600 mt-1">{chargerStats.availableChargers}/{chargerStats.totalChargers} available</p>
              </div>
              <Battery className="w-8 h-8 text-green-600" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow cursor-pointer" onClick={goToFeedbackManagement}>
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-lg font-semibold text-gray-900">Customer Feedback</h4>
                <p className="text-gray-600">Review and respond to feedback</p>
                <p className="text-sm text-purple-600 mt-1">{feedbackStats.pendingReviews} pending reviews</p>
              </div>
              <MessageSquare className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;