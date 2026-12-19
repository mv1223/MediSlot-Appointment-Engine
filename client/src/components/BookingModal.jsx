import { useState } from 'react';
import { AlertCircle, Building2, Calendar, Clock, Loader2, ShieldCheck, X } from 'lucide-react';

export default function BookingModal({
  doctor,
  slot,
  selectedDate,
  submitting,
  error,
  onClose,
  onConfirm,
}) {
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [reason, setReason] = useState('');
  const [validationError, setValidationError] = useState('');

  if (!slot || !doctor) return null;

  const hospital = doctor.hospitalId || {};

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!patientName.trim()) {
      setValidationError('Please enter the patient’s full name.');
      return;
    }
    if (!patientPhone.trim() || patientPhone.trim().length < 7) {
      setValidationError('Please enter a valid phone number.');
      return;
    }
    setValidationError('');
    onConfirm({
      patientName: patientName.trim(),
      patientPhone: patientPhone.trim(),
      reason: reason.trim(),
    });
  };

  const activeError = validationError || error;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B2545]/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 bg-[#0B2545] px-6 py-4 text-white">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-100">
              <ShieldCheck className="h-3 w-3" />
              Confirm Consultation Slot
            </span>
            <h3 className="mt-1.5 font-display text-lg font-bold">{doctor.name}</h3>
            <p className="text-xs text-sky-200">{doctor.specialization}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1.5 text-sky-200 hover:bg-white/10 hover:text-white disabled:opacity-50"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="space-y-2 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-sm text-slate-700">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-slate-500">
                <Building2 className="h-4 w-4 text-[#0066CC]" />
                Hospital
              </span>
              <span className="font-semibold text-[#0B2545] text-right">
                {hospital.name}
                {hospital.location ? `, ${hospital.location}` : ''}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-slate-500">
                <Calendar className="h-4 w-4 text-[#0066CC]" />
                Date
              </span>
              <span className="font-semibold text-[#0B2545]">{selectedDate}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-slate-500">
                <Clock className="h-4 w-4 text-[#0066CC]" />
                Time Slot
              </span>
              <span className="font-semibold text-[#0B2545]">{slot.label}</span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 pt-2">
              <span className="text-slate-500">Consultation Fee</span>
              <span className="font-display text-base font-extrabold text-[#0066CC]">
                ₹{doctor.consultationFee}
              </span>
            </div>
          </div>

          {activeError && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{activeError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="patientName" className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Patient Full Name
              </label>
              <input
                id="patientName"
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="e.g. Aarav Reddy"
                disabled={submitting}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0066CC] focus:outline-none focus:ring-2 focus:ring-[#0066CC]/20 disabled:bg-slate-100"
                required
              />
            </div>

            <div>
              <label htmlFor="patientPhone" className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Mobile Number
              </label>
              <input
                id="patientPhone"
                type="tel"
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                placeholder="e.g. 9876543210"
                disabled={submitting}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0066CC] focus:outline-none focus:ring-2 focus:ring-[#0066CC]/20 disabled:bg-slate-100"
                required
              />
            </div>

            <div>
              <label htmlFor="reason" className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Reason for Visit <span className="font-normal lowercase text-slate-400">(optional)</span>
              </label>
              <textarea
                id="reason"
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Routine checkup, follow-up consultation..."
                disabled={submitting}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0066CC] focus:outline-none focus:ring-2 focus:ring-[#0066CC]/20 disabled:bg-slate-100"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0066CC] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0052A3] focus:outline-none focus:ring-2 focus:ring-[#0066CC] focus:ring-offset-2 disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Confirming...
                  </>
                ) : (
                  'Confirm Appointment'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
