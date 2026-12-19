import { Link } from 'react-router-dom';
import { ArrowRight, Award, BadgeCheck, Building2, Clock, MapPin } from 'lucide-react';

const SPECIALIZATION_STYLES = {
  Cardiologist: {
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    avatar: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  Neurologist: {
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    avatar: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  Orthopaedic: {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    avatar: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  Dermatologist: {
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    avatar: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  Paediatrician: {
    badge: 'bg-violet-50 text-violet-700 border-violet-200',
    avatar: 'bg-violet-50 text-violet-700 border-violet-200',
  },
  'General Physician': {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    avatar: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
};

function formatHour(hour) {
  const period = hour >= 12 && hour < 24 ? 'PM' : 'AM';
  const normalized = hour % 12 === 0 ? 12 : hour % 12;
  return `${normalized}:00 ${period}`;
}

function getInitials(name = '') {
  const parts = name
    .replace(/^Dr\.?\s+/i, '')
    .trim()
    .split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export default function DoctorCard({ doctor }) {
  const hospital = doctor.hospitalId || {};
  const style = SPECIALIZATION_STYLES[doctor.specialization] || {
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    avatar: 'bg-blue-50 text-[#0066CC] border-blue-200',
  };

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0066CC]/40 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border font-display text-base font-bold ${style.avatar}`}
            >
              {getInitials(doctor.name)}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-display text-base font-bold text-[#0F172A] group-hover:text-[#0066CC] transition-colors">
                  {doctor.name}
                </h3>
                <BadgeCheck
                  className="h-4 w-4 shrink-0 text-[#0066CC]"
                  title="Verified Specialist"
                />
              </div>
              <span
                className={`mt-1 inline-flex items-center rounded-md border px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}
              >
                {doctor.specialization}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-2 rounded-xl bg-slate-50/80 p-3.5 text-xs text-slate-600 border border-slate-100">
          <div className="flex items-center gap-2 font-semibold text-[#0B2545]">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-[#0066CC]" />
            <span>{hospital.name || 'Partner Hospital'}</span>
          </div>
          {hospital.location && (
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>{hospital.location}</span>
            </div>
          )}
          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200/70">
            <div className="flex items-center gap-1.5">
              <Award className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>{doctor.experienceYears} yrs exp.</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>
                {formatHour(doctor.startHour)} – {formatHour(doctor.endHour)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div>
          <span className="block text-[11px] font-medium uppercase tracking-wide text-slate-400">
            Consultation Fee
          </span>
          <span className="font-display text-lg font-extrabold text-[#0B2545]">
            ₹{doctor.consultationFee}
          </span>
        </div>

        <Link
          to={`/book/${doctor._id}`}
          state={{ doctor }}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0066CC] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0052A3] focus:outline-none focus:ring-2 focus:ring-[#0066CC] focus:ring-offset-2"
        >
          Book Appointment
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
