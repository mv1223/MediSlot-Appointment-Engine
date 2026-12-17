require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Hospital = require('./models/Hospital');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');

const seedDatabase = async () => {
  try {
    await connectDB();

    await Doctor.deleteMany({});
    await Hospital.deleteMany({});

    const hospitals = await Hospital.insertMany([
      {
        name: 'Apollo Hospitals',
        location: 'Health City',
        contactNumber: '+91 891-272-7272',
      },
      {
        name: 'KIMS Hospital',
        location: 'Seethammadhara',
        contactNumber: '+91 891-353-6363',
      },
      {
        name: 'Care Hospitals',
        location: 'Ramnagar',
        contactNumber: '+91 891-616-5656',
      },
    ]);

    const [apollo, kims, care] = hospitals;

    const doctors = await Doctor.insertMany([
      // Apollo Hospitals (Health City) — 4 doctors
      {
        name: 'Dr. Arvind Narayanan',
        specialization: 'Cardiologist',
        hospitalId: apollo._id,
        experienceYears: 16,
        consultationFee: 900,
        startHour: 9,
        endHour: 17,
        slotDurationMins: 30,
      },
      {
        name: 'Dr. Meera Deshmukh',
        specialization: 'Neurologist',
        hospitalId: apollo._id,
        experienceYears: 12,
        consultationFee: 850,
        startHour: 9,
        endHour: 17,
        slotDurationMins: 30,
      },
      {
        name: 'Dr. Vikramaditya Rao',
        specialization: 'Orthopaedic',
        hospitalId: apollo._id,
        experienceYears: 14,
        consultationFee: 800,
        startHour: 10,
        endHour: 18,
        slotDurationMins: 30,
      },
      {
        name: 'Dr. Sneha Kulkarni',
        specialization: 'General Physician',
        hospitalId: apollo._id,
        experienceYears: 9,
        consultationFee: 500,
        startHour: 8,
        endHour: 16,
        slotDurationMins: 30,
      },

      // KIMS Hospital (Seethammadhara) — 3 doctors
      {
        name: 'Dr. Rajeshwari Iyer',
        specialization: 'Cardiologist',
        hospitalId: kims._id,
        experienceYears: 18,
        consultationFee: 950,
        startHour: 9,
        endHour: 17,
        slotDurationMins: 30,
      },
      {
        name: 'Dr. Ananya Chatterjee',
        specialization: 'Dermatologist',
        hospitalId: kims._id,
        experienceYears: 8,
        consultationFee: 650,
        startHour: 10,
        endHour: 18,
        slotDurationMins: 30,
      },
      {
        name: 'Dr. Karthik Subramanian',
        specialization: 'Paediatrician',
        hospitalId: kims._id,
        experienceYears: 11,
        consultationFee: 600,
        startHour: 9,
        endHour: 17,
        slotDurationMins: 30,
      },

      // Care Hospitals (Ramnagar) — 3 doctors
      {
        name: 'Dr. Siddharth Verma',
        specialization: 'Orthopaedic',
        hospitalId: care._id,
        experienceYears: 15,
        consultationFee: 750,
        startHour: 9,
        endHour: 17,
        slotDurationMins: 30,
      },
      {
        name: 'Dr. Priya Nair',
        specialization: 'Dermatologist',
        hospitalId: care._id,
        experienceYears: 10,
        consultationFee: 600,
        startHour: 10,
        endHour: 18,
        slotDurationMins: 30,
      },
      {
        name: 'Dr. Harsha Vardhan',
        specialization: 'General Physician',
        hospitalId: care._id,
        experienceYears: 7,
        consultationFee: 450,
        startHour: 8,
        endHour: 16,
        slotDurationMins: 30,
      },
    ]);

    // Ensure the partial unique index on Appointment is created in MongoDB
    await Appointment.syncIndexes();

    console.log(`Seeded ${hospitals.length} hospitals and ${doctors.length} doctors successfully.`);
    hospitals.forEach((h) => console.log(` - Hospital: ${h.name} (${h.location})`));

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
};

seedDatabase();
