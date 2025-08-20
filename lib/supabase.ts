import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = 'https://yikksvubomoinunxkyed.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlpa2tzdnVib21vaW51bnhreWVkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU2NjI3NDYsImV4cCI6MjA3MTIzODc0Nn0.wFmlvfi0qGGqq3JjvP1DlZaW_GMzdQvtbFALMaF0HKg';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Test connection
(async () => {
  try {
    const { error } = await supabase.from('properties').select('count', { count: 'exact', head: true });
    if (error) {
      console.error('Supabase connection test failed:', error);
    } else {
      console.log('Supabase connection test successful');
    }
  } catch (error) {
    console.error('Supabase connection error:', error);
  }
})();