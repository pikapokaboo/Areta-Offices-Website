import { useState } from 'react';
import { Megaphone, X } from 'lucide-react';
import { useStore } from '../../services/store';

export default function AnnouncementBar() {
  const announcement = useStore((s) => s.content.announcement);
  const [dismissedText, setDismissedText] = useState(() => sessionStorage.getItem('areta-announcement-dismissed'));

  // A new message reappears even if the old one was dismissed.
  if (!announcement.enabled || !announcement.text || dismissedText === announcement.text) return null;

  const dismiss = () => {
    sessionStorage.setItem('areta-announcement-dismissed', announcement.text);
    setDismissedText(announcement.text);
  };

  return (
    <div className="announcement">
      <div className="container announcement__inner">
        <Megaphone size={16} className="announcement__icon" aria-hidden />
        <p>{announcement.text}</p>
        <button className="icon-btn" onClick={dismiss} aria-label="Dismiss announcement">
          <X size={18} />
        </button>
      </div>
    </div>
  );
}
