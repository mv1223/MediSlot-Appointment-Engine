require('dotenv').config();

const API_BASE = process.env.API_URL || `http://localhost:${process.env.PORT || 5000}/api`;

const runConcurrencyTest = async () => {
  console.log(`Testing anti-double-booking concurrency against ${API_BASE}...\n`);

  // 1. Fetch seeded doctors to pick a valid doctorId and hospitalId
  const docRes = await fetch(`${API_BASE}/doctors`);
  if (!docRes.ok) {
    throw new Error(`Failed to fetch doctors (${docRes.status})`);
  }

  const doctors = await docRes.json();
  if (!Array.isArray(doctors) || doctors.length === 0) {
    throw new Error('No doctors found. Run `npm run seed` before running the concurrency test.');
  }

  const targetDoctor = doctors[0];
  const hospitalId = targetDoctor.hospitalId?._id || targetDoctor.hospitalId;
  const durationMins = targetDoctor.slotDurationMins || 30;

  // 2. Construct a guaranteed future 30-minute slot (tomorrow at startHour)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(targetDoctor.startHour ?? 9, 0, 0, 0);

  const startTime = new Date(tomorrow);
  const endTime = new Date(tomorrow.getTime() + durationMins * 60 * 1000);

  console.log(`Target Doctor : ${targetDoctor.name} (${targetDoctor.specialization})`);
  console.log(`Target Slot   : ${startTime.toISOString()} -> ${endTime.toISOString()}`);
  console.log('Sending 5 simultaneous POST /api/appointments requests via Promise.all...\n');

  // 3. Fire 5 concurrent appointment requests for the exact same doctor & slot
  const requests = Array.from({ length: 5 }, (_, idx) =>
    fetch(`${API_BASE}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        doctorId: targetDoctor._id,
        hospitalId,
        patientName: `Concurrent Patient ${idx + 1}`,
        patientPhone: `900000000${idx + 1}`,
        reason: 'Concurrency verification check',
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
      }),
    }).then(async (response) => {
      const data = await response.json().catch(() => ({}));
      return {
        requestNumber: idx + 1,
        status: response.status,
        data,
      };
    })
  );

  const results = await Promise.all(requests);

  results.forEach((r) => {
    const detail = r.status === 201 ? `Booked ID ${r.data._id}` : r.data.message || 'Conflict';
    console.log(`Request #${r.requestNumber}: HTTP ${r.status} — ${detail}`);
  });

  const statuses = results.map((r) => r.status);
  const createdCount = statuses.filter((s) => s === 201).length;
  const conflictCount = statuses.filter((s) => s === 409).length;

  console.log('\nSummary:');
  console.log(` - HTTP Statuses : [${statuses.join(', ')}]`);
  console.log(` - 201 Created   : ${createdCount}`);
  console.log(` - 409 Conflict  : ${conflictCount}`);

  // Clean up the created test appointment so the script remains repeatable
  const winner = results.find((r) => r.status === 201);
  if (winner && winner.data && winner.data._id) {
    await fetch(`${API_BASE}/appointments/${winner.data._id}/cancel`, { method: 'PATCH' });
    console.log(` - Cleanup       : Cancelled test appointment ${winner.data._id}`);
  }

  if (createdCount === 1 && conflictCount === 4) {
    console.log('\nPASS: Exactly 1 appointment succeeded and 4 concurrent attempts were blocked with 409.');
    process.exit(0);
  } else {
    console.error('\nFAIL: Unexpected concurrency outcome.');
    process.exit(1);
  }
};

runConcurrencyTest().catch((err) => {
  console.error('Concurrency test error:', err.message);
  process.exit(1);
});
