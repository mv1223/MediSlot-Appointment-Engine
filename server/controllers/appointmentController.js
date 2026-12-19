const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const { sendAppointmentNotifications } = require('../services/notificationService');

/**
 * GET /api/appointments?doctorId=<id>&date=YYYY-MM-DD
 * Returns all confirmed appointments for a doctor on a given date.
 */
const getAppointmentsByDate = async (req, res, next) => {
  try {
    const { doctorId, date, tzOffset } = req.query;

    if (!doctorId || !date) {
      return res.status(400).json({
        message: 'Both doctorId and date (YYYY-MM-DD) query parameters are required.',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(doctorId)) {
      return res.status(400).json({ message: 'Invalid doctorId format.' });
    }

    const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    if (!dateMatch) {
      return res.status(400).json({ message: 'date must be in YYYY-MM-DD format.' });
    }

    const year = Number(dateMatch[1]);
    const month = Number(dateMatch[2]);
    const day = Number(dateMatch[3]);

    let dayStart;
    let dayEnd;

    if (tzOffset !== undefined && !Number.isNaN(Number(tzOffset))) {
      const offsetMs = Number(tzOffset) * 60 * 1000;
      dayStart = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0) + offsetMs);
      dayEnd = new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999) + offsetMs);
    } else {
      dayStart = new Date(year, month - 1, day, 0, 0, 0, 0);
      dayEnd = new Date(year, month - 1, day, 23, 59, 59, 999);
    }

    const appointments = await Appointment.find({
      doctorId,
      status: 'confirmed',
      startTime: { $lt: dayEnd },
      endTime: { $gt: dayStart },
    }).sort({ startTime: 1 });

    return res.status(200).json(appointments);
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/appointments
 * Creates a confirmed appointment with two-layer anti-double-booking protection:
 * 1) Application-level overlap query across confirmed appointments
 * 2) Database-level partial compound unique index (11000 handled in errorHandler)
 */
const createAppointment = async (req, res, next) => {
  try {
    const { doctorId, hospitalId, patientName, patientPhone, reason, startTime, endTime } =
      req.validatedAppointment;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found.' });
    }

    if (String(doctor.hospitalId) !== String(hospitalId)) {
      return res.status(400).json({
        message: 'hospitalId does not match the selected doctor’s hospital.',
      });
    }

    // Overlap condition: two intervals [existingStart, existingEnd) and [startTime, endTime)
    // intersect if existingStart < newEndTime AND existingEnd > newStartTime.
    // Filtering by status: 'confirmed' allows cancelled slots to be re-booked.
    const conflictingAppointment = await Appointment.findOne({
      doctorId,
      status: 'confirmed',
      startTime: { $lt: endTime },
      endTime: { $gt: startTime },
    });

    if (conflictingAppointment) {
      return res.status(409).json({
        message: 'This slot is already booked for the selected doctor.',
      });
    }

    const appointment = await Appointment.create({
      doctorId,
      hospitalId,
      patientName,
      patientPhone,
      reason,
      startTime,
      endTime,
      status: 'confirmed',
    });

    await appointment.populate('doctorId', 'name specialization consultationFee');
    await appointment.populate('hospitalId', 'name location contactNumber');

    // Dispatch SMS & WhatsApp notifications (never fail a confirmed booking if delivery fails)
    let notifications = null;
    try {
      notifications = await sendAppointmentNotifications(appointment);
    } catch (notifyErr) {
      console.error('Notification dispatch error:', notifyErr.message);
    }

    return res.status(201).json({
      ...appointment.toObject(),
      notifications,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/appointments/patient/:phone
 * Returns all appointments for a patient phone number, populated with doctor & hospital,
 * sorted newest first.
 */
const getPatientAppointments = async (req, res, next) => {
  try {
    const phone = (req.params.phone || '').trim();
    if (!phone) {
      return res.status(400).json({ message: 'Patient phone number parameter is required.' });
    }

    const appointments = await Appointment.find({ patientPhone: phone })
      .populate('doctorId', 'name specialization consultationFee experienceYears')
      .populate('hospitalId', 'name location contactNumber')
      .sort({ createdAt: -1, startTime: -1 });

    return res.status(200).json(appointments);
  } catch (err) {
    return next(err);
  }
};

/**
 * PATCH /api/appointments/:id/cancel
 * Sets appointment status to 'cancelled' so the slot becomes available again.
 */
const cancelAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid appointment ID format.' });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    if (appointment.status !== 'cancelled') {
      appointment.status = 'cancelled';
      await appointment.save();
    }

    await appointment.populate('doctorId', 'name specialization consultationFee experienceYears');
    await appointment.populate('hospitalId', 'name location contactNumber');

    return res.status(200).json(appointment);
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getAppointmentsByDate,
  createAppointment,
  getPatientAppointments,
  cancelAppointment,
};
