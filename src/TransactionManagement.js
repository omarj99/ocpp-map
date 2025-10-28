import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, Edit, Trash2, Plus, Calendar, Zap, User, DollarSign, Clock, ChevronRight, MapPin, Battery } from 'lucide-react';

const TransactionManagement = () => {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [users, setUsers] = useState([]);
  const [chargers, setChargers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('all'); // 'all', 'user', 'charger'
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('view');

  // Sample users data
  const sampleUsers = [
    { id: 201, name: 'John Doe', email: 'john@example.com', totalSessions: 15, totalEnergy: 245.5 },
    { id: 202, name: 'Jane Smith', email: 'jane@example.com', totalSessions: 8, totalEnergy: 156.2 },
    { id: 203, name: 'Mike Johnson', email: 'mike@example.com', totalSessions: 3, totalEnergy: 45.8 },
    { id: 204, name: 'Sarah Wilson', email: 'sarah@example.com', totalSessions: 22, totalEnergy: 387.3 }
  ];

  // Sample chargers data
  const sampleChargers = [
    { id: 101, name: 'Mall Parking - Station A', location: 'Downtown Mall', connectors: 2, status: 'online', totalSessions: 145 },
    { id: 102, name: 'Office Complex - Fast Charger', location: 'Business District', connectors: 1, status: 'online', totalSessions: 98 },
    { id: 103, name: 'Highway Rest Stop - Station 1', location: 'Highway 101', connectors: 4, status: 'maintenance', totalSessions: 234 },
    { id: 104, name: 'Residential Area - Public Station', location: 'Green Valley', connectors: 2, status: 'online', totalSessions: 67 }
  ];

  // Enhanced sample transactions with more realistic data
  const sampleTransactions = [
    {
      id: 1, chargerId: 101, connectorId: 1, userId: 201, startedById: 201, endedById: 201,
      startMeterValue: 1000.5, lastMeterValue: 1045.8, transactionBillId: 301, status: 'completed',
      startTime: '2024-01-15T08:30:00Z', endTime: '2024-01-15T10:15:00Z',
      createdAt: '2024-01-15T08:30:00Z', updatedAt: '2024-01-15T10:15:00Z'
    },
    {
      id: 2, chargerId: 102, connectorId: 1, userId: 202, startedById: 202, endedById: null,
      startMeterValue: 2500.2, lastMeterValue: 2535.7, transactionBillId: null, status: 'active',
      startTime: '2024-01-15T14:20:00Z', endTime: null,
      createdAt: '2024-01-15T14:20:00Z', updatedAt: '2024-01-15T15:45:00Z'
    },
    {
      id: 3, chargerId: 103, connectorId: 2, userId: 203, startedById: 203, endedById: null,
      startMeterValue: 750.0, lastMeterValue: 750.0, transactionBillId: null, status: 'failed',
      startTime: '2024-01-15T12:00:00Z', endTime: null,
      createdAt: '2024-01-15T12:00:00Z', updatedAt: '2024-01-15T12:05:00Z'
    },
    {
      id: 4, chargerId: 101, connectorId: 2, userId: 201, startedById: 201, endedById: 201,
      startMeterValue: 1200.0, lastMeterValue: 1278.4, transactionBillId: 302, status: 'completed',
      startTime: '2024-01-14T16:45:00Z', endTime: '2024-01-14T19:30:00Z',
      createdAt: '2024-01-14T16:45:00Z', updatedAt: '2024-01-14T19:30:00Z'
    },
    {
      id: 5, chargerId: 104, connectorId: 1, userId: 204, startedById: 204, endedById: 204,
      startMeterValue: 500.0, lastMeterValue: 542.3, transactionBillId: 303, status: 'completed',
      startTime: '2024-01-14T09:15:00Z', endTime: '2024-01-14T11:00:00Z',
      createdAt: '2024-01-14T09:15:00Z', updatedAt: '2024-01-14T11:00:00Z'
    },
    {
      id: 6, chargerId: 102, connectorId: 1, userId: 203, startedById: 203, endedById: 203,
      startMeterValue: 800.0, lastMeterValue: 825.5, transactionBillId: 304, status: 'completed',
      startTime: '2024-01-13T14:30:00Z', endTime: '2024-01-13T15:45:00Z',
      createdAt: '2024-01-13T14:30:00Z', updatedAt: '2024-01-13T15:45:00Z'
    },
    {
      id: 7, chargerId: 103, connectorId: 1, userId: 202, startedById: 202, endedById: null,
      startMeterValue: 1500.0, lastMeterValue: 1500.0, transactionBillId: null, status: 'pending',
      startTime: '2024-01-15T18:00:00Z', endTime: null,
      createdAt: '2024-01-15T18:00:00Z', updatedAt: '2024-01-15T18:00:00Z'
    },
    {
      id: 8, chargerId: 104, connectorId: 2, userId: 201, startedById: 201, endedById: 201,
      startMeterValue: 300.0, lastMeterValue: 356.7, transactionBillId: 305, status: 'completed',
      startTime: '2024-01-12T07:30:00Z', endTime: '2024-01-12T09:45:00Z',
      createdAt: '2024-01-12T07:30:00Z', updatedAt: '2024-01-12T09:45:00Z'
    },
    {
      id: 9, chargerId: 101, connectorId: 1, userId: 204, startedById: 204, endedById: 204,
      startMeterValue: 950.0, lastMeterValue: 1012.8, transactionBillId: 306, status: 'completed',
      startTime: '2024-01-11T13:20:00Z', endTime: '2024-01-11T15:30:00Z',
      createdAt: '2024-01-11T13:20:00Z', updatedAt: '2024-01-11T15:30:00Z'
    },
    {
      id: 10, chargerId: 102, connectorId: 1, userId: 202, startedById: 202, endedById: 202,
      startMeterValue: 1800.0, lastMeterValue: 1865.4, transactionBillId: 307, status: 'completed',
      startTime: '2024-01-10T11:00:00Z', endTime: '2024-01-10T14:15:00Z',
      createdAt: '2024-01-10T11:00:00Z', updatedAt: '2024-01-10T14:15:00Z'
    }
  ];

  useEffect(() => {
    setTransactions(sampleTransactions);
    setUsers(sampleUsers);
    setChargers(sampleChargers);
    setFilteredTransactions(sampleTransactions);
  }, []);

  useEffect(() => {
    let filtered = transactions;

    // Filter by view mode
    if (viewMode === 'user' && selectedEntity) {
      filtered = filtered.filter(t => t.userId === selectedEntity.id);
    } else if (viewMode === 'charger' && selectedEntity) {
      filtered = filtered.filter(t => t.chargerId === selectedEntity.id);
    }

    // Apply search and status filters
    filtered = filtered.filter(transaction => {
      const matchesSearch = 
        transaction.id.toString().includes(searchTerm) ||
        transaction.chargerId.toString().includes(searchTerm) ||
        transaction.userId.toString().includes(searchTerm) ||
        transaction.status.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || transaction.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });

    // Sort by creation date (newest first) and limit to 10 for user/charger view
    filtered = filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (viewMode !== 'all') {
      filtered = filtered.slice(0, 10);
    }

    setFilteredTransactions(filtered);
  }, [searchTerm, statusFilter, transactions, viewMode, selectedEntity]);

  const getUserName = (userId) => {
    const user = users.find(u => u.id === userId);
    return user ? user.name : `User ${userId}`;
  };

  const getChargerName = (chargerId) => {
    const charger = chargers.find(c => c.id === chargerId);
    return charger ? charger.name : `Charger ${chargerId}`;
  };

  const getChargerLocation = (chargerId) => {
    const charger = chargers.find(c => c.id === chargerId);
    return charger ? charger.location : 'Unknown Location';
  };

  const getStatusBadge = (status) => {
    const statusColors = {
      active: 'bg-blue-100 text-blue-800 border border-blue-200',
      completed: 'bg-green-100 text-green-800 border border-green-200',
      failed: 'bg-red-100 text-red-800 border border-red-200',
      pending: 'bg-yellow-100 text-yellow-800 border border-yellow-200'
    };
    return `px-3 py-1 rounded-full text-xs font-medium ${statusColors[status] || 'bg-gray-100 text-gray-800 border border-gray-200'}`;
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (startTime, endTime) => {
    if (!endTime) return 'Ongoing';
    const start = new Date(startTime);
    const end = new Date(endTime);
    const diff = end - start;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const calculateEnergyUsed = (start, last) => {
    return (last - start).toFixed(2);
  };

  const calculateCost = (energyUsed) => {
    return (energyUsed * 0.25).toFixed(2); // $0.25 per kWh
  };

  const switchView = (mode, entity = null) => {
    setViewMode(mode);
    setSelectedEntity(entity);
    setSearchTerm('');
    setStatusFilter('all');
  };

  const openModal = (type, transaction = null) => {
    setModalType(type);
    setSelectedTransaction(transaction);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedTransaction(null);
  };

  const TransactionModal = () => {
    if (!showModal || !selectedTransaction) return null;

    const energyUsed = calculateEnergyUsed(selectedTransaction.startMeterValue, selectedTransaction.lastMeterValue);
    const estimatedCost = calculateCost(energyUsed);

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Transaction Details</h2>
            <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
          </div>
          
          {/* Transaction Status Header */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Transaction #{selectedTransaction.id}</h3>
                <p className="text-gray-600">{formatDateTime(selectedTransaction.startTime)}</p>
              </div>
              <span className={getStatusBadge(selectedTransaction.status)}>
                {selectedTransaction.status.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Main Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* User Information */}
            <div className="bg-blue-50 rounded-lg p-4">
              <h4 className="font-semibold text-blue-900 mb-3 flex items-center">
                <User className="h-5 w-5 mr-2" />
                User Information
              </h4>
              <div className="space-y-2">
                <div>
                  <span className="text-sm text-blue-600">Name:</span>
                  <p className="font-medium text-blue-900">{getUserName(selectedTransaction.userId)}</p>
                </div>
                <div>
                  <span className="text-sm text-blue-600">User ID:</span>
                  <p className="font-medium text-blue-900">{selectedTransaction.userId}</p>
                </div>
              </div>
            </div>

            {/* Charger Information */}
            <div className="bg-green-50 rounded-lg p-4">
              <h4 className="font-semibold text-green-900 mb-3 flex items-center">
                <Zap className="h-5 w-5 mr-2" />
                Charger Information
              </h4>
              <div className="space-y-2">
                <div>
                  <span className="text-sm text-green-600">Station:</span>
                  <p className="font-medium text-green-900">{getChargerName(selectedTransaction.chargerId)}</p>
                </div>
                <div>
                  <span className="text-sm text-green-600">Location:</span>
                  <p className="font-medium text-green-900">{getChargerLocation(selectedTransaction.chargerId)}</p>
                </div>
                <div>
                  <span className="text-sm text-green-600">Connector:</span>
                  <p className="font-medium text-green-900">#{selectedTransaction.connectorId}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Energy & Time Information */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-purple-50 rounded-lg p-4 text-center">
              <Battery className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-purple-900">{energyUsed}</div>
              <div className="text-sm text-purple-600">kWh Used</div>
            </div>
            <div className="bg-orange-50 rounded-lg p-4 text-center">
              <Clock className="h-8 w-8 text-orange-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-orange-900">
                {formatDuration(selectedTransaction.startTime, selectedTransaction.endTime)}
              </div>
              <div className="text-sm text-orange-600">Duration</div>
            </div>
            <div className="bg-indigo-50 rounded-lg p-4 text-center">
              <DollarSign className="h-8 w-8 text-indigo-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-indigo-900">${estimatedCost}</div>
              <div className="text-sm text-indigo-600">Estimated Cost</div>
            </div>
          </div>

          {/* Detailed Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 mb-4">Technical Details</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Start Meter:</span>
                <p className="font-medium">{selectedTransaction.startMeterValue} kWh</p>
              </div>
              <div>
                <span className="text-gray-600">Current/End Meter:</span>
                <p className="font-medium">{selectedTransaction.lastMeterValue} kWh</p>
              </div>
              <div>
                <span className="text-gray-600">Started By:</span>
                <p className="font-medium">User {selectedTransaction.startedById}</p>
              </div>
              <div>
                <span className="text-gray-600">Ended By:</span>
                <p className="font-medium">{selectedTransaction.endedById ? `User ${selectedTransaction.endedById}` : 'N/A'}</p>
              </div>
              <div>
                <span className="text-gray-600">Start Time:</span>
                <p className="font-medium">{formatDateTime(selectedTransaction.startTime)}</p>
              </div>
              <div>
                <span className="text-gray-600">End Time:</span>
                <p className="font-medium">{formatDateTime(selectedTransaction.endTime)}</p>
              </div>
              <div>
                <span className="text-gray-600">Bill ID:</span>
                <p className="font-medium">{selectedTransaction.transactionBillId || 'N/A'}</p>
              </div>
              <div>
                <span className="text-gray-600">Updated:</span>
                <p className="font-medium">{formatDateTime(selectedTransaction.updatedAt)}</p>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3 mt-6">
            <button
              onClick={closeModal}
              className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Close
            </button>
            <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Edit Transaction
            </button>
          </div>
        </div>
      </div>
    );
  };

  const ViewSelector = () => (
    <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
      <div className="flex flex-wrap items-center gap-4">
        <h3 className="font-semibold text-gray-900">View Mode:</h3>
        <div className="flex space-x-2">
          <button
            onClick={() => switchView('all')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              viewMode === 'all' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Transactions
          </button>
          <button
            onClick={() => switchView('user')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              viewMode === 'user' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            By User
          </button>
          <button
            onClick={() => switchView('charger')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              viewMode === 'charger' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            By Charger
          </button>
        </div>
      </div>
    </div>
  );

  const EntitySelector = () => {
    if (viewMode === 'all') return null;

    const entities = viewMode === 'user' ? users : chargers;
    const entityType = viewMode === 'user' ? 'User' : 'Charger';

    return (
      <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
        <h3 className="font-semibold text-gray-900 mb-4">Select {entityType}:</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {entities.map((entity) => (
            <div
              key={entity.id}
              onClick={() => switchView(viewMode, entity)}
              className={`p-4 rounded-lg cursor-pointer transition-all ${
                selectedEntity?.id === entity.id
                  ? 'bg-blue-50 border-2 border-blue-200 shadow-md'
                  : 'bg-gray-50 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">
                    {viewMode === 'user' ? entity.name : entity.name}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {viewMode === 'user' 
                      ? entity.email 
                      : entity.location
                    }
                  </p>
                  <div className="mt-2 text-xs text-gray-500">
                    {viewMode === 'user' 
                      ? `${entity.totalSessions} sessions • ${entity.totalEnergy} kWh`
                      : `${entity.totalSessions} sessions • ${entity.connectors} connectors`
                    }
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-gray-400" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Transaction Management</h1>
          <p className="text-gray-600">Monitor and manage EV charging transactions</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Zap className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Transactions</p>
                <p className="text-2xl font-bold text-gray-900">{transactions.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Clock className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Sessions</p>
                <p className="text-2xl font-bold text-gray-900">
                  {transactions.filter(t => t.status === 'active').length}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Battery className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Energy</p>
                <p className="text-2xl font-bold text-gray-900">
                  {transactions.reduce((sum, t) => sum + (t.lastMeterValue - t.startMeterValue), 0).toFixed(1)} kWh
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center">
              <div className="p-3 bg-red-100 rounded-lg">
                <User className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Failed Sessions</p>
                <p className="text-2xl font-bold text-gray-900">
                  {transactions.filter(t => t.status === 'failed').length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* View Mode Selector */}
        <ViewSelector />

        {/* Entity Selector */}
        <EntitySelector />

        {/* Current View Header */}
        {selectedEntity && (
          <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Last 10 Transactions - {viewMode === 'user' ? selectedEntity.name : selectedEntity.name}
                </h2>
                <p className="text-gray-600">
                  {viewMode === 'user' 
                    ? `${selectedEntity.email} • ${selectedEntity.totalSessions} total sessions`
                    : `${selectedEntity.location} • ${selectedEntity.totalSessions} total sessions`
                  }
                </p>
              </div>
              <button
                onClick={() => switchView('all')}
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                View All Transactions
              </button>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search transactions..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <select
                  className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="failed">Failed</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
            </div>
            <button
              onClick={() => openModal('create')}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Transaction
            </button>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Transaction
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Charger & Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Energy & Cost
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTransactions.map((transaction) => {
                  const energyUsed = calculateEnergyUsed(transaction.startMeterValue, transaction.lastMeterValue);
                  const estimatedCost = calculateCost(energyUsed);
                  
                  return (
                    <tr key={transaction.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="text-sm font-medium text-gray-900">#{transaction.id}</div>
                        </div>
                        <div className="text-sm text-gray-500">
                          {formatDateTime(transaction.startTime)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="h-4 w-4 text-blue-600" />
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              {getUserName(transaction.userId)}
                            </div>
                            <div className="text-sm text-gray-500">ID: {transaction.userId}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {getChargerName(transaction.chargerId)}
                        </div>
                        <div className="text-sm text-gray-500 flex items-center">
                          <MapPin className="h-3 w-3 mr-1" />
                          {getChargerLocation(transaction.chargerId)}
                        </div>
                        <div className="text-xs text-gray-400">
                          Connector #{transaction.connectorId}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {energyUsed} kWh
                        </div>
                        <div className="text-sm text-green-600 font-medium">
                          ${estimatedCost}
                        </div>
                        <div className="text-xs text-gray-500">
                          {transaction.startMeterValue} → {transaction.lastMeterValue}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 font-medium">
                          {formatDuration(transaction.startTime, transaction.endTime)}
                        </div>
                        {transaction.endTime && (
                          <div className="text-xs text-gray-500">
                            Ended: {formatDateTime(transaction.endTime)}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={getStatusBadge(transaction.status)}>
                          {transaction.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => openModal('view', transaction)}
                            className="text-blue-600 hover:text-blue-900 p-1 hover:bg-blue-50 rounded transition-colors"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => openModal('edit', transaction)}
                            className="text-green-600 hover:text-green-900 p-1 hover:bg-green-50 rounded transition-colors"
                            title="Edit Transaction"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button 
                            className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded transition-colors"
                            title="Delete Transaction"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* No Results Message */}
        {filteredTransactions.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="text-center py-12">
              <div className="h-24 w-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="h-12 w-12 text-gray-400" />
              </div>
              <div className="text-gray-500 text-lg font-medium">No transactions found</div>
              <div className="text-gray-400 text-sm mt-2">
                {viewMode !== 'all' && selectedEntity 
                  ? `No transactions found for ${viewMode === 'user' ? selectedEntity.name : selectedEntity.name}`
                  : 'Try adjusting your search or filter criteria'
                }
              </div>
              {viewMode !== 'all' && (
                <button
                  onClick={() => switchView('all')}
                  className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  View All Transactions
                </button>
              )}
            </div>
          </div>
        )}

        {/* Results Summary */}
        {filteredTransactions.length > 0 && (
          <div className="mt-4 text-center text-gray-600">
            {viewMode !== 'all' && selectedEntity ? (
              <p>
                Showing last {filteredTransactions.length} transactions for {' '}
                <span className="font-medium">
                  {viewMode === 'user' ? selectedEntity.name : selectedEntity.name}
                </span>
                {filteredTransactions.length === 10 && ' (limited to 10 most recent)'}
              </p>
            ) : (
              <p>
                Showing {filteredTransactions.length} of {transactions.length} total transactions
              </p>
            )}
          </div>
        )}
      </div>

      <TransactionModal />
    </div>
  );
};

export default TransactionManagement;