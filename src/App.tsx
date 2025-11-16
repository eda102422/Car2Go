import { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { Navigation } from './components/Navigation';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { SignUp } from './pages/SignUp';
import { BookRental } from './pages/BookRental';
import { CompleteBooking } from './pages/CompleteBooking';
import { Dashboard } from './pages/Dashboard';

type Page = 'home' | 'login' | 'signup' | 'book' | 'complete-booking' | 'dashboard';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | undefined>();
  const [bookingData, setBookingData] = useState<any>(null);

  const handleNavigate = (page: string, data?: any) => {
    if (page === 'book' && data) {
      setSelectedVehicleId(data);
    } else if (page === 'complete-booking' && data) {
      setBookingData(data);
    }
    setCurrentPage(page as Page);
    window.scrollTo(0, 0);
  };

  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-100">
        {currentPage !== 'login' && currentPage !== 'signup' && (
          <Navigation currentPage={currentPage} onNavigate={handleNavigate} />
        )}

        {currentPage === 'home' && <Home onNavigate={handleNavigate} />}
        {currentPage === 'login' && <Login onNavigate={handleNavigate} />}
        {currentPage === 'signup' && <SignUp onNavigate={handleNavigate} />}
        {currentPage === 'book' && (
          <BookRental selectedVehicleId={selectedVehicleId} onNavigate={handleNavigate} />
        )}
        {currentPage === 'complete-booking' && (
          <CompleteBooking bookingData={bookingData} onNavigate={handleNavigate} />
        )}
        {currentPage === 'dashboard' && <Dashboard onNavigate={handleNavigate} />}
      </div>
    </AuthProvider>
  );
}

export default App;
