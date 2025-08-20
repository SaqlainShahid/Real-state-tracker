export interface Property {
  id: string;
  user_id: string;
  property_name: string;
  location: string;
  purchase_price: number;
  rent_income: number;
  emi_amount: number;
  date_of_purchase: string;
  notes?: string;
  created_at: string;
}

export interface Payment {
  id: string;
  property_id: string;
  user_id: string;
  amount: number;
  date: string;
  type: 'rent' | 'emi';
  created_at: string;
}

export interface Reminder {
  id: string;
  property_id: string;
  user_id: string;
  due_date: string;
  type: 'rent' | 'emi';
  status: 'pending' | 'completed';
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  name?: string;
}