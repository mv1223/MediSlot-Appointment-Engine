import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Building2,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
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
      <section className="rounded-3xl bg-gradient-to-br from-teal-700 via-teal-600 to-cyan-700 px-6 py-10 text-white shadow-lg sm:px-10">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold tracking-wide backdrop-blur">
            <ShieldCheck className="h-4 w-4" />
            Verified Specialists • Strict Zero-Double-Booking Protection
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Book Specialist Doctor Appointments Across Top Hospitals
          </h1>
          <p className="mt-3 text-sm text-teal-50 sm:text-base">
            Filter doctors by hospital or specialty, view live 30-minute consultation slots, and
            lock your visit instantly.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-5">
            <label
              htmlFor="hospital-filter"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              <Building2 className="h-3.5 w-3.5 text-teal-600" />
              Hospital
            </label>
            <select
              id="hospital-filter"
              value={selectedHospital}
              onChange={(e) => setSelectedHospital(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              <option value="all">All Hospitals</option>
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
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              <Search className="h-3.5 w-3.5 text-teal-600" />
              Search by Doctor Name
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="doctor-search"
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search e.g. Dr. Arvind, Priya..."
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>
          </div>
        </div>

        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Specialization
          </div>
          <div className="flex flex-wrap gap-2">
            {SPECIALIZATIONS.map((spec) => {
              const active = selectedSpecialization === spec;
              return (
                <button
                  key={spec}
                  type="button"
                  onClick={() => setSelectedSpecialization(spec)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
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
          <h2 className="text-lg font-bold text-slate-900">
            {loading ? 'Searching doctors...' : `${doctors.length} Doctor${doctors.length === 1 ? '' : 's'} Available`}
          </h2>
          {(selectedHospital !== 'all' || selectedSpecialization !== 'All' || searchInput) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800 hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-slate-500">
            <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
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
            <p className="text-sm font-semibold text-slate-700">
              No doctors match your selected filters.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try clearing the hospital, specialization, or search filter.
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
