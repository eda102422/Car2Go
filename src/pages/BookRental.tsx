import { useState, useEffect } from 'react';
import { Car, Calendar, MapPin } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Vehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  category: string;
  daily_rate: number;
  seats: number;
  transmission: string;
  image_url: string | null;
  location: string;
}

interface BookRentalProps {
  selectedVehicleId?: string;
  onNavigate: (page: string, data?: any) => void;
}

export function BookRental({ selectedVehicleId, onNavigate }: BookRentalProps) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [pickupLocation, setPickupLocation] = useState('Davao City Branch');
  const [dropoffLocation, setDropoffLocation] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [returnTime, setReturnTime] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchVehicles();
  }, []);

  useEffect(() => {
    if (selectedVehicleId && vehicles.length > 0) {
      const vehicle = vehicles.find(v => v.id === selectedVehicleId);
      if (vehicle) {
        setSelectedVehicle(vehicle);
      }
    }
  }, [selectedVehicleId, vehicles]);

  const fetchVehicles = async () => {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .eq('status', 'available');

    if (!error && data) {
      setVehicles(data);
    }
    setLoading(false);
  };

  const calculateDays = () => {
    if (!pickupDate || !returnDate) return 0;
    const start = new Date(pickupDate);
    const end = new Date(returnDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays || 1;
  };

  const calculateTotal = () => {
    if (!selectedVehicle) return 0;
    const days = calculateDays();
    const insuranceFee = 500;
    const serviceFee = 200;
    return (selectedVehicle.daily_rate * days) + insuranceFee + serviceFee;
  };

  const handleProceedToBooking = () => {
    if (!user) {
      onNavigate('login');
      return;
    }

    if (!selectedVehicle || !pickupLocation || !pickupDate || !pickupTime || !returnDate || !returnTime) {
      alert('Please fill in all required fields');
      return;
    }

    onNavigate('complete-booking', {
      vehicle: selectedVehicle,
      pickupLocation,
      dropoffLocation: dropoffLocation || pickupLocation,
      pickupDateTime: `${pickupDate} ${pickupTime}`,
      returnDateTime: `${returnDate} ${returnTime}`,
      days: calculateDays(),
      total: calculateTotal(),
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black flex justify-center items-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="bg-red-900 text-white py-6 px-8 rounded-t-lg">
          <button
            onClick={() => onNavigate('home')}
            className="mb-4 px-4 py-2 bg-black/30 hover:bg-black/50 rounded transition-colors"
          >
            ← Back to Home
          </button>
          <h1 className="text-3xl font-bold">Find Your Perfect Ride</h1>
          <p className="text-gray-200 mt-2">Choose from our premium collection of vehicles for any occasion</p>
        </div>

        <div className="bg-white rounded-b-lg shadow-2xl p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Available Vehicles</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {vehicles.map((vehicle) => (
                  <div
                    key={vehicle.id}
                    className={`rounded-lg overflow-hidden shadow-lg cursor-pointer transition-all duration-300 ${
                      selectedVehicle?.id === vehicle.id
                        ? 'ring-4 ring-green-600 transform scale-105'
                        : 'hover:shadow-xl'
                    }`}
                    onClick={() => setSelectedVehicle(vehicle)}
                  >
                    <div className="bg-gradient-to-br from-green-600 via-yellow-600 to-red-600 p-0.5">
                      <div className="bg-white">
                        <div className="h-40 bg-gray-800 flex items-center justify-center">
                          {vehicle.image_url ? (
                            <img
                              src={vehicle.image_url}
                              alt={`${vehicle.brand} ${vehicle.model}`}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Car size={48} className="text-gray-600" />
                          )}
                        </div>
                        <div className="p-4">
                          <h3 className="text-lg font-bold text-gray-900">
                            {vehicle.brand} {vehicle.model} {vehicle.year}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            {vehicle.category} • {vehicle.seats} Seats • {vehicle.transmission}
                          </p>
                          <p className="text-xl font-bold text-red-600 mt-2">
                            ₱{vehicle.daily_rate.toLocaleString()}/day
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="bg-gray-50 rounded-lg p-6 sticky top-4">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Rental Details</h2>

                {selectedVehicle && (
                  <div className="mb-6 p-4 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg">
                    <h3 className="font-bold text-lg mb-1">Selected Vehicle</h3>
                    <p className="text-white/90">{selectedVehicle.brand} {selectedVehicle.model} {selectedVehicle.year}</p>
                    <p className="text-2xl font-bold mt-2">₱{selectedVehicle.daily_rate.toLocaleString()}/day</p>
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2 flex items-center">
                      <MapPin size={18} className="mr-2" />
                      Pickup Location
                    </label>
                    <select
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    >
                      <option value="Davao City Branch">Davao City Branch</option>
                      <option value="Bajada">Bajada</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-700 font-semibold mb-2 flex items-center">
                      <MapPin size={18} className="mr-2" />
                      Drop-off Location
                    </label>
                    <select
                      value={dropoffLocation}
                      onChange={(e) => setDropoffLocation(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    >
                      <option value="">Same as pickup</option>
                      <option value="Davao City Branch">Davao City Branch</option>
                      <option value="Bajada">Bajada</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-700 font-semibold mb-2 flex items-center">
                      <Calendar size={18} className="mr-2" />
                      Pickup Date & Time
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="date"
                        value={pickupDate}
                        onChange={(e) => setPickupDate(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      />
                      <input
                        type="time"
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-700 font-semibold mb-2 flex items-center">
                      <Calendar size={18} className="mr-2" />
                      Return Date & Time
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="date"
                        value={returnDate}
                        onChange={(e) => setReturnDate(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      />
                      <input
                        type="time"
                        value={returnTime}
                        onChange={(e) => setReturnTime(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  {selectedVehicle && pickupDate && returnDate && (
                    <div className="mt-6 p-4 bg-yellow-50 border-2 border-yellow-600 rounded-lg">
                      <h3 className="font-bold text-gray-900 mb-2 flex items-center">
                        <span className="text-2xl mr-2">💰</span>
                        Cost Summary
                      </h3>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Daily Rate:</span>
                          <span>₱{selectedVehicle.daily_rate.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Number of Days:</span>
                          <span>{calculateDays()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Insurance Fee:</span>
                          <span>₱500</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Service Fee:</span>
                          <span>₱200</span>
                        </div>
                        <div className="border-t-2 border-yellow-600 pt-2 mt-2 flex justify-between font-bold text-lg text-red-600">
                          <span>Total Amount:</span>
                          <span>₱{calculateTotal().toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={handleProceedToBooking}
                    disabled={!selectedVehicle || !pickupDate || !returnDate}
                    className="w-full mt-4 py-3 bg-gradient-to-r from-red-600 to-green-600 text-white font-semibold rounded-lg hover:from-red-700 hover:to-green-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {user ? 'Confirm Booking' : 'Login to Book'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
