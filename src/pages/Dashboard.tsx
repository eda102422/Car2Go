import { useState, useEffect } from 'react';
import { User, Calendar, Car, CreditCard, MapPin } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Customer {
  id: string;
  full_name: string;
  email: string;
  phone_number: string;
  address: string | null;
  license_number: string | null;
}

interface Rental {
  id: string;
  start_date: string;
  end_date: string;
  total_amount: number;
  pickup_location: string;
  dropoff_location: string | null;
  status: string;
  created_at: string;
  vehicles: {
    brand: string;
    model: string;
    year: number;
    category: string;
  };
  payments: {
    payment_method: string;
    status: string;
  }[];
}

interface DashboardProps {
  onNavigate: (page: string) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [activeTab, setActiveTab] = useState<'profile' | 'rentals'>('rentals');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    phone_number: '',
    address: '',
    license_number: '',
  });
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchCustomerData();
      fetchRentals();
    }
  }, [user]);

  const fetchCustomerData = async () => {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .eq('user_id', user?.id)
      .maybeSingle();

    if (!error && data) {
      setCustomer(data);
      setFormData({
        full_name: data.full_name,
        phone_number: data.phone_number,
        address: data.address || '',
        license_number: data.license_number || '',
      });
    }
    setLoading(false);
  };

  const fetchRentals = async () => {
    const { data: customerData } = await supabase
      .from('customers')
      .select('id')
      .eq('user_id', user?.id)
      .maybeSingle();

    if (customerData) {
      const { data, error } = await supabase
        .from('rentals')
        .select(`
          *,
          vehicles (brand, model, year, category),
          payments (payment_method, status)
        `)
        .eq('customer_id', customerData.id)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setRentals(data as any);
      }
    }
  };

  const handleUpdateProfile = async () => {
    if (!customer) return;

    const { error } = await supabase
      .from('customers')
      .update({
        full_name: formData.full_name,
        phone_number: formData.phone_number,
        address: formData.address,
        license_number: formData.license_number,
        updated_at: new Date().toISOString(),
      })
      .eq('id', customer.id);

    if (!error) {
      setEditing(false);
      fetchCustomerData();
      alert('Profile updated successfully!');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'active':
        return 'bg-blue-100 text-blue-800';
      case 'confirmed':
        return 'bg-yellow-100 text-yellow-800';
      case 'pending':
        return 'bg-orange-100 text-orange-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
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
          <h1 className="text-3xl font-bold">Car2Go U-Drive</h1>
          <p className="text-gray-200 mt-2">Manage your profile and view your rental history</p>
        </div>

        <div className="bg-white rounded-b-lg shadow-2xl">
          <div className="border-b">
            <div className="flex">
              <button
                onClick={() => setActiveTab('rentals')}
                className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                  activeTab === 'rentals'
                    ? 'bg-gradient-to-r from-red-600 to-green-600 text-white'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Calendar className="inline mr-2" size={20} />
                My Rentals
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                  activeTab === 'profile'
                    ? 'bg-gradient-to-r from-red-600 to-green-600 text-white'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <User className="inline mr-2" size={20} />
                My Profile
              </button>
            </div>
          </div>

          <div className="p-8">
            {activeTab === 'rentals' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Rental History</h2>
                  <button
                    onClick={() => onNavigate('book')}
                    className="px-4 py-2 bg-gradient-to-r from-red-600 to-green-600 text-white rounded-lg hover:from-red-700 hover:to-green-700 transition-all"
                  >
                    Book New Rental
                  </button>
                </div>

                {rentals.length === 0 ? (
                  <div className="text-center py-12">
                    <Car size={64} className="mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600 text-lg">No rentals yet</p>
                    <button
                      onClick={() => onNavigate('book')}
                      className="mt-4 px-6 py-3 bg-gradient-to-r from-red-600 to-green-600 text-white rounded-lg hover:from-red-700 hover:to-green-700"
                    >
                      Book Your First Vehicle
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {rentals.map((rental) => (
                      <div
                        key={rental.id}
                        className="border-2 border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow"
                      >
                        <div className="flex flex-wrap justify-between items-start gap-4">
                          <div className="flex-1 min-w-[200px]">
                            <div className="flex items-center space-x-2 mb-2">
                              <Car className="text-red-600" size={24} />
                              <h3 className="text-xl font-bold text-gray-900">
                                {rental.vehicles.brand} {rental.vehicles.model} {rental.vehicles.year}
                              </h3>
                            </div>
                            <p className="text-gray-600 mb-1">
                              {rental.vehicles.category}
                            </p>
                            <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(rental.status)}`}>
                              {rental.status.toUpperCase()}
                            </span>
                          </div>

                          <div className="flex-1 min-w-[200px]">
                            <div className="flex items-start space-x-2 mb-3">
                              <MapPin className="text-green-600 mt-1" size={18} />
                              <div>
                                <p className="text-sm text-gray-600">Pickup</p>
                                <p className="font-semibold text-gray-900">{rental.pickup_location}</p>
                              </div>
                            </div>
                            <div className="flex items-start space-x-2">
                              <MapPin className="text-red-600 mt-1" size={18} />
                              <div>
                                <p className="text-sm text-gray-600">Drop-off</p>
                                <p className="font-semibold text-gray-900">
                                  {rental.dropoff_location || rental.pickup_location}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="flex-1 min-w-[200px]">
                            <div className="flex items-start space-x-2 mb-3">
                              <Calendar className="text-blue-600 mt-1" size={18} />
                              <div>
                                <p className="text-sm text-gray-600">Pickup Date</p>
                                <p className="font-semibold text-gray-900">
                                  {new Date(rental.start_date).toLocaleString()}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-start space-x-2">
                              <Calendar className="text-purple-600 mt-1" size={18} />
                              <div>
                                <p className="text-sm text-gray-600">Return Date</p>
                                <p className="font-semibold text-gray-900">
                                  {new Date(rental.end_date).toLocaleString()}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="flex-1 min-w-[200px] text-right">
                            <div className="flex items-center justify-end space-x-2 mb-2">
                              <CreditCard className="text-green-600" size={20} />
                              <p className="text-sm text-gray-600">Total Amount</p>
                            </div>
                            <p className="text-3xl font-bold text-red-600">
                              ₱{rental.total_amount.toLocaleString()}
                            </p>
                            {rental.payments.length > 0 && (
                              <p className="text-sm text-gray-600 mt-2">
                                Payment: {rental.payments[0].payment_method.replace('_', ' ').toUpperCase()}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'profile' && customer && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">My Profile</h2>
                  {!editing && (
                    <button
                      onClick={() => setEditing(true)}
                      className="px-4 py-2 bg-gradient-to-r from-red-600 to-green-600 text-white rounded-lg hover:from-red-700 hover:to-green-700"
                    >
                      Edit Profile
                    </button>
                  )}
                </div>

                <div className="max-w-2xl">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-gray-700 font-semibold mb-2">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={formData.full_name}
                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                        disabled={!editing}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent disabled:bg-gray-100"
                      />
                    </div>

                    <div>
                      <label className="block text-gray-700 font-semibold mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={customer.email}
                        disabled
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100"
                      />
                      <p className="text-sm text-gray-500 mt-1">Email cannot be changed</p>
                    </div>

                    <div>
                      <label className="block text-gray-700 font-semibold mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={formData.phone_number}
                        onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                        disabled={!editing}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent disabled:bg-gray-100"
                      />
                    </div>

                    <div>
                      <label className="block text-gray-700 font-semibold mb-2">
                        Address
                      </label>
                      <input
                        type="text"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        disabled={!editing}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent disabled:bg-gray-100"
                      />
                    </div>

                    <div>
                      <label className="block text-gray-700 font-semibold mb-2">
                        License Number
                      </label>
                      <input
                        type="text"
                        value={formData.license_number}
                        onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
                        disabled={!editing}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent disabled:bg-gray-100"
                      />
                    </div>

                    {editing && (
                      <div className="flex space-x-4 pt-4">
                        <button
                          onClick={handleUpdateProfile}
                          className="flex-1 px-6 py-3 bg-gradient-to-r from-red-600 to-green-600 text-white font-semibold rounded-lg hover:from-red-700 hover:to-green-700"
                        >
                          Save Changes
                        </button>
                        <button
                          onClick={() => {
                            setEditing(false);
                            setFormData({
                              full_name: customer.full_name,
                              phone_number: customer.phone_number,
                              address: customer.address || '',
                              license_number: customer.license_number || '',
                            });
                          }}
                          className="flex-1 px-6 py-3 bg-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-400"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
