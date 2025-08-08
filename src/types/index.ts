export interface Expense {
  id: string;
  userId: string;
  amount: number;
  date: string;
  category: string;
  description: string;
  createdAt: Date;
}

export interface Category {
  id: string;
  userId: string;
  name: string;
  createdAt: Date;
}

export interface User {
  uid: string;
  email: string | null;
}