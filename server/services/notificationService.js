/**
 * Normalizes a phone number into E.164 format (e.g., +919876543210).
 * Uses DEFAULT_COUNTRY_CODE (default +91) when a 10-digit local number is provided.
 */
function normalizePhoneNumber(rawPhone) {
  const cleaned = String(rawPhone || '').replace(/[^\d+]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('+')) return cleaned;

  const defaultCode = process.env.DEFAULT_COUNTRY_CODE || '+91';
  const digits = cleaned.replace(/^0+/, '');
  if (digits.length === 10) {
    return `${defaultCode}${digits}`;
  }
  return `+${digits}`;
}

/**
 * Formats a human-readable confirmation message containing all appointment details.
 */
function buildConfirmationMessage(appointment) {
  const doctor = appointment.doctorId || {};
  const hospital = appointment.hospitalId || {};

  const start = new Date(appointment.startTime);
  const end = new Date(appointment.endTime);
  const tz = process.env.APP_TIMEZONE || 'Asia/Kolkata';

  const dateStr = start.toLocaleDateString('en-IN', {
    timeZone: tz,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const timeOpts = { timeZone: tz, hour: 'numeric', minute: '2-digit', hour12: true };
  const timeStr = `${start.toLocaleTimeString('en-IN', timeOpts)} – ${end.toLocaleTimeString(
    'en-IN',
    timeOpts
  )}`;

  const lines = [
    'MediSlot Appointment Confirmed',
    `Booking ID: ${appointment._id}`,
    `Patient: ${appointment.patientName}`,
    `Doctor: ${doctor.name || 'Specialist'}${doctor.specialization ? ` (${doctor.specialization})` : ''}`,
    `Hospital: ${hospital.name || 'Partner Hospital'}${hospital.location ? `, ${hospital.location}` : ''}`,
    `Date: ${dateStr}`,
    `Time: ${timeStr}`,
    doctor.consultationFee !== undefined ? `Consultation Fee: Rs.${doctor.consultationFee}` : null,
    appointment.reason ? `Reason: ${appointment.reason}` : null,
  ].filter(Boolean);

  return lines.join('\n');
}

/**
 * Sends a single message via Twilio's REST API using Node's built-in fetch.
 */
async function sendTwilioMessage({ accountSid, authToken, from, to, body }) {
  const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
  const authHeader = Buffer.from(`${accountSid}:${authToken}`).toString('base64');

  const formBody = new URLSearchParams({ From: from, To: to, Body: body });

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${authHeader}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formBody.toString(),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Twilio HTTP ${response.status}`);
  }

  return data.sid;
}

/**
 * Dispatches appointment confirmation via both SMS and WhatsApp when Twilio
 * credentials are configured; otherwise returns a clean simulated/preview result
 * along with a pre-filled wa.me link without failing the booking.
 */
async function sendAppointmentNotifications(appointment) {
  const e164Phone = normalizePhoneNumber(appointment.patientPhone);
  const message = buildConfirmationMessage(appointment);
  const waDigits = e164Phone.replace(/^\+/, '');
  const whatsappUrl = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(message)}`
    : '';

  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const smsFrom = process.env.TWILIO_SMS_FROM;
  const whatsappFrom = process.env.TWILIO_WHATSAPP_FROM;

  const result = {
    recipient: e164Phone,
    message,
    whatsappUrl,
    sms: { sent: false, mode: 'unconfigured' },
    whatsapp: { sent: false, mode: 'unconfigured' },
  };

  if (!e164Phone) {
    result.sms = { sent: false, mode: 'skipped', reason: 'Invalid phone number' };
    result.whatsapp = { sent: false, mode: 'skipped', reason: 'Invalid phone number' };
    return result;
  }

  if (accountSid && authToken && smsFrom) {
    try {
      const sid = await sendTwilioMessage({
        accountSid,
        authToken,
        from: smsFrom,
        to: e164Phone,
        body: message,
      });
      result.sms = { sent: true, mode: 'twilio', sid };
    } catch (err) {
      console.error('SMS notification failed:', err.message);
      result.sms = { sent: false, mode: 'twilio', reason: err.message };
    }
  } else {
    console.log(`[SMS Preview -> ${e164Phone}]\n${message}\n`);
  }

  if (accountSid && authToken && whatsappFrom) {
    const formattedFrom = whatsappFrom.startsWith('whatsapp:')
      ? whatsappFrom
      : `whatsapp:${whatsappFrom}`;
    try {
      const sid = await sendTwilioMessage({
        accountSid,
        authToken,
        from: formattedFrom,
        to: `whatsapp:${e164Phone}`,
        body: message,
      });
      result.whatsapp = { sent: true, mode: 'twilio', sid };
    } catch (err) {
      console.error('WhatsApp notification failed:', err.message);
      result.whatsapp = { sent: false, mode: 'twilio', reason: err.message };
    }
  } else {
    console.log(`[WhatsApp Preview -> ${e164Phone}]\n${message}\n`);
  }

  return result;
}

module.exports = {
  normalizePhoneNumber,
  buildConfirmationMessage,
  sendAppointmentNotifications,
};
