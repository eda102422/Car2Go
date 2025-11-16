import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Database {
  public: {
    Tables: {
      customers: {
        Row: {
          id: string;
          user_id: string;
          full_name: string;
          email: string;
          phone_number: string;
          license_number: string | null;
          address: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['customers']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['customers']['Insert']>;
      };
      vehicles: {
        Row: {
          id: string;
          brand: string;
          model: string;
          year: number;
          plate_number: string;
          category: string;
          daily_rate: number;
          seats: number;
          transmission: string;
          image_url: string | null;
          status: string;
          location: string;
          created_at: string;
        };
      };
      rentals: {
        Row: {
          id: string;
          customer_id: string;
          vehicle_id: string;
          start_date: string;
          end_date: string;
          total_amount: number;
          pickup_location: string;
          dropoff_location: string | null;
          status: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['rentals']['Row'], 'id' | 'created_at'>;
      };
      payments: {
        Row: {
          id: string;
          rental_id: string;
          amount: number;
          payment_method: string;
          payment_date: string;
          transaction_id: string | null;
          status: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['payments']['Row'], 'id' | 'created_at' | 'payment_date'>;
      };
    };
  };
}
