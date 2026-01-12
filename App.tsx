
import React, { useState, useEffect } from 'react';
// Changed Dashboard to LayoutDashboard as Dashboard is not a valid export in lucide-react
import { LayoutDashboard, Users, Package, FileText, Settings, LogOut, Menu, X, Plus } from 'lucide-react';
import DashboardView from './components/Dashboard';
import CustomerManager from './components/CustomerManager';
import ProductManager from './components/ProductManager';
import InvoiceGenerator from './components/InvoiceGenerator';
import InvoiceList from './components/InvoiceList';
import Auth from './components/Auth';
import { User } from './types';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'customers' | 'products' | 'invoices' | 'new-invoice'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const savedToken = localStorage.getItem('gst_auth_token');
    const savedUser = localStorage.getItem('gst_user');
    if (savedToken && savedUser) {
      setIsAuthenticated(true);
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData: User) => {
    setIsAuthenticated(true);
    setUser(userData);
    localStorage.setItem('gst_auth_token', 'mock_jwt_token');
    localStorage.setItem('gst_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUser(null);
    localStorage.removeItem('gst_auth_token');
    localStorage.removeItem('gst_user');
  };

  if (!isAuthenticated) {
    return <Auth onLogin={handleLogin} />;
  }

  const navItems = [
    // Updated icon reference to LayoutDashboard
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'new-invoice', label: 'Create Invoice', icon: Plus },
    { id: 'invoices', label: 'All Invoices', icon: FileText },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'products', label: 'Products', icon: Package },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Sidebar Toggle */}
      <button 
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="lg:hidden fixed bottom-4 right-4 z-50 bg-indigo-600 text-white p-3 rounded-full shadow-lg"
      >
        {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-indigo-900 text-white transform transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:static lg:inset-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-full flex flex-col">
          <div className="p-6">
            <h1 className="text-xl font-bold flex items-center gap-2">
              <FileText className="text-indigo-400" />
              <span>GST Billing Pro</span>
            </h1>
            <p className="text-xs text-indigo-300 mt-1 uppercase tracking-wider">{user?.businessName}</p>
          </div>

          <nav className="flex-1 px-4 py-2 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as any);
                  setIsSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors
                  ${activeTab === item.id ? 'bg-indigo-700 text-white' : 'text-indigo-100 hover:bg-indigo-800'}
                `}
              >
                <item.icon size={20} />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-indigo-800">
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-indigo-100 hover:bg-indigo-800 rounded-lg transition-colors"
            >
              <LogOut size={20} />
              <span className="font-medium">Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 overflow-auto">
        <header className="bg-white border-b border-gray-200 px-8 py-4 sticky top-0 z-30 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-800 capitalize">
            {activeTab.replace('-', ' ')}
          </h2>
          <div className="flex items-center gap-4">
            <div className="hidden md:block text-right">
              <p className="text-sm font-medium text-gray-900">{user?.businessName}</p>
              <p className="text-xs text-gray-500">GSTIN: {user?.businessGSTIN}</p>
            </div>
            <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold">
              {user?.businessName.charAt(0)}
            </div>
          </div>
        </header>

        <div className="p-8">
          {activeTab === 'dashboard' && <DashboardView />}
          {activeTab === 'customers' && <CustomerManager />}
          {activeTab === 'products' && <ProductManager />}
          {activeTab === 'new-invoice' && <InvoiceGenerator onComplete={() => setActiveTab('invoices')} />}
          {activeTab === 'invoices' && <InvoiceList />}
        </div>
      </main>
    </div>
  );
};

export default App;
