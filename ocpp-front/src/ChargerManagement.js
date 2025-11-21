import React, { useState, useEffect } from 'react';
import ChargerMap from './modules/ChargerMangment/ChargerMap';
import { Search, Plus, Edit2, Trash2, Zap, MapPin, Filter, X, CheckCircle, AlertCircle, Loader2, Users, Power, Plug, Play, Square, ChevronDown, ChevronUp, Info, Wrench, Lock } from 'lucide-react';
import { getToken } from './auth';

const API_URL = 'http://localhost:8081/api/cps'; // Updated port for OCPP charger service

// Central list of 8 EV connector figures used in the market (values stored in backend, labels shown to operator)
const CONNECTOR_TYPES = [
  { value: 'AC_J1772_T1', label: 'AC – J1772 (Type 1)' },
  { value: 'AC_J1772_T2', label: 'AC – J1772 (Type 2)' },
  { value: 'AC_MENNEKES_T2', label: 'AC – Mennekes (Type 2)' },
  { value: 'AC_GBT', label: 'AC – GB/T' },
  { value: 'DC_CCS1', label: 'DC – CCS1' },
  { value: 'DC_CHADEMO', label: 'DC – CHAdeMO' },
  { value: 'DC_CCS2', label: 'DC – CCS2' },
  { value: 'DC_GBT', label: 'DC – GB/T' }
];

// Simple inline icons for each connector figure
const ConnectorIcon = ({ type }) => {
  const baseProps = {
    width: 24,
    height: 24,
    viewBox: '0 0 24 24',
    className: 'text-gray-700'
  };

  switch (type) {
    case 'AC_J1772_T1':
      return (
        <svg {...baseProps} fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="9" />
          <circle cx="9" cy="10" r="1.3" />
          <circle cx="15" cy="10" r="1.3" />
          <circle cx="9" cy="15" r="1.2" />
          <circle cx="15" cy="15" r="1.2" />
        </svg>
      );
    case 'AC_J1772_T2':
      return (
        <svg {...baseProps} fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="9" />
          <circle cx="8" cy="9" r="1.1" />
          <circle cx="12" cy="9" r="1.1" />
          <circle cx="16" cy="9" r="1.1" />
          <circle cx="9" cy="14" r="1.1" />
          <circle cx="15" cy="14" r="1.1" />
        </svg>
      );
    case 'AC_MENNEKES_T2':
      return (
        <svg {...baseProps} fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="4.5" y="5" width="15" height="14" rx="4" />
          <circle cx="9" cy="10" r="1.1" />
          <circle cx="15" cy="10" r="1.1" />
          <circle cx="9" cy="14" r="1.1" />
          <circle cx="15" cy="14" r="1.1" />
          <circle cx="12" cy="12" r="1.1" />
        </svg>
      );
    case 'AC_GBT':
      return (
        <svg {...baseProps} fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="5" y="6" width="14" height="12" rx="3" />
          <circle cx="9" cy="10" r="1.1" />
          <circle cx="15" cy="10" r="1.1" />
          <circle cx="9" cy="14" r="1.1" />
          <circle cx="15" cy="14" r="1.1" />
        </svg>
      );
    case 'DC_CCS1':
      return (
        <svg {...baseProps} fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="9" r="4.5" />
          <circle cx="10" cy="8.5" r="1.1" />
          <circle cx="14" cy="8.5" r="1.1" />
          <rect x="6" y="13.5" width="12" height="6" rx="2.5" />
        </svg>
      );
    case 'DC_CHADEMO':
      return (
        <svg {...baseProps} fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="9" r="4.5" />
          <circle cx="10" cy="8" r="1.1" />
          <circle cx="14" cy="8" r="1.1" />
          <circle cx="12" cy="11" r="1.1" />
          <rect x="7" y="14" width="10" height="5" rx="2.5" />
        </svg>
      );
    case 'DC_CCS2':
      return (
        <svg {...baseProps} fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="6" y="4" width="12" height="9" rx="4" />
          <circle cx="9" cy="8" r="1.1" />
          <circle cx="13" cy="8" r="1.1" />
          <circle cx="11" cy="11" r="1.1" />
          <rect x="6" y="14" width="12" height="6" rx="2.5" />
        </svg>
      );
    case 'DC_GBT':
      return (
        <svg {...baseProps} fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="9" r="4.5" />
          <circle cx="10" cy="7.5" r="1.1" />
          <circle cx="14" cy="7.5" r="1.1" />
          <circle cx="10" cy="10.5" r="1.1" />
          <circle cx="14" cy="10.5" r="1.1" />
          <rect x="7" y="14" width="10" height="5" rx="2.5" />
        </svg>
      );
    default:
      return (
        <svg {...baseProps} fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="8" />
        </svg>
      );
  }
};

