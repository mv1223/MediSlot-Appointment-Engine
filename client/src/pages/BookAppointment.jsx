import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BadgeCheck,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  MessageCircle,
  MessageSquare,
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
        <Loader2 className="h-8 w-8 animate-spin text-[#0066CC]" />
        <p className="mt-3 text-sm font-medium">Loading doctor schedule...</p>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="space-y-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#0066CC]"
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
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#0066CC]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Find Doctors
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-blue-200 bg-[#EFF6FF] font-display text-xl font-bold text-[#0066CC] sm:flex">
              {getInitials(doctor.name)}
            </div>
            <div>
              <span className="inline-block rounded-md border border-blue-200 bg-[#EFF6FF] px-3 py-0.5 text-xs font-semibold text-[#0066CC]">
                {doctor.specialization}
              </span>
              <div className="mt-2 flex items-center gap-2">
                <h1 className="font-display text-2xl font-bold text-[#0B2545]">{doctor.name}</h1>
                <BadgeCheck className="h-5 w-5 text-[#0066CC]" />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B2545]">
                  <Building2 className="h-4 w-4 text-[#0066CC]" />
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
          </div>

          <div className="shrink-0 rounded-xl border border-slate-200 bg-[#F8FAFC] px-5 py-3 text-left sm:text-right">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Consultation Fee
            </div>
            <div className="font-display text-2xl font-extrabold text-[#0066CC]">
              ₹{doctor.consultationFee}
            </div>
          </div>
        </div>
      </div>

      {confirmedAppt && (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-emerald-950 space-y-4">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-[#059669]" />
              <div>
                <h3 className="font-display text-sm font-bold">Appointment Confirmed!</h3>
                <p className="mt-0.5 text-sm text-emerald-800">
                  Locked <span className="font-semibold">{confirmedAppt.slotLabel}</span> on{' '}
                  <span className="font-semibold">{confirmedAppt.date}</span> with{' '}
                  <span className="font-semibold">{doctor.name}</span> at{' '}
                  <span className="font-semibold">{hospital.name}</span> for{' '}
                  <span className="font-semibold">{confirmedAppt.patientName}</span>.
                </p>
              </div>
            </div>
            <Link
              to={`/my-appointments?phone=${encodeURIComponent(confirmedAppt.patientPhone)}`}
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#059669] px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              View My Appointments
            </Link>
          </div>

          {confirmedAppt.notifications && (
            <div className="rounded-xl border border-emerald-200 bg-white/85 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#0B2545]">
                  Confirmation Alerts for {confirmedAppt.notifications.recipient || confirmedAppt.patientPhone}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      confirmedAppt.notifications.sms?.sent
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    SMS: {confirmedAppt.notifications.sms?.sent ? 'Sent automatically' : 'Preview / Manual'}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      confirmedAppt.notifications.whatsapp?.sent
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    WhatsApp:{' '}
                    {confirmedAppt.notifications.whatsapp?.sent ? 'Sent automatically' : 'Preview / Manual'}
                  </span>
                </div>
              </div>

              <pre className="whitespace-pre-wrap rounded-lg border border-slate-200 bg-[#F8FAFC] p-3 font-sans text-xs text-slate-700">
                {confirmedAppt.notifications.message}
              </pre>

              <div className="flex flex-wrap items-center gap-2.5">
                {confirmedAppt.notifications.whatsappUrl && (
                  <a
                    href={confirmedAppt.notifications.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#16A34A] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#15803D]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Send on WhatsApp
                  </a>
                )}
                <a
                  href={`sms:${confirmedAppt.notifications.recipient || confirmedAppt.patientPhone}?body=${encodeURIComponent(
                    confirmedAppt.notifications.message
                  )}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B2545] hover:bg-slate-50"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-[#0066CC]" />
                  Open SMS App
                </a>
                {!confirmedAppt.notifications.sms?.sent && !confirmedAppt.notifications.whatsapp?.sent && (
                  <span className="text-[11px] text-slate-500">
                    Add Twilio credentials in <code>server/.env</code> to auto-send SMS &amp; WhatsApp in the background.
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {bannerError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-rose-800"
        >
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-rose-600" />
          <div>
            <h3 className="font-display text-sm font-bold">Slot Conflict / Unavailable</h3>
            <p className="mt-0.5 text-sm text-rose-700">{bannerError}</p>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B2545]">
              Choose Consultation Date &amp; {doctor.slotDurationMins}-Minute Slot
            </h2>
            <p className="text-sm text-slate-500">
              Select any available green slot to enter patient details and confirm your visit
            </p>
          </div>

          <div className="w-full sm:w-auto">
            <label
              htmlFor="appointment-date"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              <Calendar className="h-3.5 w-3.5 text-[#0066CC]" />
              Appointment Date
            </label>
            <input
              id="appointment-date"
              type="date"
              min={today}
              value={selectedDate}
              onChange={handleDateChange}
              className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3.5 py-2 text-sm font-semibold text-[#0B2545] focus:border-[#0066CC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066CC]/20 sm:w-48"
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
