const express = require('express');
const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const app = express();
const port = Number(process.env.PORT) || 3000;
const dataFile = path.join(__dirname, 'rsvp.json');
let writeQueue = Promise.resolve();

app.use(express.urlencoded({ extended: false, limit: '20kb' }));

app.post('/api/rsvp', (req, res) => {
  const name = String(req.body.guest_name || '').trim().slice(0, 120);
  const attending = String(req.body.attending || '');
  const mobile = String(req.body.guest_mobile || '').trim().slice(0, 32);
  const count = Math.min(20, Math.max(1, Number.parseInt(req.body.guest_count, 10) || 1));
  let selectedEvents;

  try {
    selectedEvents = JSON.parse(req.body.selected_events || '[]');
  } catch {
    return res.status(400).json({ success: false, data: { message: 'Invalid event selection.' } });
  }

  if (!name || !['coming', 'not_coming'].includes(attending) || !Array.isArray(selectedEvents)) {
    return res.status(400).json({ success: false, data: { message: 'Please complete the RSVP form.' } });
  }

  const record = {
    id: randomUUID(),
    token: randomUUID(),
    guestName: name,
    guestMobile: mobile,
    guestCount: count,
    attending,
    selectedEvents: selectedEvents.map((event) => String(event).slice(0, 120)).slice(0, 30),
    submittedAt: new Date().toISOString(),
  };

  const save = writeQueue.catch(() => {}).then(async () => {
    let records = [];
    try {
      records = JSON.parse(await fs.readFile(dataFile, 'utf8'));
      if (!Array.isArray(records)) records = [];
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    records.push(record);
    const tempFile = `${dataFile}.tmp`;
    await fs.writeFile(tempFile, `${JSON.stringify(records, null, 2)}\n`, 'utf8');
    await fs.rename(tempFile, dataFile);
  });
  writeQueue = save;

  save.then(() => {
    res.json({ success: true, data: { status: 'success', id: record.id, token: record.token } });
  }).catch((error) => {
    console.error('Could not save RSVP:', error);
    res.status(500).json({ success: false, data: { message: 'Could not save your RSVP. Please try again.' } });
  });
});

// RSVP names and phone numbers are private submission data, not site assets.
app.get('/rsvp.json', (_req, res) => res.sendStatus(404));
app.use(express.static(__dirname));

app.listen(port, () => {
  console.log(`Invitation site running at http://localhost:${port}`);
});
