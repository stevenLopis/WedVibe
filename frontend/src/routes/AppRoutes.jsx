import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from './ProtectedRoute';
import AdminRoute from './AdminRoute';

import Home from '../pages/Home';
import Register from '../pages/Register';
import Login from '../pages/Login';
import ForgotPassword from '../pages/ForgotPassword';
import VerifyEmail from '../pages/VerifyEmail';
import ProfileSetup from '../pages/ProfileSetup';
import Dashboard from '../pages/Dashboard';
import BrowseProfiles from '../pages/BrowseProfiles';
import RecommendedMatches from '../pages/RecommendedMatches';
import ProfileDetails from '../pages/ProfileDetails';
import MyProfile from '../pages/MyProfile';
import EditProfile from '../pages/EditProfile';
import InterestsReceived from '../pages/InterestsReceived';
import InterestsSent from '../pages/InterestsSent';
import MyMatches from '../pages/MyMatches';
import Shortlist from '../pages/Shortlist';
import Messages from '../pages/Messages';
import Notifications from '../pages/Notifications';
import MembershipPlans from '../pages/MembershipPlans';
import Checkout from '../pages/Checkout';
import AccountSettings from '../pages/AccountSettings';
import ContactUs from '../pages/ContactUs';
import AboutUs from '../pages/AboutUs';
import PrivacyPolicy from '../pages/PrivacyPolicy';
import Terms from '../pages/Terms';
import AdminLogin from '../pages/admin/AdminLogin';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminUsers from '../pages/admin/AdminUsers';
import AdminReports from '../pages/admin/AdminReports';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public & Marketing Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/browse" element={<BrowseProfiles />} />
        <Route path="/profiles/:id" element={<ProfileDetails />} />
        <Route path="/membership" element={<MembershipPlans />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<Terms />} />
      </Route>

      {/* Protected Member Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/profile-setup" element={<ProfileSetup />} />
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/recommended" element={<RecommendedMatches />} />
          <Route path="/my-profile" element={<MyProfile />} />
          <Route path="/edit-profile" element={<EditProfile />} />
          <Route path="/interests-received" element={<InterestsReceived />} />
          <Route path="/interests-sent" element={<InterestsSent />} />
          <Route path="/matches" element={<MyMatches />} />
          <Route path="/shortlist" element={<Shortlist />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/settings" element={<AccountSettings />} />
        </Route>
      </Route>

      {/* Admin Portal Routes */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/reports" element={<AdminReports />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
