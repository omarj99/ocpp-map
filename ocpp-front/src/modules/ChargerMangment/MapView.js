// src/MapView.jsx

import React, { useState, useEffect } from "react";
import MapProvider from "./MapProvider";
import { MapPin, Zap, CheckCircle, Plug, Loader2, Info, Filter, Wrench, Lock } from "lucide-react";
import { getToken } from "../../auth";

const MapView = () => {
  const [chargers, setChargers] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchChargers = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:8081/api/cps', {
          headers: { 'Authorization': `Bearer ${getToken()}` }
        });
        if (response.ok) {
          const data = await response.json();
          setChargers(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error('Error fetching chargers:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchChargers();
  }, []);

  const filteredChargers = statusFilter
    ? chargers.filter(c => {
        if (statusFilter === "Maintenance") {
          // Show chargers that are disabled or have Maintenance status
          return c.enabled === false || c.status?.toString().toLowerCase() === "maintenance";
        }
        return c.status?.toString().toLowerCase() === statusFilter.toLowerCase();
      })
    : chargers;

  const stats = {
    total: chargers.length,
    available: chargers.filter(c => c.status === 'Available').length,
    charging: chargers.filter(c => c.status === 'Charging').length,
    finishing: chargers.filter(c => c.status === 'Finishing').length,
    reserved: chargers.filter(c => c.status === 'Reserved').length,
    maintenance: chargers.filter(c => c.enabled === false || c.status?.toString().toLowerCase() === 'maintenance').length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Enhanced Header */}
        <div className="mb-8 bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
              <MapPin className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-800 bg-clip-text text-transparent mb-2">
                Charging Network Map
              </h1>
              <p className="text-gray-600 text-lg">Visualize and monitor all charging points across the network</p>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-gray-400 to-gray-500 rounded-lg group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{stats.total}</div>
            <div className="text-sm font-medium text-gray-600">Total Chargers</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg border border-green-100 hover:shadow-xl transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg group-hover:scale-110 transition-transform">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="text-3xl font-bold text-green-700 mb-1">{stats.available}</div>
            <div className="text-sm font-medium text-gray-600">Available</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg border border-blue-100 hover:shadow-xl transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-lg group-hover:scale-110 transition-transform">
                <Plug className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="text-3xl font-bold text-blue-700 mb-1">{stats.charging}</div>
            <div className="text-sm font-medium text-gray-600">Charging</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg border border-orange-100 hover:shadow-xl transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-orange-400 to-amber-500 rounded-lg group-hover:scale-110 transition-transform">
                <Loader2 className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="text-3xl font-bold text-orange-700 mb-1">{stats.finishing}</div>
            <div className="text-sm font-medium text-gray-600">Finishing</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg border border-purple-100 hover:shadow-xl transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-purple-400 to-violet-500 rounded-lg group-hover:scale-110 transition-transform">
                <Lock className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="text-3xl font-bold text-purple-700 mb-1">{stats.reserved}</div>
            <div className="text-sm font-medium text-gray-600">Reserved</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-gray-500 to-gray-600 rounded-lg group-hover:scale-110 transition-transform">
                <Wrench className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-700 mb-1">{stats.maintenance}</div>
            <div className="text-sm font-medium text-gray-600">Maintenance</div>
          </div>
        </div>

        {/* Filter and Map Container */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
          {/* Filter Bar */}
          <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100">
            <div className="flex items-center gap-4">
              <Filter className="w-5 h-5 text-gray-500" />
              <label className="text-sm font-semibold text-gray-700">Filter by Status:</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
              >
                <option value="">All Statuses</option>
                <option value="Available">Available</option>
                <option value="Charging">Charging</option>
                <option value="Finishing">Finishing</option>
                <option value="Reserved">Reserved</option>
                <option value="Maintenance">Maintenance</option>
              </select>
              {statusFilter && (
                <button
                  onClick={() => setStatusFilter("")}
                  className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 underline"
                >
                  Clear Filter
                </button>
              )}
            </div>
          </div>

          {/* Map Container */}
          <div className="p-6">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                <span className="ml-3 text-gray-600 font-medium">Loading map...</span>
              </div>
            ) : (
              <div className="relative">
                <MapProvider zoom={8} height="75vh" chargers={filteredChargers} />
                
                {/* Legend */}
                <div className="absolute top-4 right-4 bg-white rounded-lg shadow-xl p-4 z-[1000] border border-gray-200">
                  <div className="flex items-center gap-2 mb-3">
                    <Info className="w-4 h-4 text-gray-600" />
                    <h3 className="text-sm font-semibold text-gray-900">Legend</h3>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-green-500 border-2 border-white shadow-sm"></div>
                      <span className="text-xs text-gray-700">Available</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-blue-500 border-2 border-white shadow-sm"></div>
                      <span className="text-xs text-gray-700">Charging</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-orange-500 border-2 border-white shadow-sm"></div>
                      <span className="text-xs text-gray-700">Finishing</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-purple-500 border-2 border-white shadow-sm"></div>
                      <span className="text-xs text-gray-700">Reserved</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-gray-500 border-2 border-white shadow-sm"></div>
                      <span className="text-xs text-gray-700">Maintenance</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapView;
