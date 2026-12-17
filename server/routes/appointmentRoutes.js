const express = require('express');
const validateAppointment = require('../middleware/validateAppointment');
const {
  getAppointmentsByDate,
  createAppointment,
  getPatientAppointments,
  cancelAppointment,
} = require('../controllers/appointmentController');

const router = express.Router();

router.get('/', getAppointmentsByDate);
router.post('/', validateAppointment, createAppointment);
router.get('/patient/:phone', getPatientAppointments);
router.patch('/:id/cancel', cancelAppointment);

module.exports = router;
