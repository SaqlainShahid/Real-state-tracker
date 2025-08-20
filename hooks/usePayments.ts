import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Payment } from '@/types/database';

export function usePayments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPayments = async () => {
    try {
      console.log('Fetching payments...');
      const { data, error } = await supabase
        .from('payments')
        .select(`
          *,
          properties (
            property_name,
            location
          )
        `)
        .order('date', { ascending: false });

      if (error) {
        console.error('Supabase error fetching payments:', error);
        throw error;
      }
      console.log('Payments fetched successfully:', data?.length || 0);
      setPayments(data || []);
    } catch (error) {
      console.error('Error fetching payments:', error);
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const addPayment = async (payment: Omit<Payment, 'id' | 'user_id' | 'created_at'>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('payments')
        .insert([{ ...payment, user_id: user.id }])
        .select(`
          *,
          properties (
            property_name,
            location
          )
        `)
        .single();

      if (error) throw error;
      setPayments(prev => [data, ...prev]);
      return { data, error: null };
    } catch (error) {
      console.error('Error adding payment:', error);
      return { data: null, error };
    }
  };

  const deletePayment = async (id: string) => {
    try {
      const { error } = await supabase
        .from('payments')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setPayments(prev => prev.filter(p => p.id !== id));
      return { error: null };
    } catch (error) {
      console.error('Error deleting payment:', error);
      return { error };
    }
  };

  return {
    payments,
    loading,
    addPayment,
    deletePayment,
    refetch: fetchPayments,
  };
}