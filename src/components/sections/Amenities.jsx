import { Armchair, Building2, Cable, Coffee, Printer, ShieldCheck, Sparkles, Users } from 'lucide-react';

export const AMENITIES = [
  { icon: Building2, title: 'Prestigious CBD address', text: 'A Singapore CBD location and registered business address.' },
  { icon: Users, title: 'Guest & meeting areas', text: 'Stylish guest welcoming areas, plus meeting rooms with Wi-Fi.' },
  { icon: Armchair, title: 'Ergonomic furniture', text: 'Worktables, executive chairs and mobile pedestals included.' },
  { icon: Cable, title: 'Pre-cabled offices', text: 'Renovated suites pre-cabled for phone & internet (CAT5e).' },
  { icon: Printer, title: 'Stationery & machines', text: 'Shared work areas with essential stationery and office machines.' },
  { icon: Coffee, title: 'Cosy pantry', text: 'Pantry areas with free drinks, plus restrooms with showers.' },
  { icon: ShieldCheck, title: '24/7 secure access', text: 'RFID access and CCTV surveillance, around the clock.' },
  { icon: Sparkles, title: 'Daily cleaning', text: 'Your office is cleaned every day, so you can focus on work.' },
];

export default function Amenities({ compact = false }) {
  return (
    <div className={`amenities ${compact ? 'amenities--compact' : ''}`}>
      {AMENITIES.map(({ icon: Icon, title, text }) => (
        <div className="amenity" key={title}>
          <span className="amenity__icon">
            <Icon size={22} />
          </span>
          <div>
            <h4>{title}</h4>
            {!compact && <p>{text}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}
