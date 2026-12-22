import { Outlet } from 'react-router';
import AnnouncementBar from './AnnouncementBar';
import Header from './Header';
import Footer from './Footer';
import CookieNotice from './CookieNotice';

export default function SiteLayout() {
  return (
    <div className="site">
      <AnnouncementBar />
      <Header />
      <main className="site__main">
        <Outlet />
      </main>
      <Footer />
      <CookieNotice />
    </div>
  );
}
