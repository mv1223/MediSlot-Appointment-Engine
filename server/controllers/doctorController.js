const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

/**
 * Escapes special regex characters so user search strings match literally.
 */
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * GET /api/doctors
 * Lists doctors populated with hospital name & location.
 * Supports optional query params: hospitalId, specialization, search (doctor name).
 */
const getDoctors = async (req, res, next) => {
  try {
    const { hospitalId, specialization, search } = req.query;
    const filter = {};

    if (hospitalId && hospitalId !== 'all') {
      if (!mongoose.Types.ObjectId.isValid(hospitalId)) {
        return res.status(400).json({ message: 'Invalid hospitalId filter.' });
      }
      filter.hospitalId = hospitalId;
    }

    if (specialization && specialization !== 'All') {
      filter.specialization = specialization.trim();
    }

    if (search && search.trim()) {
      filter.name = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    const doctors = await Doctor.find(filter)
      .populate('hospitalId', 'name location')
      .sort({ name: 1 });

    return res.status(200).json(doctors);
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/doctors/:id
 * Returns a single doctor populated with full hospital info.
 */
const getDoctorById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid doctor ID format.' });
    }

    const doctor = await Doctor.findById(id).populate(
      'hospitalId',
      'name location contactNumber'
    );

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found.' });
    }

    return res.status(200).json(doctor);
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getDoctors,
  getDoctorById,
};
