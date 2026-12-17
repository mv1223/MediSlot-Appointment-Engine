import { Link } from 'react-router-dom';
import { ArrowRight, Award, Building2, Clock, MapPin } from 'lucide-react';

const SPECIALIZATION_BADGES = {
  Cardiologist: 'bg-rose-50 text-rose-700 border-rose-200',
  Neurologist: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Orthopaedic: 'bg-amber-50 text-amber-700 border-amber-200',
  Dermatologist: 'bg-sky-50 text-sky-700 border-sky-200',
  Paediatrician: 'bg-violet-50 text-violet-700 border-violet-200',
  'General Physician': 'bg-teal-50 text-teal-700 border-teal-200',
};

function formatHour(hour) {
  const period = hour >= 12 && hour < 24 ? 'PM' : 'AM';
  const normalized = hour % 12 === 0 ? 12 : hour % 12;
  return `${normalized}:00 ${period}`;
}

export default function DoctorCard({ doctor }) {
  const hospital = doctor.hospitalId || {};
  const badgeClass =
    SPECIALIZATION_BADGES[doctor.specialization] ||
    'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${badgeClass}`}
          >
            {doctor.specialization}
          </span>
          <div className="text-right">
            <span className="text-xl font-bold text-slate-900">₹{doctor.consultationFee}</span>
            <span className="block text-[11px] font-medium text-slate-500">Consultation</span>
          </div>
        </div>

        <h3 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
          {doctor.name}
        </h3>

        <div className="mt-3.5 space-y-2 text-sm text-slate-600">
          <div className="flex items-center gap-2 font-medium text-slate-700">
            <Building2 className="h-4 w-4 shrink-0 text-teal-600" />
            <span>{hospital.name || 'Hospital'}</span>
          </div>
          {hospital.location && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
              <span>{hospital.location}</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{doctor.experienceYears} years experience</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0 text-slate-400" />
            <span>
              {formatHour(doctor.startHour)} – {formatHour(doctor.endHour)} ({doctor.slotDurationMins}{' '}
              min slots)
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 border-t border-slate-100 pt-4">
        <Link
          to={`/book/${doctor._id}`}
          state={{ doctor }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
        >
          Book Appointment
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
