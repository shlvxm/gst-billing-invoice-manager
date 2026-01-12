
export enum GSTType {
  INTRA_STATE = 'INTRA_STATE',
  INTER_STATE = 'INTER_STATE'
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  gstin?: string;
}

export interface Product {
  id: string;
  name: string;
  hsnCode: string;
  price: number;
  gstRate: number; // percentage, e.g., 18
  imageUrl?: string; // base64 encoded image or URL
}

export interface InvoiceItem {
  productId: string;
  quantity: number;
  price: number;
  gstRate: number;
  taxableAmount: number;
  gstAmount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  customerId: string;
  items: InvoiceItem[];
  gstType: GSTType;
  totalTaxable: number;
  totalCGST: number;
  totalSGST: number;
  totalIGST: number;
  totalAmount: number;
}

export interface User {
  email: string;
  businessName: string;
  businessAddress: string;
  businessGSTIN: string;
}
