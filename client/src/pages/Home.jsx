import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CalendarClock,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { fetchDoctors, fetchHospitals } from '../api/api';
import DoctorCard from '../components/DoctorCard';

const SPECIALIZATIONS = [
  'All',
  'Cardiologist',
  'Dermatologist',
  'Orthopaedic',
  'Neurologist',
  'Paediatrician',
  'General Physician',
];

export default function Home() {
  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [selectedHospital, setSelectedHospital] = useState('all');
  const [selectedSpecialization, setSelectedSpecialization] = useState('All');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    fetchHospitals()
      .then(setHospitals)
      .catch(() => {
        // Hospital dropdown gracefully falls back if API is down; main error shows below
      });
  }, []);

  const loadDoctors = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchDoctors({
        hospitalId: selectedHospital,
        specialization: selectedSpecialization,
        search: debouncedSearch,
      });
      setDoctors(data);
    } catch (err) {
      setError(err.message || 'Unable to load doctors. Please ensure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedHospital, selectedSpecialization, debouncedSearch]);

  const handleResetFilters = () => {
    setSelectedHospital('all');
    setSelectedSpecialization('All');
    setSearchInput('');
    setDebouncedSearch('');
  };

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B2545] via-[#133B5C] to-[#0052A3] px-6 py-10 text-white shadow-lg sm:px-10 sm:py-12">
        <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-sky-100 backdrop-blur">
              <ShieldCheck className="h-4 w-4 text-emerald-300" />
              Verified Hospital Network • Atomic Slot Locking
            </div>
            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Find &amp; Book Trusted Specialists Across Leading Hospitals
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-sky-100 sm:text-base">
              Search verified doctors across partner hospitals, compare consultation fees, and lock
              your 30-minute clinic slot with strict zero-double-booking protection.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:shrink-0">
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
              <Building2 className="h-4 w-4 text-sky-200" />
              <div className="mt-1.5 font-display text-xl font-bold">{hospitals.length || 3}</div>
              <div className="text-[11px] font-medium text-sky-200">Hospitals</div>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
              <Users className="h-4 w-4 text-sky-200" />
              <div className="mt-1.5 font-display text-xl font-bold">10+</div>
              <div className="text-[11px] font-medium text-sky-200">Specialists</div>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
              <CalendarClock className="h-4 w-4 text-emerald-300" />
              <div className="mt-1.5 font-display text-xl font-bold">30m</div>
              <div className="text-[11px] font-medium text-sky-200">Live Slots</div>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-5">
            <label
              htmlFor="hospital-filter"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              <Building2 className="h-3.5 w-3.5 text-[#0066CC]" />
              Select Hospital
            </label>
            <select
              id="hospital-filter"
              value={selectedHospital}
              onChange={(e) => setSelectedHospital(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-medium text-[#0F172A] focus:border-[#0066CC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066CC]/20"
            >
              <option value="all">All Partner Hospitals</option>
              {hospitals.map((hospital) => (
                <option key={hospital._id} value={hospital._id}>
                  {hospital.name} ({hospital.location})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-7">
            <label
              htmlFor="doctor-search"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              <Search className="h-3.5 w-3.5 text-[#0066CC]" />
              Search Doctor by Name
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="doctor-search"
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search e.g. Dr. Arvind, Ananya, Siddharth..."
                className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0066CC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066CC]/20"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4">
          <div className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Filter by Medical Specialty
          </div>
          <div className="flex flex-wrap gap-2">
            {SPECIALIZATIONS.map((spec) => {
              const active = selectedSpecialization === spec;
              return (
                <button
                  key={spec}
                  type="button"
                  onClick={() => setSelectedSpecialization(spec)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-[#0066CC] text-white shadow-sm'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#0066CC]/40 hover:bg-[#EFF6FF] hover:text-[#0066CC]'
                  }`}
                >
                  {spec}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#0B2545]">
            {loading
              ? 'Finding specialists...'
              : `${doctors.length} Verified Doctor${doctors.length === 1 ? '' : 's'} Available`}
          </h2>
          {(selectedHospital !== 'all' || selectedSpecialization !== 'All' || searchInput) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-semibold text-[#0066CC] hover:text-[#0052A3] hover:underline"
            >
              Clear all filters
            </button>
          )}
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-slate-500">
            <Loader2 className="h-8 w-8 animate-spin text-[#0066CC]" />
            <p className="mt-3 text-sm font-medium">Loading specialists...</p>
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-800 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-rose-600" />
              <div>
                <h3 className="text-sm font-bold">Failed to load doctors</h3>
                <p className="mt-0.5 text-sm text-rose-700">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={loadDoctors}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {!loading && !error && doctors.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <p className="text-sm font-semibold text-[#0F172A]">
              No doctors match your selected filters.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try clearing the hospital, specialty, or search filter.
            </p>
          </div>
        )}

        {!loading && !error && doctors.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => (
              <DoctorCard key={doctor._id} doctor={doctor} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
