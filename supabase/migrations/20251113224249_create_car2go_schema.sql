/*
  # Car2Go U-Drive Database Schema

  ## Overview
  Creates the complete database structure for the Car2Go U-Drive online booking system,
  including customer management, vehicle inventory, rental bookings, payments, insurance, and maintenance tracking.

  ## Tables Created

  1. **customers**
     - id (uuid, primary key)
     - user_id (uuid, references auth.users) - Links to Supabase Auth
     - full_name (text)
     - email (text)
     - phone_number (text)
     - license_number (text)
     - address (text)
     - created_at (timestamptz)
     - updated_at (timestamptz)

  2. **vehicles**
     - id (uuid, primary key)
     - brand (text)
     - model (text)
     - year (integer)
     - plate_number (text, unique)
     - category (text) - e.g., Sedan, SUV, Van
     - daily_rate (decimal)
     - seats (integer)
     - transmission (text) - Manual or Automatic
     - image_url (text)
     - status (text) - available, rented, maintenance
     - location (text)
     - created_at (timestamptz)

  3. **insurance**
     - id (uuid, primary key)
     - vehicle_id (uuid, references vehicles)
     - policy_number (text)
     - coverage_type (text)
     - premium (decimal)
     - start_date (date)
     - end_date (date)
     - created_at (timestamptz)

  4. **rentals**
     - id (uuid, primary key)
     - customer_id (uuid, references customers)
     - vehicle_id (uuid, references vehicles)
     - start_date (timestamptz)
     - end_date (timestamptz)
     - total_amount (decimal)
     - pickup_location (text)
     - dropoff_location (text)
     - status (text) - pending, confirmed, active, completed, cancelled
     - created_at (timestamptz)

  5. **payments**
     - id (uuid, primary key)
     - rental_id (uuid, references rentals)
     - amount (decimal)
     - payment_method (text) - credit_card, debit_card, online_wallet
     - payment_date (timestamptz)
     - transaction_id (text)
     - status (text) - pending, completed, failed
     - created_at (timestamptz)

  6. **maintenance**
     - id (uuid, primary key)
     - vehicle_id (uuid, references vehicles)
     - service_type (text)
     - service_date (date)
     - cost (decimal)
     - description (text)
     - created_at (timestamptz)

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Customers can only view/edit their own data
  - Vehicle and rental data has appropriate read/write policies
  - Admin operations require service role
*/

-- Create customers table
CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone_number text NOT NULL,
  license_number text,
  address text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create vehicles table
CREATE TABLE IF NOT EXISTS vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand text NOT NULL,
  model text NOT NULL,
  year integer NOT NULL,
  plate_number text UNIQUE NOT NULL,
  category text NOT NULL,
  daily_rate decimal(10,2) NOT NULL,
  seats integer NOT NULL DEFAULT 4,
  transmission text NOT NULL DEFAULT 'Manual',
  image_url text,
  status text NOT NULL DEFAULT 'available',
  location text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create insurance table
CREATE TABLE IF NOT EXISTS insurance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id uuid REFERENCES vehicles(id) ON DELETE CASCADE,
  policy_number text UNIQUE NOT NULL,
  coverage_type text NOT NULL,
  premium decimal(10,2) NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create rentals table
CREATE TABLE IF NOT EXISTS rentals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE,
  vehicle_id uuid REFERENCES vehicles(id) ON DELETE CASCADE,
  start_date timestamptz NOT NULL,
  end_date timestamptz NOT NULL,
  total_amount decimal(10,2) NOT NULL,
  pickup_location text NOT NULL,
  dropoff_location text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

-- Create payments table
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rental_id uuid REFERENCES rentals(id) ON DELETE CASCADE,
  amount decimal(10,2) NOT NULL,
  payment_method text NOT NULL,
  payment_date timestamptz DEFAULT now(),
  transaction_id text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

-- Create maintenance table
CREATE TABLE IF NOT EXISTS maintenance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id uuid REFERENCES vehicles(id) ON DELETE CASCADE,
  service_type text NOT NULL,
  service_date date NOT NULL,
  cost decimal(10,2) NOT NULL,
  description text,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance ENABLE ROW LEVEL SECURITY;
ALTER TABLE rentals ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance ENABLE ROW LEVEL SECURITY;

-- Customers policies
CREATE POLICY "Users can view own customer profile"
  ON customers FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own customer profile"
  ON customers FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert own customer profile"
  ON customers FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Vehicles policies (public read, admin write)
CREATE POLICY "Anyone can view available vehicles"
  ON vehicles FOR SELECT
  TO authenticated
  USING (true);

-- Insurance policies (admin only for now)
CREATE POLICY "Authenticated users can view insurance"
  ON insurance FOR SELECT
  TO authenticated
  USING (true);

-- Rentals policies
CREATE POLICY "Users can view own rentals"
  ON rentals FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = rentals.customer_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create own rentals"
  ON rentals FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM customers
      WHERE customers.id = rentals.customer_id
      AND customers.user_id = auth.uid()
    )
  );

-- Payments policies
CREATE POLICY "Users can view own payments"
  ON payments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM rentals
      JOIN customers ON customers.id = rentals.customer_id
      WHERE rentals.id = payments.rental_id
      AND customers.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create payments for own rentals"
  ON payments FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM rentals
      JOIN customers ON customers.id = rentals.customer_id
      WHERE rentals.id = payments.rental_id
      AND customers.user_id = auth.uid()
    )
  );

-- Maintenance policies (read only for authenticated users)
CREATE POLICY "Authenticated users can view maintenance records"
  ON maintenance FOR SELECT
  TO authenticated
  USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_customers_user_id ON customers(user_id);
CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);
CREATE INDEX IF NOT EXISTS idx_vehicles_status ON vehicles(status);
CREATE INDEX IF NOT EXISTS idx_vehicles_category ON vehicles(category);
CREATE INDEX IF NOT EXISTS idx_rentals_customer_id ON rentals(customer_id);
CREATE INDEX IF NOT EXISTS idx_rentals_vehicle_id ON rentals(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_rentals_status ON rentals(status);
CREATE INDEX IF NOT EXISTS idx_payments_rental_id ON payments(rental_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_vehicle_id ON maintenance(vehicle_id);
