const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const validateAppointment = require('../middleware/validateAppointment');

function createMockResponse() {
  const res = {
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
  return res;
}

const VALID_DOCTOR_ID = new mongoose.Types.ObjectId().toString();
const VALID_HOSPITAL_ID = new mongoose.Types.ObjectId().toString();

test('rejects missing required fields with 400', () => {
  const req = { body: { patientName: 'Aarav' } };
  const res = createMockResponse();
  let nextCalled = false;

  validateAppointment(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /Missing required fields/i);
});

test('rejects invalid doctorId ObjectId with 400', () => {
  const futureStart = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const futureEnd = new Date(Date.now() + 90 * 60 * 1000).toISOString();

  const req = {
    body: {
      doctorId: 'not-a-valid-id',
      hospitalId: VALID_HOSPITAL_ID,
      patientName: 'Aarav',
      patientPhone: '9876543210',
      startTime: futureStart,
      endTime: futureEnd,
    },
  };
  const res = createMockResponse();
  let nextCalled = false;

  validateAppointment(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /Invalid doctorId/i);
});

test('rejects invalid hospitalId ObjectId with 400', () => {
  const futureStart = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const futureEnd = new Date(Date.now() + 90 * 60 * 1000).toISOString();

  const req = {
    body: {
      doctorId: VALID_DOCTOR_ID,
      hospitalId: 'bad-hospital-id',
      patientName: 'Aarav',
      patientPhone: '9876543210',
      startTime: futureStart,
      endTime: futureEnd,
    },
  };
  const res = createMockResponse();
  let nextCalled = false;

  validateAppointment(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /Invalid hospitalId/i);
});

test('rejects past startTime with 400', () => {
  const pastStart = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const futureEnd = new Date(Date.now() + 30 * 60 * 1000).toISOString();

  const req = {
    body: {
      doctorId: VALID_DOCTOR_ID,
      hospitalId: VALID_HOSPITAL_ID,
      patientName: 'Aarav',
      patientPhone: '9876543210',
      startTime: pastStart,
      endTime: futureEnd,
    },
  };
  const res = createMockResponse();
  let nextCalled = false;

  validateAppointment(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /past/i);
});

test('rejects endTime <= startTime with 400', () => {
  const futureStart = new Date(Date.now() + 60 * 60 * 1000).toISOString();

  const req = {
    body: {
      doctorId: VALID_DOCTOR_ID,
      hospitalId: VALID_HOSPITAL_ID,
      patientName: 'Aarav',
      patientPhone: '9876543210',
      startTime: futureStart,
      endTime: futureStart,
    },
  };
  const res = createMockResponse();
  let nextCalled = false;

  validateAppointment(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /strictly after startTime/i);
});

test('calls next() and attaches normalized validatedAppointment on valid input', () => {
  const futureStart = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const futureEnd = new Date(Date.now() + 90 * 60 * 1000).toISOString();

  const req = {
    body: {
      doctorId: VALID_DOCTOR_ID,
      hospitalId: VALID_HOSPITAL_ID,
      patientName: '  Aarav Reddy  ',
      patientPhone: ' 9876543210 ',
      reason: '  Routine checkup  ',
      startTime: futureStart,
      endTime: futureEnd,
    },
  };
  const res = createMockResponse();
  let nextCalled = false;

  validateAppointment(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.validatedAppointment.patientName, 'Aarav Reddy');
  assert.equal(req.validatedAppointment.patientPhone, '9876543210');
  assert.equal(req.validatedAppointment.reason, 'Routine checkup');
  assert.ok(req.validatedAppointment.startTime instanceof Date);
  assert.ok(req.validatedAppointment.endTime instanceof Date);
});

test('rejects invalid ISO date string for startTime with 400', () => {
  const futureEnd = new Date(Date.now() + 90 * 60 * 1000).toISOString();

  const req = {
    body: {
      doctorId: VALID_DOCTOR_ID,
      hospitalId: VALID_HOSPITAL_ID,
      patientName: 'Aarav',
      patientPhone: '9876543210',
      startTime: 'not-a-valid-date',
      endTime: futureEnd,
    },
  };
  const res = createMockResponse();
  let nextCalled = false;

  validateAppointment(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /must be valid ISO date strings/);
});

test('rejects invalid ISO date string for endTime with 400', () => {
  const futureStart = new Date(Date.now() + 60 * 60 * 1000).toISOString();

  const req = {
    body: {
      doctorId: VALID_DOCTOR_ID,
      hospitalId: VALID_HOSPITAL_ID,
      patientName: 'Aarav',
      patientPhone: '9876543210',
      startTime: futureStart,
      endTime: 'invalid-end-date',
    },
  };
  const res = createMockResponse();
  let nextCalled = false;

  validateAppointment(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /must be valid ISO date strings/);
});

test('rejects whitespace-only patientName with 400', () => {
  const futureStart = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const futureEnd = new Date(Date.now() + 90 * 60 * 1000).toISOString();

  const req = {
    body: {
      doctorId: VALID_DOCTOR_ID,
      hospitalId: VALID_HOSPITAL_ID,
      patientName: '   ',
      patientPhone: '9876543210',
      startTime: futureStart,
      endTime: futureEnd,
    },
  };
  const res = createMockResponse();
  let nextCalled = false;

  validateAppointment(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /must be a non-empty string/);
});

test('rejects whitespace-only patientPhone with 400', () => {
  const futureStart = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const futureEnd = new Date(Date.now() + 90 * 60 * 1000).toISOString();

  const req = {
    body: {
      doctorId: VALID_DOCTOR_ID,
      hospitalId: VALID_HOSPITAL_ID,
      patientName: 'Aarav',
      patientPhone: '   ',
      startTime: futureStart,
      endTime: futureEnd,
    },
  };
  const res = createMockResponse();
  let nextCalled = false;

  validateAppointment(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /must be a non-empty string/);
});