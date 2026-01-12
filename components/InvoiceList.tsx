
import React, { useState, useEffect } from 'react';
import { FileDown, Search, Eye, ExternalLink } from 'lucide-react';
import { Invoice, Customer, User } from '../types';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const InvoiceList: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const inv = JSON.parse(localStorage.getItem('gst_invoices') || '[]');
    const cust = JSON.parse(localStorage.getItem('gst_customers') || '[]');
    setInvoices(inv);
    setCustomers(cust);
  }, []);

  const getCustomerName = (id: string) => customers.find(c => c.id === id)?.name || 'Unknown';

  const downloadPDF = (invoice: Invoice) => {
    const doc = new jsPDF() as any;
    const customer = customers.find(c => c.id === invoice.customerId);
    const businessUser: User = JSON.parse(localStorage.getItem('gst_user') || '{}');
    const products = JSON.parse(localStorage.getItem('gst_products') || '[]');

    // --- PDF Header & Logo ---
    // Business Logo Placeholder (Stylized Circle with Initial)
    doc.setFillColor(79, 70, 229); // Indigo-600
    doc.circle(25, 22, 10, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text((businessUser.businessName || 'G').charAt(0).toUpperCase(), 25, 24, { align: 'center' });

    // Business Name & Info
    doc.setFontSize(20);
    doc.setTextColor(79, 70, 229);
    doc.text(businessUser.businessName || 'GST BILLING PRO', 40, 22);
    
    doc.setFontSize(9);
    doc.setTextColor(100);
    doc.setFont('helvetica', 'normal');
    doc.text(businessUser.businessAddress || 'Business Address', 40, 28);
    doc.text(`GSTIN: ${businessUser.businessGSTIN || 'NOT-PROVIDED'}`, 40, 33);

    // Invoice Header Info (Top Right)
    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.setFont('helvetica', 'bold');
    doc.text('TAX INVOICE', 160, 20);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`No: ${invoice.invoiceNumber}`, 160, 28);
    doc.text(`Date: ${new Date(invoice.date).toLocaleDateString()}`, 160, 33);

    // Horizontal line separator
    doc.setDrawColor(240);
    doc.line(14, 42, 196, 42);
    
    // --- Bill To Section ---
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(50);
    doc.text('BILL TO:', 14, 52);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(0);
    doc.text(customer?.name || 'Customer Name', 14, 58);
    doc.setTextColor(100);
    doc.text(customer?.address || 'Address', 14, 63);
    doc.text(`Email: ${customer?.email || 'N/A'}`, 14, 68);
    doc.text(`Phone: ${customer?.phone || ''}`, 14, 73);
    doc.text(`GSTIN: ${customer?.gstin || 'N/A'}`, 14, 78);

    // --- Items Table ---
    const tableData = invoice.items.map(item => {
      const p = products.find((prod: any) => prod.id === item.productId);
      return [
        p?.name || 'Product',
        p?.hsnCode || 'N/A',
        item.quantity,
        `Rs. ${item.price.toFixed(2)}`,
        `${item.gstRate}%`,
        `Rs. ${item.taxableAmount.toFixed(2)}`,
        `Rs. ${item.gstAmount.toFixed(2)}`
      ];
    });

    doc.autoTable({
      startY: 85,
      head: [['Product', 'HSN', 'Qty', 'Rate', 'GST %', 'Taxable', 'GST Amt']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229], fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      margin: { top: 85 }
    });

    const finalY = (doc as any).lastAutoTable.finalY;

    // --- Totals Section ---
    const startX = 135;
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Total Taxable Value:', startX, finalY + 12);
    doc.setTextColor(0);
    doc.text(`Rs. ${invoice.totalTaxable.toFixed(2)}`, 190, finalY + 12, { align: 'right' });

    if (invoice.totalIGST > 0) {
      doc.setTextColor(100);
      doc.text('IGST:', startX, finalY + 18);
      doc.setTextColor(0);
      doc.text(`Rs. ${invoice.totalIGST.toFixed(2)}`, 190, finalY + 18, { align: 'right' });
    } else {
      doc.setTextColor(100);
      doc.text('CGST:', startX, finalY + 18);
      doc.setTextColor(0);
      doc.text(`Rs. ${invoice.totalCGST.toFixed(2)}`, 190, finalY + 18, { align: 'right' });
      doc.setTextColor(100);
      doc.text('SGST:', startX, finalY + 24);
      doc.setTextColor(0);
      doc.text(`Rs. ${invoice.totalSGST.toFixed(2)}`, 190, finalY + 24, { align: 'right' });
    }

    // Grand Total Box
    doc.setFillColor(249, 250, 251);
    doc.rect(startX - 5, finalY + 28, 65, 12, 'F');
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(79, 70, 229);
    doc.text('Grand Total:', startX, finalY + 36);
    doc.text(`Rs. ${invoice.totalAmount.toFixed(2)}`, 190, finalY + 36, { align: 'right' });

    // --- Footer & Thank You Note ---
    const pageHeight = doc.internal.pageSize.height;
    
    // Bottom Border
    doc.setDrawColor(79, 70, 229);
    doc.setLineWidth(1);
    doc.line(14, pageHeight - 25, 196, pageHeight - 25);

    // Thank You Note
    doc.setFontSize(11);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100);
    doc.text('Thank you for your business!', 105, pageHeight - 18, { align: 'center' });
    
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text('This is a computer-generated invoice and does not require a signature.', 105, pageHeight - 12, { align: 'center' });

    doc.save(`${invoice.invoiceNumber}.pdf`);
  };

  const filtered = invoices.filter(inv => 
    inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    getCustomerName(inv.customerId).toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-fadeIn">
      <div className="mb-8 max-w-md relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Search by invoice # or customer..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm"
        />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Invoice #</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Customer</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Amount</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-gray-500 italic">
                  No invoices found matching your criteria.
                </td>
              </tr>
            ) : (
              filtered.reverse().map((invoice) => (
                <tr key={invoice.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-6 py-4">
                    <span className="font-bold text-indigo-600">#{invoice.invoiceNumber}</span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-sm">
                    {new Date(invoice.date).toLocaleDateString()}
                  </td>
                  <td className="