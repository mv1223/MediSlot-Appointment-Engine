const Hospital = require('../models/Hospital');

/**
 * GET /api/hospitals
 * Lists all registered hospitals.
 */
const getHospitals = async (req, res, next) => {
  try {
    const hospitals = await Hospital.find().sort({ name: 1 });
    return res.status(200).json(hospitals);
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getHospitals,
};
