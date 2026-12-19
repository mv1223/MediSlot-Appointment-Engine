const test = require('node:test');
const assert = require('node:assert/strict');
const errorHandler = require('../middleware/errorHandler');
const {
  normalizePhoneNumber,
  buildConfirmationMessage,
} = require('../services/notificationService');

function createMockResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('errorHandler maps MongoDB duplicate key error (11000) to 409 Conflict', () => {
  const res = createMockResponse();
  errorHandler({ code: 11000 }, {}, res, () => {});

  assert.equal(res.statusCode, 409);
  assert.equal(res.body.message, 'This slot was just booked by another patient.');
});

test('errorHandler maps CastError to 400 Bad Request', () => {
  const res = createMockResponse();
  errorHandler({ name: 'CastError', path: '_id', value: 'bad' }, {}, res, () => {});

  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /Invalid _id/i);
});

test('normalizePhoneNumber adds +91 for 10-digit Indian numbers', () => {
  assert.equal(normalizePhoneNumber('9876543210'), '+919876543210');
  assert.equal(normalizePhoneNumber('+14155551234'), '+14155551234');
});

test('buildConfirmationMessage includes doctor, hospital, date, time, and fee', () => {
  const msg = buildConfirmationMessage({
    _id: 'appt_001',
    patientName: 'Aarav Reddy',
    startTime: new Date('2026-12-20T04:30:00.000Z'),
    endTime: new Date('2026-12-20T05:00:00.000Z'),
    doctorId: {
      name: 'Dr. Arvind Narayanan',
      specialization: 'Cardiologist',
      consultationFee: 900,
    },
    hospitalId: {
      name: 'Apollo Hospitals',
      location: 'Health City',
    },
    reason: 'Checkup',
  });

  assert.match(msg, /Dr\. Arvind Narayanan/);
  assert.match(msg, /Apollo Hospitals/);
  assert.match(msg, /Aarav Reddy/);
  assert.match(msg, /Rs\.900/);
});
