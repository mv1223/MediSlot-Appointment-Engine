import { CheckCircle2, Lock, Sun, Sunrise, Sunset } from 'lucide-react';

function formatTime(date) {
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const period = hours >= 12 ? 'PM' : 'AM';
  const normalized = hours % 12 === 0 ? 12 : hours % 12;
  return `${normalized}:${minutes} ${period}`;
}

/**
 * Generates 30-minute slots from startHour to endHour grouped by Morning, Afternoon, and Evening
 * (matching clinical appointment portals like Practo, Apollo 24|7, and Zocdoc).
 * Green = Available, Grey/disabled = Booked, Muted = Past.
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
            className="h-16 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
          />
        ))}
      </div>
    );
  }

  const [year, month, day] = selectedDate.split('-').map(Number);
  const now = new Date();
  const startTotalMins = startHour * 60;
  const endTotalMins = endHour * 60;

  const sections = {
    morning: { title: 'Morning', icon: Sunrise, slots: [] },
    afternoon: { title: 'Afternoon', icon: Sun, slots: [] },
    evening: { title: 'Evening', icon: Sunset, slots: [] },
  };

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

    const slot = {
      key: `${startH}:${startM}`,
      startTime,
      endTime,
      startLabel: formatTime(startTime),
      label: `${formatTime(startTime)} – ${formatTime(endTime)}`,
      isBooked,
      isPast,
    };

    if (startH < 12) {
      sections.morning.slots.push(slot);
    } else if (startH < 16) {
      sections.afternoon.slots.push(slot);
    } else {
      sections.evening.slots.push(slot);
    }
  }

  return (
    <div className="space-y-6">
      {Object.entries(sections).map(([key, section]) => {
        if (section.slots.length === 0) return null;
        const Icon = section.icon;
        const availableCount = section.slots.filter((s) => !s.isBooked && !s.isPast).length;

        return (
          <div key={key} className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-[#0066CC]" />
                <h3 className="font-display text-sm font-bold text-[#0B2545]">{section.title}</h3>
              </div>
              <span className="text-xs font-medium text-slate-500">
                {availableCount} {availableCount === 1 ? 'slot' : 'slots'} available
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {section.slots.map((slot) => {
                if (slot.isBooked) {
                  return (
                    <button
                      key={slot.key}
                      type="button"
                      disabled
                      className="flex flex-col items-start justify-between rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-left text-slate-400 cursor-not-allowed"
                    >
                      <span className="text-xs font-semibold line-through">{slot.startLabel}</span>
                      <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                        <Lock className="h-3 w-3" />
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
                      className="flex flex-col items-start justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-left text-slate-400 cursor-not-allowed opacity-70"
                    >
                      <span className="text-xs font-semibold">{slot.startLabel}</span>
                      <span className="mt-1 text-[11px] font-medium text-slate-400">Past</span>
                    </button>
                  );
                }

                return (
                  <button
                    key={slot.key}
                    type="button"
                    onClick={() => onSelectSlot(slot)}
                    className="flex flex-col items-start justify-between rounded-xl border border-emerald-300 bg-emerald-50/70 px-3.5 py-2.5 text-left text-emerald-950 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#0066CC] hover:bg-[#EFF6FF] hover:text-[#0B2545] focus:outline-none focus:ring-2 focus:ring-[#0066CC]"
                  >
                    <span className="text-xs font-bold">{slot.startLabel}</span>
                    <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#059669]">
                      <CheckCircle2 className="h-3 w-3" />
                      Available
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
