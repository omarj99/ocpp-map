import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Map, 
  Battery, 
  LogOut, 
  Menu, 
  X, 
  Users, 
  Clock,
  MessageSquare,
  LayoutDashboard
} from 'lucide-react';

const Navbar = () => {
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false);

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: Battery, label: 'Charger Management', path: '/chargers' },
    { icon: Map, label: 'Map View', path: '/map' },
    { icon: Clock, label: 'Transactions', path: '/transactions' },
    { icon: Users, label: 'User Management', path: '/users' },
    { icon: MessageSquare, label: 'Feedback', path: '/feedback' }
  ];

  return (
    <>
      <nav className="bg-white shadow-lg fixed w-full top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => setIsSideMenuOpen(!isSideMenuOpen)}
                className="p-2 rounded-md text-gray-700 hover:text-gray-900"
              >
                <Menu className="w-6 h-6" />
              </button>
              <span className="ml-4 text-xl font-semibold">OCPP Platform</span>
            </div>
            <div className="flex items-center">
              <button 
                onClick={() => {
                  localStorage.removeItem('token');
                  window.location.href = '/login';
                }} 
                className="flex items-center px-4 py-2 text-gray-700 hover:text-gray-900"
              >
                <LogOut className="w-6 h-6 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Side Menu */}
      <div className={`fixed inset-y-0 left-0 transform ${isSideMenuOpen ? 'translate-x-0' : '-translate-x-full'} w-64 bg-white shadow-lg transition-transform duration-300 ease-in-out z-40 pt-16`}>
        <div className="p-4">
          <button
            onClick={() => setIsSideMenuOpen(false)}
            className="absolute top-4 right-4 p-2 rounded-md text-gray-700 hover:text-gray-900"
          >
            <X className="w-6 h-6" />
          </button>
          
          <div className="space-y-4 mt-4">
            {menuItems.map((item, index) => (
              <Link
                key={index}
                to={item.path}
                className="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-md transition-colors duration-200"
                onClick={() => setIsSideMenuOpen(false)}
              >
                <item.icon className="w-5 h-5 mr-4" />
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Overlay */}
      {isSideMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setIsSideMenuOpen(false)}
        />
      )}

      {/* Main content padding to account for fixed navbar */}
      <div className="pt-16">
        {/* Your page content goes here */}
      </div>
    </>
  );
};

export default Navbar;