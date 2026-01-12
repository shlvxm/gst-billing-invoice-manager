
import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, Search, Send, User, ChevronDown, Check, Mail } from 'lucide-react';
import { Customer, Product, Invoice, InvoiceItem, GSTType } from '../types';

interface InvoiceGeneratorProps {
  onComplete: () => void;
}

const InvoiceGenerator: React.FC<InvoiceGeneratorProps> = ({ onComplete }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [gstType, setGstType] = useState<GSTType>(GSTType.INTRA_STATE);
  const [invoiceItems, setInvoiceItems] = useState<Partial<InvoiceItem>[]>([]);
  const [invoiceNumber, setInvoiceNumber] = useState('');

  useEffect(() => {
    const c = JSON.parse(localStorage.getItem('gst_customers') || '[]');
    const p = JSON.parse(localStorage.getItem('gst_products') || '[]');
    const invoices = JSON.parse(localStorage.getItem('gst_invoices') || '[]');
    setCustomers(c);
    setProducts(p);
    
    // Auto-gen invoice number
    const count = invoices.length + 1;
    const year = new Date().getFullYear().toString().slice(-2);
    setInvoiceNumber(`INV-${year}-${count.toString().padStart(4, '0')}`);
  }, []);

  const selectedCustomer = useMemo(() => 
    customers.find(c => c.id === selectedCustomerId), 
  [customers, selectedCustomerId]);

  const totals = useMemo(() => {
    let totalTaxable = 0;
    let totalGST = 0;

    invoiceItems.forEach(item => {
      if (item.taxableAmount) totalTaxable += item.taxableAmount;
      if (item.gstAmount) totalGST += item.gstAmount;
    });

    const isIntra = gstType === GSTType.INTRA_STATE;
    return {
      taxable: totalTaxable,
      cgst: isIntra ? totalGST / 2 : 0,
      sgst: isIntra ? totalGST / 2 : 0,
      igst: !isIntra ? totalGST : 0,
      grandTotal: totalTaxable + totalGST
    };
  }, [invoiceItems, gstType]);

  const addItem = () => {
    setInvoiceItems([...invoiceItems, { productId: '', quantity: 1, price: 0, gstRate: 0, taxableAmount: 0, gstAmount: 0 }]);
  };

  const updateItem = (index: number, updates: Partial<InvoiceItem>) => {
    const newItems = [...invoiceItems];
    const current = { ...newItems[index], ...updates };
    
    if (updates.productId) {
      const p = products.find(prod => prod.id === updates.productId);
      if (p) {
        current.price = p.price;
        current.gstRate = p.gstRate;
      }
    }

    if (current.price !== undefined && current.quantity !== undefined && current.gstRate !== undefined) {
      current.taxableAmount = current.price * current.quantity;
      current.gstAmount = (current.taxableAmount * current.gstRate) / 100;
    }

    newItems[index] = current;
    setInvoiceItems(newItems);
  };

  const removeItem = (index: number) => {
    setInvoiceItems(invoiceItems.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    if (!selectedCustomerId || invoiceItems.length === 0) {
      alert('Please select a customer and add at least one product.');
      return;
    }

    const newInvoice: Invoice = {
      id: crypto.randomUUID(),
      invoiceNumber,
      date: new Date().toISOString(),
      customerId: selectedCustomerId,
      items: invoiceItems as InvoiceItem[],
      gstType,
      totalTaxable: totals.taxable,
      totalCGST: totals.cgst,
      totalSGST: totals.sgst,
      totalIGST: totals.igst,
      totalAmount: totals.grandTotal
    };

    const existing = JSON.parse(localStorage.getItem('gst_invoices') || '[]');
    localStorage.setItem('gst_invoices', JSON.stringify([...existing, newInvoice]));
    onComplete();
  };

  return (
    <div className="max-w-5xl mx-auto animate-fadeIn space-y-8 pb-12">
      {/* Top Bar - Header Info */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Invoice Number</label>
          <input 
            value={invoiceNumber} 
            onChange={(e) => setInvoiceNumber(e.target.value)}
            className="text-2xl font-bold text-indigo-900 outline-none w-full bg-indigo-50/50 px-3 py-1 rounded"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Invoice Date</label>
          <div className="text-xl font-semibold text-gray-700 bg-gray-50 px-3 py-1 rounded">
            {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Supply Type</label>
          <div className="flex bg-gray-100 p-1 rounded-lg">
            <button 
              onClick={() => setGstType(GSTType.INTRA_STATE)}
              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${gstType === GSTType.INTRA_STATE ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Intra-State (CGST+SGST)
            </button>
            <button 
              onClick={() => setGstType(GSTType.INTER_STATE)}
              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${gstType === GSTType.INTER_STATE ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Inter-State (IGST)
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Customer Selection */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <User size={20} className="text-indigo-600" />
              Bill To
            </h3>
            <div className="relative mb-6">
              <select 
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 pr-10 outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select Customer...</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
            </div>

            {selectedCustomer ? (
              <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100 space-y-3">
                <div className="flex justify-between gap-4">
                  <div className="flex-1">
                    <p className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Contact</p>
                    <p className="text-sm font-semibold text-indigo-900">{selectedCustomer.phone}</p>
                    <p className="text-xs text-indigo-700/70">{selectedCustomer.email}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-indigo-400 uppercase tracking-wider text-right">GSTIN</p>
                    <p className="text-sm font-semibold text-indigo-900 uppercase text-right">{selectedCustomer.gstin || 'N/A'}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Address</p>
                  <p className="text-sm text-indigo-900 leading-relaxed">{selectedCustomer.address}</p>
                </div>
              </div>
            ) : (
              <div className="h-40 flex items-center justify-center border-2 border-dashed border-gray-100 rounded-2xl text-gray-400 text-sm italic px-6 text-center">
                Select a customer from the dropdown to see billing details
              </div>
            )}
          </div>

          <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-6 rounded-2xl shadow-xl text-white">
            <h4 className="text-sm font-bold uppercase tracking-widest mb-6 opacity-80">Invoice Summary</h4>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span>Total Taxable</span>
                <span className="font-semibold">₹{totals.taxable.toLocaleString('en-IN')}</span>
              </div>
              {gstType === GSTType.INTRA_STATE ? (
                <>
                  <div className="flex justify-between items-center text-sm">
                    <span>CGST</span>
                    <span className="font-semibold">₹{totals.cgst.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span>SGST</span>
                    <span className="font-semibold">₹{totals.sgst.toLocaleString('en-IN')}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between items-center text-sm">
                  <span>IGST</span>
                  <span className="font-semibold">₹{totals.igst.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="pt-4 border-t border-indigo-500/30 mt-4">
                <div className="flex justify-between items-center text-xl font-bold">
                  <span>Grand Total</span>
                  <span>₹{totals.grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
            <button 
              onClick={handleSave}
              className="w-full mt-8 bg-white text-indigo-700 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-50 transition-all shadow-lg shadow-black/20"
            >
              <Send size={18} />
              Save & Generate PDF
            </button>
          </div>
        </div>

        {/* Product Items */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-800">Invoice Particulars</h3>
              <button 
                onClick={addItem}
                className="text-indigo-600 hover:bg-indigo-50 px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-all"
              >
                <Plus size={18} /> Add Item
              </button>
            </div>

            <div className="space-y-4">
              {invoiceItems.length === 0 ? (
                <div className="py-12 text-center border-2 border-dashed border-gray-50 rounded-2xl">
                  <p className="text-gray-400 text-sm">No items added yet. Click "Add Item" to begin.</p>
                </div>
              ) : (
                invoiceItems.map((item, index) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 flex flex-wrap lg:flex-nowrap gap-4 items-end animate-scaleUp">
                    <div className="flex-1 min-w-[200px]">
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Product</label>
                      <select 
                        value={item.productId}
                        onChange={(e) => updateItem(index, { productId: e.target.value })}
                        className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 outline-none text-sm font-medium"
                      >
                        <option value="">Select Item...</option>
                        {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.gstRate}%)</option>)}
                      </select>
                    </div>
                    <div className="w-24">
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Qty</label>
                      <input 
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, { quantity: parseInt(e.target.value) || 0 })}
                        className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 outline-none text-sm text-center"
                      />
                    </div>
                    <div className="w-32">
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Rate (₹)</label>
                      <input 
                        type="number"
                        value={item.price}
                        onChange={(e) => updateItem(index, { price: parseFloat(e.target.value) || 0 })}
                        className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 outline-none text-sm font-semibold"
                      />
                    </div>
                    <div className="w-32 hidden md:block">
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Total</label>
                      <div className="px-3 py-2 text-sm font-bold text-gray-900">
                        ₹{((item.taxableAmount || 0) + (item.gstAmount || 0)).toLocaleString('en-IN')}
                      </div>
                    </div>
                    <button 
                      onClick={() => removeItem(index)}
                      className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceGenerator;
