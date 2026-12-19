import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  MapPin,
  Search,
  XCircle,
} from 'lucide-react';
import { cancelAppointment, fetchPatientAppointments } from '../api/api';

function formatAppointmentWindow(startIso, endIso) {
  const start = new Date(startIso);
  const end = new Date(endIso);

  const dateStr = start.toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const timeOpts = { hour: 'numeric', minute: '2-digit' };
  const startStr = start.toLocaleTimeString(undefined, timeOpts);
  const endStr = end.toLocaleTimeString(undefined, timeOpts);

  return { dateStr, timeRange: `${startStr} – ${endStr}` };
}

export default function MyAppointments() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPhone = searchParams.get('phone') || '';

  const [phoneInput, setPhoneInput] = useState(initialPhone);
  const [searchedPhone, setSearchedPhone] = useState(initialPhone);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [confirmingId, setConfirmingId] = useState('');
  const [cancellingId, setCancellingId] = useState('');
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const performSearch = useCallback(async (phone) => {
    const trimmed = phone.trim();
    if (!trimmed) return;

    setLoading(true);
    setError('');
    setStatusMessage('');
    setSearchedPhone(trimmed);

    try {
      const data = await fetchPatientAppointments(trimmed);
      setAppointments(data);
    } catch (err) {
      setError(err.message || 'Unable to fetch appointments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialPhone) {
      performSearch(initialPhone);
    }
  }, [initialPhone, performSearch]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = phoneInput.trim();
    if (!trimmed) {
      setError('Please enter a patient phone number to search.');
      return;
    }
    setSearchParams({ phone: trimmed });
    performSearch(trimmed);
  };

  const handleCancel = async (appointmentId) => {
    setCancellingId(appointmentId);
    setError('');
    setStatusMessage('');
    try {
      const updated = await cancelAppointment(appointmentId);
      setAppointments((prev) =>
        prev.map((item) => (item._id === appointmentId ? updated : item))
      );
      setStatusMessage('Appointment cancelled. The 30-minute slot is now open for other patients.');
    } catch (err) {
      setError(err.message || 'Failed to cancel appointment.');
    } finally {
      setCancellingId('');
      setConfirmingId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <span className="inline-block rounded-md bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-semibold text-[#0066CC]">
          Patient Portal
        </span>
        <h1 className="mt-2 font-display text-2xl font-bold text-[#0B2545]">My Appointments</h1>
        <p className="mt-1 text-sm text-slate-500">
          Enter your registered mobile number to view upcoming consultations or cancel a confirmed slot.
        </p>

        <form onSubmit={handleSearchSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="tel"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="Enter patient mobile number (e.g. 9876543210)"
              className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0066CC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066CC]/20"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0066CC] px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0052A3] focus:outline-none focus:ring-2 focus:ring-[#0066CC] focus:ring-offset-2 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Searching...
              </>
            ) : (
              'Find Appointments'
            )}
          </button>
        </form>
      </div>

      {statusMessage && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" />
          <span>{statusMessage}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {!loading && searchedPhone && appointments.length === 0 && !error && (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">
            No appointments found for <span className="font-bold">{searchedPhone}</span>.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Verify the phone number or book a consultation from Find Doctors.
          </p>
        </div>
      )}

      {!loading && appointments.length > 0 && (
        <div className="space-y-4">
          {appointments.map((appt) => {
            const doctor = appt.doctorId || {};
            const hospital = appt.hospitalId || {};
            const { dateStr, timeRange } = formatAppointmentWindow(
              appt.startTime,
              appt.endTime
            );
            const isConfirmed = appt.status === 'confirmed';

            return (
              <div
                key={appt._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:flex-row sm:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isConfirmed
                          ? 'border border-emerald-200 bg-emerald-50 text-[#059669]'
                          : 'border border-slate-200 bg-slate-100 text-slate-600'
                      }`}
                    >
                      {isConfirmed ? 'Confirmed' : 'Cancelled'}
                    </span>
                    {doctor.specialization && (
                      <span className="rounded-md border border-blue-200 bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-semibold text-[#0066CC]">
                        {doctor.specialization}
                      </span>
                    )}
                    <span className="text-xs text-slate-500">
                      Patient: <span className="font-semibold text-[#0B2545]">{appt.patientName}</span>
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-[#0B2545]">
                    {doctor.name || 'Specialist Doctor'}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-slate-600">
                    {hospital.name && (
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B2545]">
                        <Building2 className="h-4 w-4 text-[#0066CC]" />
                        {hospital.name}
                      </span>
                    )}
                    {hospital.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-slate-400" />
                        {hospital.location}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-slate-400" />
                      {dateStr}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
                      <Clock className="h-4 w-4 text-[#0066CC]" />
                      {timeRange}
                    </span>
                  </div>

                  {appt.reason && (
                    <div className="flex items-start gap-1.5 pt-0.5 text-xs text-slate-500">
                      <FileText className="h-3.5 w-3.5 shrink-0 mt-0.5 text-slate-400" />
                      <span>Reason: {appt.reason}</span>
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
                  {doctor.consultationFee !== undefined && (
                    <div className="text-left sm:text-right">
                      <div className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                        Fee
                      </div>
                      <div className="font-display text-lg font-extrabold text-[#0B2545]">
                        ₹{doctor.consultationFee}
                      </div>
                    </div>
                  )}

                  {isConfirmed && (
                    confirmingId === appt._id ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCancel(appt._id)}
                          disabled={cancellingId === appt._id}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-300 bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
                        >
                          {cancellingId === appt._id ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              Cancelling...
                            </>
                          ) : (
                            <>
                              <XCircle className="h-3.5 w-3.5" />
                              Confirm Cancel
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmingId('')}
                          disabled={cancellingId === appt._id}
                          className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
                        >
                          Keep
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmingId(appt._id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel Appointment
                      </button>
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