const EVChargingManagement = ({ onLogout }) => {
  const [chargingPoints, setChargingPoints] = useState([]);
  const [filteredPoints, setFilteredPoints] = useState(chargingPoints);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPoint, setEditingPoint] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [enabledFilter, setEnabledFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // or whatever number you prefer
  // Add these after your existing state declarations
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [tempChargerData, setTempChargerData] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  // Add state for loading charger commands
  const [commandLoading, setCommandLoading] = useState({}); // { [id]: boolean }

  // Loading state
  const [loading, setLoading] = useState(true);

  // State for expanded rows (details view)
  const [expandedRows, setExpandedRows] = useState(new Set());

  // Per-connector wattage map (e.g. { AC_J1772_T1: '7 kW', DC_CCS1: '50 kW' })
  const [connectorPowers, setConnectorPowers] = useState({});

  // Toast notification system
  const [toasts, setToasts] = useState([]);
  const showToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  // Backend endpoint for charger commands
  const COMMAND_API_URL = 'http://localhost:9000/api/charger/command';

  // Fetch chargers from backend
  const fetchChargers = async (isInitialLoad = false) => {
    try {
      if (isInitialLoad) {
        setLoading(true);
      }
      const res = await fetch(API_URL, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      if (res.status === 401) { 
        onLogout && onLogout(); 
        return; 
      }
      const data = await res.json();
      
      // Update charging points only if data actually changed
      setChargingPoints(prevPoints => {
        // Simple comparison to avoid unnecessary updates
        if (Array.isArray(data) && Array.isArray(prevPoints)) {
          if (data.length !== prevPoints.length) {
            return data;
          }
          // Check if any item changed
          const hasChanged = data.some((item, idx) => {
            const prevItem = prevPoints[idx];
            return !prevItem || 
                   item.id !== prevItem.id || 
                   item.status !== prevItem.status ||
                   item.enabled !== prevItem.enabled;
          });
          return hasChanged ? data : prevPoints;
        }
        return Array.isArray(data) ? data : [];
      });
    } catch (err) {
      if (isInitialLoad) {
        showToast('Failed to fetch chargers', 'error');
      }
    } finally {
      if (isInitialLoad) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchChargers(true); // Initial load with loading state
  }, []);

  // Polling for real-time updates (without loading state)
  useEffect(() => {
    const interval = setInterval(() => {
      // Only fetch if not in add/edit mode
      if (!showAddModal && !showLocationModal && !loading) {
        fetchChargers(false); // Poll without showing loading
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [showAddModal, showLocationModal, loading]);

  // Filter and sort logic
  useEffect(() => {
    let safePoints = Array.isArray(chargingPoints) ? chargingPoints : [];
    let filtered = safePoints.filter(point => {
      const matchesSearch = (point.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (point.address?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (point.type?.toLowerCase() || '').includes(searchTerm.toLowerCase());
      
      // Fix status filter - case-insensitive exact match
      const matchesStatus = statusFilter 
        ? point.status?.toString().trim().toLowerCase() === statusFilter.trim().toLowerCase()
        : true;
      
      const matchesEnabled = enabledFilter 
        ? (enabledFilter === 'enabled' ? point.enabled === true : point.enabled === false)
        : true;
      
      return matchesSearch && matchesStatus && matchesEnabled;
    });

    // Sort
    filtered.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }
      if (sortDirection === 'asc') {
        return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      } else {
        return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
      }
    });

    setFilteredPoints(filtered);
    
    // Reset to first page when filters change
    setCurrentPage(1);
  }, [chargingPoints, searchTerm, sortField, sortDirection, statusFilter, enabledFilter]);

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredPoints.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredPoints.length / itemsPerPage);

  const toggleEnable = async (id) => {
    const point = chargingPoints.find(p => p.id === id);
    if (!point) return;
    try {
      await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify({ ...point, enabled: !point.enabled })
      });
      setChargingPoints(prev => prev.map(p => p.id === id ? { ...p, enabled: !p.enabled } : p));
    } catch { }
  };

  // Add or Edit Modal logic
  const [form, setForm] = useState({
    name: '',
    address: '',
    feedback: '',
    ratings: '',
    status: '',
    power: '',
    connector: '',
    sessions: '',
    enabled: '' // Change default to empty string
  });
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'

  const openAddModal = () => {
    setForm({ name: '', address: '', feedback: '', ratings: '', status: '', power: '', connector: '', sessions: '', enabled: '' });
    setModalMode('add');
    setConnectorPowers({});
    setShowAddModal(true);
  };
  const openEditModal = (point) => {
    // Try to parse per-connector powers from power field (JSON string) for edit
    let parsedPowers = {};
    if (point.power) {
      try {
        const obj = JSON.parse(point.power);
        if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
          parsedPowers = obj;
        }
      } catch {
        // keep as empty map for backward compatibility
      }
    }
    setForm({ ...point });
    setConnectorPowers(parsedPowers);
    setModalMode('edit');
    setShowAddModal(true); // Only open the edit modal, not the location modal
  };
  const closeModal = () => setShowAddModal(false);

  const handleFormChange = (e) => {
    const { name, value, type: inputType, checked } = e.target;

    if (name === 'enabled') {
      setForm(f => ({
        ...f,
        enabled: value === '' ? '' : value === 'true' ? true : false
      }));
    } else {
      setForm(f => ({
        ...f,
        [name]: inputType === 'checkbox' ? checked : value
      }));
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    // Encode per-connector wattages into power as JSON string for backend
    const connectorPowerPayload =
      connectorPowers && Object.keys(connectorPowers).length > 0
        ? JSON.stringify(connectorPowers)
        : form.power;

    if (modalMode === 'add') {
      // Only show location modal when adding
      setTempChargerData({
        ...form,
        power: connectorPowerPayload,
        ratings: Number(form.ratings),
        sessions: Number(form.sessions)
      });
      setShowLocationModal(true);
      setShowAddModal(false);
    } else if (modalMode === 'edit') {
      // Directly update charger without changing location
      try {
        const res = await fetch(`${API_URL}/${form.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getToken()}`
          },
          body: JSON.stringify({ ...form, power: connectorPowerPayload })
        });
        const data = await res.json();
        if (res.ok) {
          setChargingPoints(prev =>
            prev.map(p => p.id === form.id ? data : p)
          );
          showToast('Charger updated successfully!', 'success');
        }
      } catch (error) {
        showToast('Failed to update charger', 'error');
      }
      setShowAddModal(false);
    }
  };

  const handleLocationConfirm = async (location) => {
    // If adding, use tempChargerData (new charger)
    // If editing, update the existing charger with new location
    const finalData = {
      ...tempChargerData,
      latitude: location.lat,
      longitude: location.lng
    };

    try {
      if (modalMode === 'add') {
        // Add new charger
        const res = await fetch(API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getToken()}`
          },
          body: JSON.stringify(finalData)
        });
        const data = await res.json();
        if (res.ok) {
          setChargingPoints(prev => [...prev, data]);
          showToast('Charger added successfully!', 'success');
        }
      } else if (modalMode === 'edit') {
        // Update existing charger with new location
        const res = await fetch(`${API_URL}/${finalData.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getToken()}`
          },
          body: JSON.stringify(finalData)
        });
        const data = await res.json();
        if (res.ok) {
          setChargingPoints(prev =>
            prev.map(p => p.id === finalData.id ? data : p)
          );
          showToast('Charger location updated successfully!', 'success');
        }
      }
    } catch (error) {
      showToast('Failed to save charger location', 'error');
    }
    setShowLocationModal(false);
    setTempChargerData(null);
    setSelectedLocation(null);
  };

  const deletePoint = async (id) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      if (res.ok) setChargingPoints(prev => prev.filter(point => point.id !== id));
    } catch { }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? '↑' : '↓';
  };

  const parseConnectorPowerMap = (powerField) => {
    if (!powerField) return null;
    try {
      const parsed = JSON.parse(powerField);
      if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
        return parsed;
      }
    } catch {}
    return null;
  };

  // Toggle row expansion
  const toggleRowExpansion = (id) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  // In render, use safe fallback for chargingPoints and filteredPoints
  const safeChargingPoints = Array.isArray(chargingPoints) ? chargingPoints : [];
  const safeFilteredPoints = Array.isArray(filteredPoints) ? filteredPoints : [];
  const selectedConnectorValues = form.connector ? form.connector.split(',').map(v => v.trim()).filter(Boolean) : [];

  // Handler to send start/stop command
  const sendChargerCommand = async (chargerId, command) => {
    setCommandLoading(prev => ({ ...prev, [chargerId]: true }));

    const body = JSON.stringify({ chargerId, command });
    console.log('Sending charger command body:', body);  // ✅ LOGGING HERE

    try {
      const res = await fetch(COMMAND_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`
        },
        body
      });

      if (!res.ok) {
        const err = await res.text();
        alert(`Failed to send command: ${err}`);
      } else {
        // Optionally show success
        // alert('Command sent successfully');
      }
    } catch (e) {
      alert('Error sending command: ' + e.message);
    } finally {
      setCommandLoading(prev => ({ ...prev, [chargerId]: false }));
    }
  };

  const LocationSelectionModal = ({ onConfirm, onCancel }) => {
    const [marker, setMarker] = useState(null);

    const handleMapClick = (e) => {
      const { lat, lng } = e.latlng;
      setMarker({ lat, lng });
    };

    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
        <div className="bg-white rounded-2xl shadow-2xl w-[90%] max-w-6xl h-[90vh] flex flex-col overflow-hidden">
          <div className="px-8 py-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <MapPin className="w-6 h-6 text-blue-600" />
                  Select Charger Location
                </h3>
                <p className="text-gray-600 mt-1">Click on the map to place the charger marker</p>
              </div>
              <button
                onClick={onCancel}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>

          <div className="flex-1 p-6 overflow-hidden">
            <div className="h-full rounded-xl overflow-hidden border-2 border-gray-200 shadow-inner">
              <ChargerMap 
                onMapClick={handleMapClick} 
                marker={marker}
                style={{ 
                  height: "100%",
                  width: "100%"
                }}
              />
            </div>
          </div>

          <div className="px-8 py-6 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
            <button
              onClick={onCancel}
              className="px-6 py-2.5 rounded-lg font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 transition-all shadow-sm"
            >
              Cancel
            </button>
            <button
              onClick={() => onConfirm(marker)}
              disabled={!marker}
              className="px-6 py-2.5 rounded-lg font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg flex items-center gap-2"
            >
              <CheckCircle className="w-5 h-5" />
              Confirm Location
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Add this function with your other handlers
  const handlePageChange = (pageNumber) => {
    if (pageNumber < 1 || pageNumber > totalPages) return;
    setCurrentPage(pageNumber);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20 p-6">

      {/* Enhanced Toast notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-3">
        {toasts.map(toast => (
          <div 
            key={toast.id} 
            className={`px-5 py-4 rounded-xl shadow-2xl text-white font-medium transition-all duration-300 transform animate-slideInRight flex items-center gap-3 min-w-[300px] backdrop-blur-sm
              ${toast.type === 'success' 
                ? 'bg-gradient-to-r from-green-500 to-emerald-600 border-l-4 border-green-300' 
                : toast.type === 'error' 
                ? 'bg-gradient-to-r from-red-500 to-rose-600 border-l-4 border-red-300' 
                : 'bg-gradient-to-r from-blue-500 to-indigo-600 border-l-4 border-blue-300'}`}
          >
            {toast.type === 'success' ? (
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
            ) : toast.type === 'error' ? (
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
      <div className="max-w-7xl mx-auto">
        {/* Enhanced Header */}
        <div className="mb-8 bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
              <Zap className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-800 bg-clip-text text-transparent mb-2">
                EV Charging Points Management
              </h1>
              <p className="text-gray-600 text-lg">Manage and monitor your electric vehicle charging infrastructure</p>
            </div>
          </div>
        </div>

        {/* Enhanced Filter/Search Bar */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-gray-100">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[250px]">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name, address, type..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-gray-50 focus:bg-white"
                />
              </div>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-xl border border-gray-200">
              <Filter className="w-4 h-4 text-gray-500" />
              <select 
                value={statusFilter} 
                onChange={e => setStatusFilter(e.target.value)} 
                className="bg-transparent border-none outline-none text-gray-700 font-medium cursor-pointer"
              >
                <option value="">All Statuses</option>
                <option value="Available">Available</option>
                <option value="Charging">Charging</option>
                <option value="Finishing">Finishing</option>
                <option value="Reserved">Reserved</option>
              </select>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-xl border border-gray-200">
              <Power className="w-4 h-4 text-gray-500" />
              <select 
                value={enabledFilter} 
                onChange={e => setEnabledFilter(e.target.value)} 
                className="bg-transparent border-none outline-none text-gray-700 font-medium cursor-pointer"
              >
                <option value="">All</option>
                <option value="enabled">Enabled</option>
                <option value="disabled">Disabled</option>
              </select>
            </div>
            <button
              onClick={openAddModal}
              className="ml-auto flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:from-blue-700 hover:to-indigo-700 transition-all"
            >
              <Plus className="w-5 h-5" /> 
              Add Charger
            </button>
          </div>
        </div>



        {/* Enhanced Summary Stats */}
        <div className="mb-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-gray-400 to-gray-500 rounded-lg group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{safeChargingPoints.length}</div>
            <div className="text-sm font-medium text-gray-600">Total Charging Points</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg border border-green-100 hover:shadow-xl transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg group-hover:scale-110 transition-transform">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="text-3xl font-bold text-green-700 mb-1">
              {filteredPoints.filter(p => p.status === 'Available').length}
            </div>
            <div className="text-sm font-medium text-gray-600">Available</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg border border-blue-100 hover:shadow-xl transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-lg group-hover:scale-110 transition-transform">
                <Plug className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="text-3xl font-bold text-blue-700 mb-1">
              {filteredPoints.filter(p => p.status === 'Charging').length}
            </div>
            <div className="text-sm font-medium text-gray-600">Currently Charging</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg border border-orange-100 hover:shadow-xl transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-orange-400 to-amber-500 rounded-lg group-hover:scale-110 transition-transform">
                <Loader2 className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="text-3xl font-bold text-orange-700 mb-1">
              {filteredPoints.filter(p => p.status === 'Finishing').length}
            </div>
            <div className="text-sm font-medium text-gray-600">Finishing</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg border border-purple-100 hover:shadow-xl transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-purple-400 to-violet-500 rounded-lg group-hover:scale-110 transition-transform">
                <Lock className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="text-3xl font-bold text-purple-700 mb-1">
              {filteredPoints.filter(p => p.status === 'Reserved').length}
            </div>
            <div className="text-sm font-medium text-gray-600">Reserved</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-gray-500 to-gray-600 rounded-lg group-hover:scale-110 transition-transform">
                <Wrench className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-700 mb-1">
              {filteredPoints.filter(p => p.enabled === false || p.status?.toString().toLowerCase() === 'maintenance').length}
            </div>
            <div className="text-sm font-medium text-gray-600">Maintenance</div>
          </div>
        </div>

        {/* Enhanced Charger Table */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
              <span className="ml-3 text-gray-600 font-medium">Loading chargers...</span>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                    <tr>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider w-16"></th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">ID</th>
                      <th className="text-left px-6 py-4">
                        <button onClick={() => handleSort('name')} className="flex items-center gap-2 text-xs font-semibold text-gray-700 uppercase tracking-wider hover:text-blue-600 transition-colors">
                          Name <SortIcon field="name" />
                        </button>
                      </th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
                      <th className="text-left px-6 py-4">
                        <button onClick={() => handleSort('enabled')} className="flex items-center gap-2 text-xs font-semibold text-gray-700 uppercase tracking-wider hover:text-blue-600 transition-colors">
                          Enabled <SortIcon field="enabled" />
                        </button>
                      </th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentItems.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-12 text-center">
                          <div className="flex flex-col items-center gap-3">
                            <Zap className="w-12 h-12 text-gray-300" />
                            <p className="text-gray-500 font-medium">No chargers found</p>
                            <p className="text-gray-400 text-sm">Try adjusting your filters or add a new charger</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      currentItems.map(point => {
                        const isExpanded = expandedRows.has(point.id);
                        return (
                          <React.Fragment key={point.id}>
                            <tr className="hover:bg-blue-50/50 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <button
                                  onClick={() => toggleRowExpansion(point.id)}
                                  className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-600 hover:text-blue-600 transition-all"
                                  title={isExpanded ? "Hide details" : "Show details"}
                                >
                                  {isExpanded ? (
                                    <ChevronUp className="w-4 h-4" />
                                  ) : (
                                    <ChevronDown className="w-4 h-4" />
                                  )}
                                </button>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{point.id}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">{point.name}</td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold shadow-sm ${
                                  point.status === 'Available'
                                    ? 'bg-green-100 text-green-800 border border-green-200'
                                    : point.status === 'Charging'
                                    ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                    : point.status === 'Finishing'
                                    ? 'bg-orange-100 text-orange-800 border border-orange-200'
                                    : point.status === 'Reserved'
                                    ? 'bg-purple-100 text-purple-800 border border-purple-200'
                                    : 'bg-gray-100 text-gray-800 border border-gray-200'
                                }`}>
                                  {point.status}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  point.enabled 
                                    ? 'bg-green-100 text-green-800' 
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {point.enabled ? 'Yes' : 'No'}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => openEditModal(point)}
                                    className="p-2 rounded-lg hover:bg-blue-100 text-blue-600 hover:text-blue-700 transition-all"
                                    title="Edit"
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => deletePoint(point.id)}
                                    className="p-2 rounded-lg hover:bg-red-100 text-red-600 hover:text-red-700 transition-all"
                                    title="Delete"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => sendChargerCommand(point.id, 'start')}
                                    className="px-3 py-1.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-xs font-medium rounded-lg hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm flex items-center gap-1"
                                    disabled={commandLoading[point.id]}
                                    title="Start Charging"
                                  >
                                    {commandLoading[point.id] ? (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : (
                                      <Play className="w-3 h-3" />
                                    )}
                                    Start
                                  </button>
                                  <button
                                    onClick={() => sendChargerCommand(point.id, 'stop')}
                                    className="px-3 py-1.5 bg-gradient-to-r from-red-500 to-rose-600 text-white text-xs font-medium rounded-lg hover:from-red-600 hover:to-rose-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm flex items-center gap-1"
                                    disabled={commandLoading[point.id]}
                                    title="Stop Charging"
                                  >
                                    {commandLoading[point.id] ? (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : (
                                      <Square className="w-3 h-3" />
                                    )}
                                    Stop
                                  </button>
                                </div>
                              </td>
                            </tr>
                            {isExpanded && (
                              <tr className="bg-gray-50/50">
                                <td colSpan="6" className="px-6 py-4">
                                  <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
                                    <div className="flex items-center gap-2 mb-4">
                                      <Info className="w-5 h-5 text-blue-600" />
                                      <h3 className="text-lg font-semibold text-gray-900">Additional Details</h3>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                      <div>
                                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">Address</label>
                                        <p className="text-sm text-gray-900">{point.address || '-'}</p>
                                      </div>
                                      <div>
                                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">Connectors</label>
                                        {(() => {
                                          const connectorValues = point.connector ? point.connector.split(',').map(v => v.trim()).filter(Boolean) : [];
                                          const powerMap = parseConnectorPowerMap(point.power);
                                          return connectorValues.length > 0 ? (
                                            <>
                                              <div className="flex flex-wrap gap-1">
                                                {connectorValues.map((val) => {
                                                  const type = CONNECTOR_TYPES.find(t => t.value === val);
                                                  const label = type ? type.label : val;
                                                  const wattage = powerMap ? powerMap[val] : null;
                                                  return (
                                                    <span
                                                      key={val}
                                                      className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100"
                                                    >
                                                      <ConnectorIcon type={val} />
                                                      <span className="ml-1">{label}</span>
                                                      {wattage && <span className="ml-1 text-[11px] text-gray-500">({wattage})</span>}
                                                    </span>
                                                  );
                                                })}
                                              </div>
                                              {!powerMap && point.power && (
                                                <p className="text-xs text-gray-500 mt-1">Power: {point.power}</p>
                                              )}
                                            </>
                                          ) : (
                                            <span className="text-sm text-gray-900">-</span>
                                          );
                                        })()}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {/* Enhanced Pagination Controls */}
          {totalPages > 1 && (
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-600">
                  Showing <span className="font-semibold">{indexOfFirstItem + 1}</span> to{' '}
                  <span className="font-semibold">{Math.min(indexOfLastItem, filteredPoints.length)}</span> of{' '}
                  <span className="font-semibold">{filteredPoints.length}</span> results
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handlePageChange(currentPage - 1)} 
                    disabled={currentPage === 1}
                    className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    Previous
                  </button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, idx) => {
                      const page = idx + 1;
                      if (page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)) {
                        return (
                          <button
                            key={idx}
                            onClick={() => handlePageChange(page)}
                            className={`px-4 py-2 rounded-lg border font-medium transition-all ${
                              currentPage === page 
                                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-600 shadow-lg' 
                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            {page}
                          </button>
                        );
                      } else if (page === currentPage - 2 || page === currentPage + 2) {
                        return <span key={idx} className="px-2 text-gray-400">...</span>;
                      }
                      return null;
                    })}
                  </div>
                  <button 
                    onClick={() => handlePageChange(currentPage + 1)} 
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Enhanced Modal for Add/Edit */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn p-4">
            <form
              onSubmit={handleFormSubmit}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[95vh] overflow-y-auto border-2 border-blue-100"
            >
              {/* Modal Header */}
              <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-indigo-600 px-10 py-8 rounded-t-3xl">
                <div className="flex items-center justify-between">
                  <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                    <Zap className="w-7 h-7" />
                    {modalMode === 'add' ? 'Add' : 'Edit'} Charging Point
                  </h2>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  >
                    <X className="w-6 h-6 text-white" />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Left Column */}
                  <div className="space-y-6">
                    <div>
                      <label className="block mb-2 text-base font-semibold text-gray-700">Name</label>
                      <input
                        name="name"
                        value={form.name}
                        onChange={handleFormChange}
                        className="w-full px-5 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-gray-50 focus:bg-white text-lg"
                        required
                      />
                    </div>
                    <div>
                      <label className="block mb-2 text-base font-semibold text-gray-700">Address</label>
                      <input
                        name="address"
                        value={form.address}
                        onChange={handleFormChange}
                        className="w-full px-5 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-gray-50 focus:bg-white text-lg"
                        required
                      />
                    </div>
                    <div>
                      <label className="block mb-2 text-base font-semibold text-gray-700">Status</label>
                      <select
                        name="status"
                        value={form.status}
                        onChange={handleFormChange}
                        className="w-full px-5 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-gray-50 focus:bg-white text-lg"
                        required
                      >
                        <option value="">Select Status</option>
                        <option value="Available">Available</option>
                        <option value="Charging">Charging</option>
                        <option value="Finishing">Finishing</option>
                        <option value="Reserved">Reserved</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="enabled-cb" className="block mb-2 text-base font-semibold text-gray-700">Enabled</label>
                      <select
                        name="enabled"
                        id="enabled-cb"
                        value={form.enabled === '' ? '' : form.enabled === true ? 'true' : 'false'}
                        onChange={e => setForm(f => ({ ...f, enabled: e.target.value === '' ? '' : e.target.value === 'true' ? true : false }))}
                        className="w-full px-5 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-gray-50 focus:bg-white text-lg"
                      >
                        <option value="">-- Select --</option>
                        <option value="true">Enabled</option>
                        <option value="false">Disabled</option>
                      </select>
                    </div>
                  </div>

                  {/* Right Column: Connector Types & Wattage */}
                  <div>
                    <label className="block mb-3 text-base font-semibold text-gray-700">Connector Types &amp; Wattage</label>
                    <div className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-4">
                      <div className="grid grid-cols-1 gap-2">
                        {/* Table header */}
                        <div className="grid grid-cols-12 gap-2 font-semibold text-gray-600 text-xs mb-1">
                          <div className="col-span-1"></div>
                          <div className="col-span-6">Connector Type</div>
                          <div className="col-span-5">Wattage (e.g. 7.4 kW)</div>
                        </div>
                        {/* Connector rows */}
                        {CONNECTOR_TYPES.map(type => {
                          const checked = selectedConnectorValues.includes(type.value);
                          const powerValue = connectorPowers[type.value] || '';
                          return (
                            <div key={type.value} className={`grid grid-cols-12 gap-2 items-center rounded-lg transition-all ${checked ? 'bg-white shadow-sm border border-blue-100' : ''}`}>
                              <div className="col-span-1 flex justify-center">
                                <input
                                  type="checkbox"
                                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                  checked={checked}
                                  onChange={(e) => {
                                    const isChecked = e.target.checked;
                                    setForm(f => {
                                      const current = f.connector ? f.connector.split(',').map(v => v.trim()).filter(Boolean) : [];
                                      let next;
                                      if (isChecked) {
                                        next = Array.from(new Set([...current, type.value]));
                                      } else {
                                        next = current.filter(v => v !== type.value);
                                      }
                                      return { ...f, connector: next.join(',') };
                                    });
                                    // If deselected, remove its wattage entry
                                    if (!isChecked) {
                                      setConnectorPowers(prev => {
                                        const cp = { ...prev };
                                        delete cp[type.value];
                                        return cp;
                                      });
                                    }
                                  }}
                                  aria-label={`Select ${type.label}`}
                                />
                              </div>
                              <div className="col-span-6 flex items-center gap-2">
                                <ConnectorIcon type={type.value} />
                                <span className="ml-1 text-sm">{type.label}</span>
                              </div>
                              <div className="col-span-5">
                                {checked && (
                                  <input
                                    type="text"
                                    placeholder="e.g. 7.4 kW"
                                    value={powerValue}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setConnectorPowers(prev => ({
                                        ...prev,
                                        [type.value]: val
                                      }));
                                    }}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white"
                                  />
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <p className="mt-3 text-xs text-gray-500">
                        Select one or more connectors and enter the wattage for each (per connector).
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="sticky bottom-0 bg-gray-50 px-10 py-8 rounded-b-3xl border-t border-gray-200 flex gap-4 justify-end">
                {modalMode === 'add' && (
                  <button
                    type="submit"
                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg flex items-center gap-2 text-lg"
                  >
                    Next
                    <MapPin className="w-5 h-5" />
                  </button>
                )}
                {modalMode === 'edit' && (
                  <>
                    <button
                      type="button"
                      onClick={handleFormSubmit}
                      className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg flex items-center gap-2 text-lg"
                    >
                      <CheckCircle className="w-5 h-5" />
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const payloadPower =
                          connectorPowers && Object.keys(connectorPowers).length > 0
                            ? JSON.stringify(connectorPowers)
                            : form.power;
                        setTempChargerData({ ...form, power: payloadPower });
                        setShowAddModal(false);
                        setShowLocationModal(true);
                      }}
                      className="px-8 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-semibold hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg flex items-center gap-2 text-lg"
                    >
                      <MapPin className="w-5 h-5" />
                      Change Location
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-8 py-3 bg-white text-gray-700 rounded-xl font-semibold hover:bg-gray-100 transition-all border border-gray-300 text-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {showLocationModal && (
          <LocationSelectionModal
            onConfirm={handleLocationConfirm}
            onCancel={() => {
              setShowLocationModal(false);
              setTempChargerData(null);
            }}
          />
        )
        }
      </div>
    </div>
  );
};

export default EVChargingManagement;