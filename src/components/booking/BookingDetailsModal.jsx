import { CalendarDays, Clock, DoorOpen, FileText, User } from 'lucide-react';
import Modal from '../ui/Modal';
import { cancelBooking, useStore } from '../../services/store';
import { formatDate, formatTimeRange } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

export default function BookingDetailsModal({ booking, onClose, canCancel = true }) {
  const rooms = useStore((s) => s.rooms);
  const users = useStore((s) => s.users);
  const toast = useToast();
  const room = rooms.find((r) => r.id === booking.roomId);
  const owner = users.find((u) => u.id === booking.userId);
  const upcoming = new Date(booking.end) > new Date();

  const cancel = async () => {
    if (!confirm('Cancel this booking?')) return;
    if (!(await cancelBooking(booking.id))) return;
    toast('Booking cancelled.');
    onClose();
  };

  return (
    <Modal
      title="Booking details"
      onClose={onClose}
      footer={
        canCancel &&
        upcoming && (
          <button className="btn btn--danger" onClick={cancel}>
            Cancel booking
          </button>
        )
      }
    >
      <ul className="details-list">
        <li>
          <DoorOpen size={18} /> {room?.name ?? 'Removed room'}
        </li>
        <li>
          <CalendarDays size={18} /> {formatDate(booking.start)}
        </li>
        <li>
          <Clock size={18} /> {formatTimeRange(booking.start, booking.end)}
        </li>
        <li>
          <User size={18} /> {owner ? `${owner.name}${owner.company ? ` · ${owner.company}` : ''}${owner.suite ? ` · Suite ${owner.suite}` : ''}` : 'Developer / unknown'}
        </li>
        {booking.title && (
          <li>
            <FileText size={18} /> {booking.title}
          </li>
        )}
      </ul>
    </Modal>
  );
}
