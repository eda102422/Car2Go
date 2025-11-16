import { useState, useEffect } from 'react';
import { Search, Car } from 'lucide-react';
import { supabase } from '../lib/supabase';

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
  status: string;
}

interface HomeProps {
  onNavigate: (page: string, vehicleId?: string) => void;
}

export function Home({ onNavigate }: HomeProps) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [pickupLocation, setPickupLocation] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .eq('status', 'available')
      .limit(6);

    if (!error && data) {
      setVehicles(data);
    }
    setLoading(false);
  };

  const handleSearch = () => {
    if (pickupLocation && pickupDate && returnDate) {
      onNavigate('book', undefined);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-red-950 to-black">
      <div className="relative h-[500px] flex items-center justify-center text-white">
        <div className="absolute inset-0 bg-black/50"></div>
        <div className="relative z-10 text-center max-w-4xl mx-auto px-4">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-red-500 to-green-500 bg-clip-text text-transparent">
            Car2Go U-Drive
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-gray-200">
            Find Your Perfect Ride
          </p>
          <p className="text-lg text-gray-300 mb-12">
            Choose from our premium collection of vehicles for any occasion
          </p>

          <div className="bg-white rounded-lg shadow-2xl p-6 max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-1">
                <label className="block text-gray-700 text-sm font-semibold mb-2 text-left">
                  Pickup Location
                </label>
                <select
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-gray-900"
                >
                  <option value="">Select location</option>
                  <option value="Davao City Branch">Davao City Branch</option>
                  <option value="Bajada">Bajada</option>
                </select>
              </div>

              <div className="md:col-span-1">
                <label className="block text-gray-700 text-sm font-semibold mb-2 text-left">
                  Pickup Date
                </label>
                <input
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-gray-900"
                />
              </div>

              <div className="md:col-span-1">
                <label className="block text-gray-700 text-sm font-semibold mb-2 text-left">
                  Return Date
                </label>
                <input
                  type="date"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-gray-900"
                />
              </div>

              <div className="md:col-span-1 flex items-end">
                <button
                  onClick={handleSearch}
                  className="w-full px-6 py-3 bg-gradient-to-r from-red-600 to-green-600 text-white font-semibold rounded-lg hover:from-red-700 hover:to-green-700 transition-all duration-200 flex items-center justify-center space-x-2"
                >
                  <Search size={20} />
                  <span>Search Vehicles</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-white mb-8 text-center">
          Featured Vehicles
        </h2>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-green-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {vehicles.map((vehicle) => (
              <div
                key={vehicle.id}
                className="bg-gradient-to-br from-green-600 via-yellow-600 to-red-600 rounded-lg overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2"
              >
                <div className="h-48 bg-gray-800 flex items-center justify-center">
                  {vehicle.image_url ? (
                    <img
                      src={vehicle.image_url}
                      alt={`${vehicle.brand} ${vehicle.model}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Car size={64} className="text-gray-600" />
                  )}
                </div>
                <div className="p-6 bg-white">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {vehicle.brand} {vehicle.model} {vehicle.year}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {vehicle.category} • {vehicle.seats} Seats • {vehicle.transmission}
                  </p>
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-red-600">
                      ₱{vehicle.daily_rate.toLocaleString()}/day
                    </span>
                    <button
                      onClick={() => onNavigate('book', vehicle.id)}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
