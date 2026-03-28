import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import PrivateRoute from './components/common/PrivateRoute';
import AdminRoute from './components/common/AdminRoute';
import PageTransition from './components/common/PageTransition';
import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import EditProfile from './pages/EditProfile';
import Explore from './pages/Explore';
import ProfileView from './pages/ProfileView';
import Casting from './pages/Casting';
import Events from './pages/Events';
import Blog from './pages/Blog';
import AdminDashboard from './pages/AdminDashboard';
import AdminRegister from './pages/AdminRegister';
import Agencies from './pages/Agencies';
import AgencyRegister from './pages/AgencyRegister';
import AgencyProfile from './pages/AgencyProfile';
import AgencyDashboard from './pages/AgencyDashboard';
import './App.css';

const Layout = () => {
  const location = useLocation();
  const isHome   = location.pathname === '/';
  return (
    <>
      <Navbar />
      <main className={isHome ? '' : 'main-content'}>
        <PageTransition>
          <Routes>
            <Route path="/"             element={<Home />} />
            <Route path="/register"     element={<Register />} />
            <Route path="/login"        element={<Login />} />
            <Route path="/explore"      element={<Explore />} />
            <Route path="/profile/:id"  element={<ProfileView />} />
            <Route path="/casting"      element={<Casting />} />
            <Route path="/events"       element={<Events />} />
            <Route path="/blog"         element={<Blog />} />
            <Route path="/dashboard"    element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/profile/edit" element={<PrivateRoute><EditProfile /></PrivateRoute>} />
            <Route path="/agencies"          element={<Agencies />} />
            <Route path="/agency/register"    element={<PrivateRoute><AgencyRegister /></PrivateRoute>} />
            <Route path="/agency/dashboard"   element={<PrivateRoute><AgencyDashboard /></PrivateRoute>} />
            <Route path="/agency/:id"         element={<AgencyProfile />} />
            <Route path="/admin-register" element={<AdminRegister />} />
            <Route path="/admin"        element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          </Routes>
        </PageTransition>
      </main>
      <Footer />
      <Toaster position="top-right" />
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Layout />
      </Router>
    </AuthProvider>
  );
}

export default App;
