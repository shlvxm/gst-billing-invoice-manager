
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { IndianRupee, FileText, TrendingUp, Users } from 'lucide-react';
import { Invoice } from '../types';

const DashboardView: React.FC = () => {
  const invoices: Invoice[] = JSON.parse(localStorage.getItem('gst_invoices') || '[]');
  const customersCount = JSON.parse(localStorage.getItem('gst_customers') || '[]').length;

  const stats = useMemo(() => {
    const totalSales = invoices.reduce((acc, inv) => acc + inv.totalAmount, 0);
    const totalGST = invoices.reduce((acc, inv) => acc + (inv.totalCGST + inv.totalSGST + inv.totalIGST), 0);
    const invoiceCount = invoices.length;
    
    // Group sales by date for chart
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    const chartData = last7Days.map(date => {
      const daySales = invoices
        .filter(inv => inv.date.startsWith(date))
        .reduce((acc, inv) => acc + inv.totalAmount, 0);
      return {
        name: new Date(date).toLocaleDateString('en-IN', { weekday: 'short' }),
        sales: daySales
      };
    });

    return { totalSales, totalGST, invoiceCount, chartData };
  }, [invoices]);

  const cards = [
    { title: 'Total Sales', value: `₹${stats.totalSales.toLocaleString('en-IN')}`, icon: IndianRupee, color: 'text-green-600', bg: 'bg-green-50' },
    { title: 'Total GST Collected', value: `₹${stats.totalGST.toLocaleString('en-IN')}`, icon: TrendingUp, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { title: 'Total Invoices', value: stats.invoiceCount, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
    { title: 'Total Customers', value: customersCount, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className={`p-3 rounded-xl ${card.bg} ${card.color}`}>
              <card.icon size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">{card.title}</p>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Sales Performance (Last 7 Days)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <Tooltip 
                  cursor={{ fill: '#f3f4f6' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="sales" radius={[4, 4, 0, 0]}>
                  {stats.chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 6 ? '#4f46e5' : '#c7d2fe'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Recent Activity</h3>
          <div className="space-y-6">
            {invoices.length === 0 ? (
              <p className="text-gray-500 text-sm italic">No invoices generated yet.</p>
            ) : (
              invoices.slice(-5).reverse().map((inv) => (
                <div key={inv.id} className="flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                      <FileText size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">#{inv.invoiceNumber}</p>
                      <p className="text-xs text-gray-500">{new Date(inv.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-gray-900">₹{inv.totalAmount.toLocaleString('en-IN')}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
