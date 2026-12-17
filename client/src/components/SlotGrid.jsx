import { CheckCircle2, Lock } from 'lucide-react';

function formatTime(date) {
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const period = hours >= 12 ? 'PM' : 'AM';
  const normalized = hours % 12 === 0 ? 12 : hours % 12;
  return `${normalized}:${minutes} ${period}`;
}

/**
 * Generates 30-minute (or slotDurationMins) slots from startHour to endHour.
 * Green = Available, Grey/disabled = Booked, Muted = Past (for today).
 */
export default function SlotGrid({
  startHour,
  endHour,
  slotDurationMins = 30,
  selectedDate,
  appointments,
  loading,
  onSelectSlot,
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {Array.from({ length: 12 }).map((_, idx) => (
          <div
            key={idx}
            className="h-20 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
          />
        ))}
      </div>
    );
  }

  const [year, month, day] = selectedDate.split('-').map(Number);
  const now = new Date();
  const startTotalMins = startHour * 60;
  const endTotalMins = endHour * 60;

  const slots = [];
  for (let mins = startTotalMins; mins + slotDurationMins <= endTotalMins; mins += slotDurationMins) {
    const startH = Math.floor(mins / 60);
    const startM = mins % 60;
    const endMins = mins + slotDurationMins;
    const endH = Math.floor(endMins / 60);
    const endM = endMins % 60;

    const startTime = new Date(year, month - 1, day, startH, startM, 0, 0);
    const endTime = new Date(year, month - 1, day, endH, endM, 0, 0);

    const isBooked = appointments.some((appt) => {
      if (appt.status !== 'confirmed') return false;
      const bookedStart = new Date(appt.startTime);
      const bookedEnd = new Date(appt.endTime);
      return bookedStart < endTime && bookedEnd > startTime;
    });

    const isPast = startTime <= now;

    slots.push({
      key: `${startH}:${startM}`,
      startTime,
      endTime,
      label: `${formatTime(startTime)} – ${formatTime(endTime)}`,
      isBooked,
      isPast,
    });
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {slots.map((slot) => {
        if (slot.isBooked) {
          return (
            <button
              key={slot.key}
              type="button"
              disabled
              className="flex flex-col items-start justify-between rounded-xl border border-slate-200 bg-slate-100 p-3.5 text-left text-slate-400 cursor-not-allowed"
            >
              <span className="text-sm font-semibold">{slot.label}</span>
              <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Lock className="h-3.5 w-3.5" />
                Booked
              </span>
            </button>
          );
        }

        if (slot.isPast) {
          return (
            <button
              key={slot.key}
              type="button"
              disabled
              className="flex flex-col items-start justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-left text-slate-400 cursor-not-allowed opacity-75"
            >
              <span className="text-sm font-semibold">{slot.label}</span>
              <span className="mt-2 text-xs font-medium text-slate-400">Unavailable (Past)</span>
            </button>
          );
        }

        return (
          <button
            key={slot.key}
            type="button"
            onClick={() => onSelectSlot(slot)}
            className="flex flex-col items-start justify-between rounded-xl border border-emerald-300 bg-emerald-50 p-3.5 text-left text-emerald-900 shadow-sm transition-all hover:border-emerald-500 hover:bg-emerald-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <span className="text-sm font-semibold">{slot.label}</span>
            <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Available
            </span>
          </button>
        );
      })}
    </div>
  );
}
