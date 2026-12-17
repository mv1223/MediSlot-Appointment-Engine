import { Link, NavLink } from 'react-router-dom';
import { CalendarCheck2, Stethoscope } from 'lucide-react';

export default function Navbar() {
  const linkClasses = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-teal-600 text-white shadow-sm'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
            <Stethoscope className="h-5 w-5" />
          </span>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900">MediSlot</span>
            <span className="hidden text-xs text-slate-500 sm:block">
              Multi-Hospital Appointment Engine
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-2">
          <NavLink to="/" end className={linkClasses}>
            Find Doctors
          </NavLink>
          <NavLink to="/my-appointments" className={linkClasses}>
            <CalendarCheck2 className="h-4 w-4" />
            My Appointments
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
