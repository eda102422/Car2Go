import { useState } from 'react';
import { CreditCard, Calendar, MapPin, Car } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface BookingData {
  vehicle: {
    id: string;
    brand: string;
    model: string;
    year: number;
    daily_rate: number;
    image_url: string | null;
  };
  pickupLocation: string;
  dropoffLocation: string;
  pickupDateTime: string;
  returnDateTime: string;
  days: number;
  total: number;
}

interface CompleteBookingProps {
  bookingData: BookingData | null;
  onNavigate: (page: string) => void;
}

export function CompleteBooking({ bookingData, onNavigate }: CompleteBookingProps) {
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [paymentDate, setPaymentDate] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const { user } = useAuth();

  if (!bookingData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">No Booking Data</h2>
          <p className="text-gray-600 mb-6">Please select a vehicle and fill in the rental details first.</p>
          <button
            onClick={() => onNavigate('book')}
            className="px-6 py-3 bg-gradient-to-r from-red-600 to-green-600 text-white font-semibold rounded-lg hover:from-red-700 hover:to-green-700"
          >
            Go to Book Rental
          </button>
        </div>
      </div>
    );
  }

  const handleConfirmBooking = async () => {
    if (!user) {
      setError('Please login to complete booking');
      return;
    }

    if (!paymentDate) {
      setError('Please select payment date');
      return;
    }

    setProcessing(true);
    setError('');

    try {
      const { data: customerData } = await supabase
        .from('customers')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!customerData) {
        setError('Customer profile not found');
        setProcessing(false);
        return;
      }

      const { data: rentalData, error: rentalError } = await supabase
        .from('rentals')
        .insert({
          customer_id: customerData.id,
          vehicle_id: bookingData.vehicle.id,
          start_date: bookingData.pickupDateTime,
          end_date: bookingData.returnDateTime,
          total_amount: bookingData.total,
          pickup_location: bookingData.pickupLocation,
          dropoff_location: bookingData.dropoffLocation,
          status: 'pending',
        })
        .select()
        .single();

      if (rentalError) throw rentalError;

      const { error: paymentError } = await supabase
        .from('payments')
        .insert({
          rental_id: rentalData.id,
          amount: bookingData.total,
          payment_method: paymentMethod,
          status: 'completed',
        });

      if (paymentError) throw paymentError;

      await supabase
        .from('vehicles')
        .update({ status: 'rented' })
        .eq('id', bookingData.vehicle.id);

      alert('Booking confirmed successfully!');
      onNavigate('dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to complete booking');
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="bg-red-900 text-white py-6 px-8 rounded-t-lg">
          <button
            onClick={() => onNavigate('book')}
            className="mb-4 px-4 py-2 bg-black/30 hover:bg-black/50 rounded transition-colors"
          >
            ← Back to Rental
          </button>
          <h1 className="text-3xl font-bold">Complete Your Booking</h1>
        </div>

        <div className="bg-white rounded-b-lg shadow-2xl p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <div className="bg-gradient-to-br from-red-900 to-red-950 text-white rounded-lg p-6 mb-6">
                <h2 className="text-xl font-bold mb-4 flex items-center">
                  <Car className="mr-2" />
                  Selected Vehicle
                </h2>
                <div className="flex items-center space-x-4">
                  {bookingData.vehicle.image_url && (
                    <img
                      src={bookingData.vehicle.image_url}
                      alt={`${bookingData.vehicle.brand} ${bookingData.vehicle.model}`}
                      className="w-24 h-24 object-cover rounded"
                    />
                  )}
                  <div>
                    <h3 className="text-2xl font-bold">
                      {bookingData.vehicle.brand} {bookingData.vehicle.model} {bookingData.vehicle.year}
                    </h3>
                    <p className="text-3xl font-bold text-yellow-400 mt-2">
                      ₱{bookingData.vehicle.daily_rate.toLocaleString()}/day
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <MapPin className="mr-2" />
                  Rental Details
                </h2>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-600">Pickup Location</p>
                    <p className="font-semibold text-gray-900">{bookingData.pickupLocation}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Drop-off Location</p>
                    <p className="font-semibold text-gray-900">{bookingData.dropoffLocation}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Pickup Date & Time</p>
                      <p className="font-semibold text-gray-900">{bookingData.pickupDateTime}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Return Date & Time</p>
                      <p className="font-semibold text-gray-900">{bookingData.returnDateTime}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 border-2 border-yellow-600 rounded-lg p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <span className="text-2xl mr-2">💰</span>
                  Cost Summary
                </h2>
                <div className="space-y-2">
                  <div className="flex justify-between text-gray-700">
                    <span>Daily Rate:</span>
                    <span>₱{bookingData.vehicle.daily_rate.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-gray-700">
                    <span>Number of Days:</span>
                    <span>{bookingData.days}</span>
                  </div>
                  <div className="flex justify-between text-gray-700">
                    <span>Insurance Fee:</span>
                    <span>₱500</span>
                  </div>
                  <div className="flex justify-between text-gray-700">
                    <span>Service Fee:</span>
                    <span>₱200</span>
                  </div>
                  <div className="border-t-2 border-yellow-600 pt-3 mt-3 flex justify-between font-bold text-2xl text-red-600">
                    <span>Total Amount:</span>
                    <span>₱{bookingData.total.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="bg-gray-50 rounded-lg p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <CreditCard className="mr-2" />
                  Payment Information
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">
                      Payment Method
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    >
                      <option value="credit_card">Credit Card</option>
                      <option value="debit_card">Debit Card</option>
                      <option value="online_wallet">Online Wallet</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-700 font-semibold mb-2 flex items-center">
                      <Calendar className="mr-2" size={18} />
                      Payment Date
                    </label>
                    <input
                      type="date"
                      value={paymentDate}
                      onChange={(e) => setPaymentDate(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    />
                  </div>

                  <button
                    onClick={handleConfirmBooking}
                    disabled={processing || !paymentDate}
                    className="w-full mt-6 py-4 bg-gradient-to-r from-red-600 to-green-600 text-white text-lg font-semibold rounded-lg hover:from-red-700 hover:to-green-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {processing ? 'Processing...' : 'Confirm Booking'}
                  </button>

                  <p className="text-sm text-gray-600 text-center mt-4">
                    By confirming, you agree to our terms and conditions
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
