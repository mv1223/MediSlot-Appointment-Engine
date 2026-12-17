const mongoose = require('mongoose');

/**
 * Validates incoming appointment payloads before hitting the controller:
 * - Ensures required fields are present and non-empty
 * - Rejects invalid MongoDB ObjectIds for doctorId and hospitalId
 * - Rejects invalid dates, past startTime, or endTime <= startTime
 */
const validateAppointment = (req, res, next) => {
  const { doctorId, hospitalId, patientName, patientPhone, reason, startTime, endTime } =
    req.body;

  if (!doctorId || !hospitalId || !patientName || !patientPhone || !startTime || !endTime) {
    return res.status(400).json({
      message:
        'Missing required fields: doctorId, hospitalId, patientName, patientPhone, startTime, and endTime are required.',
    });
  }

  if (typeof patientName !== 'string' || !patientName.trim()) {
    return res.status(400).json({ message: 'patientName must be a non-empty string.' });
  }

  if (typeof patientPhone !== 'string' || !patientPhone.trim()) {
    return res.status(400).json({ message: 'patientPhone must be a non-empty string.' });
  }

  if (!mongoose.Types.ObjectId.isValid(doctorId)) {
    return res.status(400).json({ message: 'Invalid doctorId format.' });
  }

  if (!mongoose.Types.ObjectId.isValid(hospitalId)) {
    return res.status(400).json({ message: 'Invalid hospitalId format.' });
  }

  const parsedStart = new Date(startTime);
  const parsedEnd = new Date(endTime);

  if (Number.isNaN(parsedStart.getTime()) || Number.isNaN(parsedEnd.getTime())) {
    return res.status(400).json({ message: 'startTime and endTime must be valid ISO date strings.' });
  }

  if (parsedStart <= new Date()) {
    return res.status(400).json({ message: 'Cannot book an appointment in the past.' });
  }

  if (parsedEnd <= parsedStart) {
    return res.status(400).json({ message: 'endTime must be strictly after startTime.' });
  }

  req.validatedAppointment = {
    doctorId,
    hospitalId,
    patientName: patientName.trim(),
    patientPhone: patientPhone.trim(),
    reason: typeof reason === 'string' ? reason.trim() : '',
    startTime: parsedStart,
    endTime: parsedEnd,
  };

  return next();
};

module.exports = validateAppointment;
