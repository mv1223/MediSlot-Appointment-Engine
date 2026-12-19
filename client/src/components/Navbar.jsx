import { Link, NavLink } from 'react-router-dom';
import { CalendarCheck2, ShieldCheck, Stethoscope } from 'lucide-react';

export default function Navbar() {
  const linkClasses = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-all ${
      isActive
        ? 'bg-[#0066CC] text-white shadow-sm'
        : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B2545]'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B2545] to-[#0066CC] text-white shadow-sm">
            <Stethoscope className="h-5 w-5" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-xl font-extrabold tracking-tight text-[#0B2545]">
                Medi<span className="text-[#0066CC]">Slot</span>
              </span>
              <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-700 md:inline-flex items-center gap-1">
                <ShieldCheck className="h-3 w-3" />
                Verified Portal
              </span>
            </div>
            <span className="hidden text-xs font-medium text-slate-500 sm:block">
              Multi-Hospital Doctor Appointment Engine
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2">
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
