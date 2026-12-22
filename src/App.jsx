import { Route, Routes } from 'react-router';
import SiteLayout from './components/layout/SiteLayout';
import RequireRole from './components/RequireRole';
import ScrollToTop from './components/ScrollToTop';
import DevPreviewBanner from './components/DevPreviewBanner';

import Home from './pages/Home';
import About from './pages/About';
import Workstations from './pages/Workstations';
import WorkstationDetail from './pages/WorkstationDetail';
import Gallery from './pages/Gallery';
import Pricing from './pages/Pricing';
import BookTour from './pages/BookTour';
import Login from './pages/Login';
import Register from './pages/Register';
import Legal from './pages/Legal';
import NotFound from './pages/NotFound';

import DashboardLayout from './pages/dashboard/DashboardLayout';
import Overview from './pages/dashboard/Overview';
import BookRoom from './pages/dashboard/BookRoom';
import MyBookings from './pages/dashboard/MyBookings';
import AdminBookings from './pages/dashboard/admin/AdminBookings';
import Users from './pages/dashboard/admin/Users';
import Suites from './pages/dashboard/admin/Suites';
import Rooms from './pages/dashboard/admin/Rooms';
import Content from './pages/dashboard/admin/Content';
import Enquiries from './pages/dashboard/admin/Enquiries';
import DevTools from './pages/dashboard/DevTools';
import SiteImages from './pages/dashboard/site/SiteImages';

export default function App() {
  return (
    <>
      <ScrollToTop />
      <DevPreviewBanner />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<Home />} />
          {/* Paths mirror the old WordPress URLs so existing links & SEO keep working. */}
          <Route path="fitted-offices" element={<About />} />
          <Route path="workstations" element={<Workstations />} />
          <Route path="workstations/:slug" element={<WorkstationDetail />} />
          <Route path="gallery" element={<Gallery />} />
          <Route path="pricing-and-availability" element={<Pricing />} />
          <Route path="book-a-tour" element={<BookTour />} />
          <Route path="privacy-policy" element={<Legal kind="privacy" />} />
          <Route path="terms-and-conditions" element={<Legal kind="terms" />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route
          path="dashboard"
          element={
            <RequireRole>
              <DashboardLayout />
            </RequireRole>
          }
        >
          <Route index element={<Overview />} />
          <Route path="book" element={<RequireRole perm="book"><BookRoom /></RequireRole>} />
          <Route path="bookings" element={<RequireRole perm="book"><MyBookings /></RequireRole>} />
          <Route path="admin/bookings" element={<RequireRole perm="manage"><AdminBookings /></RequireRole>} />
          <Route path="admin/users" element={<RequireRole perm="manage"><Users /></RequireRole>} />
          <Route path="admin/suites" element={<RequireRole perm="manage"><Suites /></RequireRole>} />
          <Route path="admin/rooms" element={<RequireRole perm="manage"><Rooms /></RequireRole>} />
          <Route path="admin/content" element={<RequireRole perm="editContent"><Content /></RequireRole>} />
          <Route path="site/images" element={<RequireRole perm="editMedia"><SiteImages /></RequireRole>} />
          <Route path="admin/enquiries" element={<RequireRole perm="manage"><Enquiries /></RequireRole>} />
          <Route path="dev" element={<RequireRole perm="devTools" real><DevTools /></RequireRole>} />
        </Route>
      </Routes>
    </>
  );
}
