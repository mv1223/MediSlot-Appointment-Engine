import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Phone,
} from 'lucide-react';
import {
  createAppointment,
  fetchAppointmentsByDate,
  fetchDoctorById,
} from '../api/api';
import SlotGrid from '../components/SlotGrid';
import BookingModal from '../components/BookingModal';

function getTodayLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function BookAppointment() {
  const { doctorId } = useParams();
  const location = useLocation();

  const [doctor, setDoctor] = useState(location.state?.doctor || null);
  const [loadingDoctor, setLoadingDoctor] = useState(true);

  const today = getTodayLocalDate();
  const [selectedDate, setSelectedDate] = useState(today);

  const [appointments, setAppointments] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(true);

  const [selectedSlot, setSelectedSlot] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [modalError, setModalError] = useState('');
  const [bannerError, setBannerError] = useState('');
  const [confirmedAppt, setConfirmedAppt] = useState(null);

  useEffect(() => {
    let ignore = false;
    setLoadingDoctor(true);
    fetchDoctorById(doctorId)
      .then((doc) => {
        if (!ignore) setDoctor(doc);
      })
      .catch((err) => {
        if (!ignore && !doctor) {
          setBannerError(err.message || 'Unable to load doctor details.');
        }
      })
      .finally(() => {
        if (!ignore) setLoadingDoctor(false);
      });

    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doctorId]);

  const loadAppointments = useCallback(async () => {
    if (!doctorId || !selectedDate) return;
    setLoadingSlots(true);
    try {
      const data = await fetchAppointmentsByDate(doctorId, selectedDate);
      setAppointments(data);
    } catch (err) {
      setBannerError(err.message || 'Failed to fetch available slots.');
    } finally {
      setLoadingSlots(false);
    }
  }, [doctorId, selectedDate]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const handleDateChange = (e) => {
    const nextDate = e.target.value;
    if (!nextDate) return;
    if (nextDate < today) {
      setBannerError('Past dates cannot be booked. Please choose today or a future date.');
      setSelectedDate(today);
      return;
    }
    setBannerError('');
    setConfirmedAppt(null);
    setSelectedDate(nextDate);
  };

  const handleSelectSlot = (slot) => {
    setModalError('');
    setBannerError('');
    setConfirmedAppt(null);
    setSelectedSlot(slot);
  };

  const handleConfirmBooking = async ({ patientName, patientPhone, reason }) => {
    if (!selectedSlot || !doctor) return;
    const hospitalId = doctor.hospitalId?._id || doctor.hospitalId;

    setSubmitting(true);
    setModalError('');
    setBannerError('');

    try {
      const created = await createAppointment({
        doctorId: doctor._id,
        hospitalId,
        patientName,
        patientPhone,
        reason,
        startTime: selectedSlot.startTime.toISOString(),
        endTime: selectedSlot.endTime.toISOString(),
      });

      setSelectedSlot(null);
      setConfirmedAppt({
        ...created,
        slotLabel: selectedSlot.label,
        date: selectedDate,
      });
      await loadAppointments();
    } catch (err) {
      if (err.status === 409) {
        // Close modal, show prominent 409 conflict banner, and refresh slots immediately
        setSelectedSlot(null);
        setBannerError(
          err.message ||
            'This slot was just booked by another patient. Please pick another available slot.'
        );
        await loadAppointments();
      } else {
        setModalError(err.message || 'Failed to confirm appointment. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingDoctor && !doctor) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-slate-500">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
        <p className="mt-3 text-sm font-medium">Loading doctor schedule...</p>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="space-y-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Find Doctors
        </Link>
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-800">
          {bannerError || 'Doctor not found.'}
        </div>
      </div>
    );
  }

  const hospital = doctor.hospitalId || {};

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Find Doctors
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-block rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
              {doctor.specialization}
            </span>
            <h1 className="mt-2.5 text-2xl font-bold text-slate-900">{doctor.name}</h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                <Building2 className="h-4 w-4 text-teal-600" />
                {hospital.name}
              </span>
              {hospital.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  {hospital.location}
                </span>
              )}
              {hospital.contactNumber && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-4 w-4 text-slate-400" />
                  {hospital.contactNumber}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Award className="h-4 w-4 text-slate-400" />
                {doctor.experienceYears} yrs experience
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-slate-400" />
                {doctor.startHour}:00 – {doctor.endHour}:00 ({doctor.slotDurationMins} min)
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-left sm:text-right shrink-0">
            <div className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Consultation Fee
            </div>
            <div className="text-2xl font-extrabold text-teal-700">₹{doctor.consultationFee}</div>
          </div>
        </div>
      </div>

      {confirmedAppt && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-emerald-900 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-emerald-600" />
            <div>
              <h3 className="text-sm font-bold">Appointment Confirmed!</h3>
              <p className="mt-0.5 text-sm text-emerald-800">
                Booked <span className="font-semibold">{confirmedAppt.slotLabel}</span> on{' '}
                <span className="font-semibold">{confirmedAppt.date}</span> for{' '}
                <span className="font-semibold">{confirmedAppt.patientName}</span>.
              </p>
            </div>
          </div>
          <Link
            to={`/my-appointments?phone=${encodeURIComponent(confirmedAppt.patientPhone)}`}
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            View My Appointments
          </Link>
        </div>
      )}

      {bannerError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-rose-800"
        >
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-rose-600" />
          <div>
            <h3 className="text-sm font-bold">Slot Conflict / Unavailable</h3>
            <p className="mt-0.5 text-sm text-rose-700">{bannerError}</p>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Select Date &amp; {doctor.slotDurationMins}-Minute Slot
            </h2>
            <p className="text-sm text-slate-500">
              Choose an available green slot to enter patient details and confirm
            </p>
          </div>

          <div className="w-full sm:w-auto">
            <label
              htmlFor="appointment-date"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              <Calendar className="h-3.5 w-3.5" />
              Appointment Date
            </label>
            <input
              id="appointment-date"
              type="date"
              min={today}
              value={selectedDate}
              onChange={handleDateChange}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 sm:w-48"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded border border-emerald-400 bg-emerald-100" />
            Available
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded border border-slate-300 bg-slate-200" />
            Booked
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded border border-slate-200 bg-slate-50" />
            Past
          </span>
        </div>

        <SlotGrid
          startHour={doctor.startHour}
          endHour={doctor.endHour}
          slotDurationMins={doctor.slotDurationMins}
          selectedDate={selectedDate}
          appointments={appointments}
          loading={loadingSlots}
          onSelectSlot={handleSelectSlot}
        />
      </div>

      <BookingModal
        doctor={doctor}
        slot={selectedSlot}
        selectedDate={selectedDate}
        submitting={submitting}
        error={modalError}
        onClose={() => !submitting && setSelectedSlot(null)}
        onConfirm={handleConfirmBooking}
      />
    </div>
  );
}
