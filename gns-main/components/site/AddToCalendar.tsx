import { CalendarPlus } from 'lucide-react';
import { googleCalendarUrl, type CalInput } from '@/lib/calendar';

export default function AddToCalendar({ event, className = '' }: { event: CalInput; className?: string }) {
  return (
    <a
      href={googleCalendarUrl(event)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Add “${event.title}” to Google Calendar`}
      className={`inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-blue hover:underline ${className}`}
    >
      <CalendarPlus size={15} /> Add to calendar
    </a>
  );
}
