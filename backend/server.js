import express from 'express';
import cors from 'cors';
import db, { initializeDatabase, parsePreorderItems } from './db.js';

initializeDatabase();

const app = express();
const PORT = Number(process.env.PORT) || 8000;

app.use(cors());
app.use(express.json());

function formatReservation(row) {
  if (!row) return null;
  return {
    ...row,
    id: Number(row.id),
    party_size: Number(row.party_size),
    table_id: row.table_id !== null && row.table_id !== undefined ? Number(row.table_id) : null,
    table_capacity: row.table_capacity !== null && row.table_capacity !== undefined ? Number(row.table_capacity) : null,
    preorder_items: parsePreorderItems(row.preorder_items),
  };
}

function formatTable(row) {
  if (!row) return null;
  return {
    ...row,
    id: Number(row.id),
    capacity: Number(row.capacity),
    active_reservation_id: row.active_reservation_id !== null && row.active_reservation_id !== undefined ? Number(row.active_reservation_id) : null,
    guest_party_size: row.guest_party_size !== null && row.guest_party_size !== undefined ? Number(row.guest_party_size) : null,
    guest_preorder_items: parsePreorderItems(row.guest_preorder_items),
  };
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'Arsalan Kitchen API',
    driver: 'sqlite',
    timestamp: new Date().toISOString(),
  });
});

// ============================================================
// TABLES ENDPOINTS
// ============================================================

app.get('/api/tables', (_req, res) => {
  try {
    const rows = db.prepare(`
      SELECT
        t.id,
        t.table_number,
        t.capacity,
        t.zone,
        t.shape,
        t.status,
        t.created_at,
        r.id AS active_reservation_id,
        r.customer_name AS current_guest,
        r.phone AS guest_phone,
        r.party_size AS guest_party_size,
        r.reservation_time AS current_booking_time,
        r.reservation_date AS current_booking_date,
        r.status AS current_reservation_status,
        r.special_requests AS guest_special_requests,
        r.preorder_items AS guest_preorder_items
      FROM tables t
      LEFT JOIN (
        SELECT r1.*
        FROM reservations r1
        INNER JOIN (
          SELECT table_id, MIN(id) AS min_id
          FROM reservations
          WHERE status IN ('confirmed', 'seated')
          GROUP BY table_id
        ) r2 ON r1.id = r2.min_id
      ) r ON t.id = r.table_id
      ORDER BY t.id ASC
    `).all();

    const data = rows.map(formatTable);
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    res.status(500).json({ success: false, message: `Failed to fetch tables: ${err.message}` });
  }
});

function handleUpdateTable(req, res) {
  const tableId = Number(req.params.id || req.body?.id || req.query?.id);
  const status = String(req.body?.status || '').trim().toLowerCase();
  const validStatuses = ['available', 'occupied', 'reserved'];

  if (!tableId || !validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: 'Valid table ID and status (available, occupied, reserved) are required.',
    });
  }

  try {
    const existing = db.prepare('SELECT * FROM tables WHERE id = ?').get(tableId);
    if (!existing) {
      return res.status(404).json({ success: false, message: `Table #${tableId} not found.` });
    }

    db.exec('BEGIN');
    try {
      db.prepare('UPDATE tables SET status = ? WHERE id = ?').run(status, tableId);

      if (status === 'available') {
        db.prepare(`
          UPDATE reservations
          SET status = 'completed'
          WHERE table_id = ? AND status IN ('confirmed', 'seated')
        `).run(tableId);
      } else if (status === 'occupied') {
        db.prepare(`
          UPDATE reservations
          SET status = 'seated'
          WHERE table_id = ? AND status = 'confirmed'
        `).run(tableId);
      }
      db.exec('COMMIT');
    } catch (txErr) {
      db.exec('ROLLBACK');
      throw txErr;
    }

    const updated = db.prepare(`
      SELECT
        t.*,
        r.id AS active_reservation_id,
        r.customer_name AS current_guest,
        r.reservation_time AS current_booking_time,
        r.status AS current_reservation_status,
        r.special_requests AS guest_special_requests,
        r.preorder_items AS guest_preorder_items
      FROM tables t
      LEFT JOIN reservations r ON t.id = r.table_id AND r.status IN ('confirmed', 'seated')
      WHERE t.id = ?
      LIMIT 1
    `).get(tableId);

    res.json({
      success: true,
      message: `Table ${existing.table_number} updated to ${status}.`,
      data: formatTable(updated),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: `Failed to update table: ${err.message}` });
  }
}

app.put('/api/tables', handleUpdateTable);
app.put('/api/tables/:id', handleUpdateTable);

// ============================================================
// RESERVATIONS ENDPOINTS
// ============================================================

app.get('/api/reservations', (req, res) => {
  try {
    const clauses = [];
    const params = [];

    if (req.query.date) {
      clauses.push('r.reservation_date = ?');
      params.push(String(req.query.date).trim());
    }
    if (req.query.status && req.query.status !== 'all') {
      clauses.push('r.status = ?');
      params.push(String(req.query.status).trim().toLowerCase());
    }
    if (req.query.search) {
      const q = `%${String(req.query.search).trim()}%`;
      clauses.push('(r.customer_name LIKE ? OR r.phone LIKE ? OR r.email LIKE ? OR t.table_number LIKE ?)');
      params.push(q, q, q, q);
    }

    let sql = `
      SELECT
        r.*,
        t.table_number,
        t.capacity AS table_capacity,
        t.zone AS table_zone,
        t.status AS table_status
      FROM reservations r
      LEFT JOIN tables t ON r.table_id = t.id
    `;
    if (clauses.length > 0) {
      sql += ` WHERE ${clauses.join(' AND ')}`;
    }
    sql += ' ORDER BY r.reservation_date DESC, r.reservation_time ASC, r.id DESC';

    const rows = db.prepare(sql).all(...params);
    const data = rows.map(formatReservation);
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    res.status(500).json({ success: false, message: `Failed to fetch reservations: ${err.message}` });
  }
});

app.post('/api/reservations', (req, res) => {
  const body = req.body || {};
  const customerName = String(body.customer_name || '').trim();
  const phone = String(body.phone || '').replace(/[^0-9+]/g, '').trim();
  const email = String(body.email || '').trim();
  const reservationDate = String(body.reservation_date || '').trim();
  const reservationTime = String(body.reservation_time || '').trim();
  const partySize = Number(body.party_size || 0);
  const specialRequests = String(body.special_requests || '').trim();
  const preorderItems = Array.isArray(body.preorder_items)
    ? body.preorder_items.map(String)
    : parsePreorderItems(body.preorder_items);
  const requestedTableId = body.table_id ? Number(body.table_id) : null;
  const initialStatus = ['confirmed', 'seated'].includes(String(body.status || '').toLowerCase())
    ? String(body.status).toLowerCase()
    : 'confirmed';

  const errors = [];
  if (customerName.length < 2) errors.push('Guest name must be at least 2 characters.');
  if (phone.length < 10) errors.push('Valid 10-digit phone number is required.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Valid email address is required.');
  if (!reservationDate) errors.push('Reservation date is required.');
  if (!reservationTime) errors.push('Reservation time is required.');
  if (partySize < 1) errors.push('Party size must be at least 1 guest.');

  if (errors.length > 0) {
    return res.status(422).json({ success: false, message: errors[0], errors });
  }

  try {
    let assignedTable = null;

    if (requestedTableId) {
      const table = db.prepare('SELECT * FROM tables WHERE id = ?').get(requestedTableId);
      if (!table) {
        return res.status(400).json({ success: false, message: `Table #${requestedTableId} does not exist.` });
      }
      if (Number(table.capacity) < partySize) {
        return res.status(400).json({
          success: false,
          message: `Table ${table.table_number} seats up to ${table.capacity} guests (party size: ${partySize}).`,
        });
      }
      if (table.status === 'occupied') {
        return res.status(409).json({
          success: false,
          message: `Table ${table.table_number} is currently occupied.`,
        });
      }
      assignedTable = table;
    } else {
      assignedTable = db.prepare(`
        SELECT * FROM tables
        WHERE status = 'available' AND capacity >= ?
        ORDER BY capacity ASC, id ASC
        LIMIT 1
      `).get(partySize);

      if (!assignedTable) {
        return res.status(400).json({
          success: false,
          message: `No available table fits a party of ${partySize}. Add guest to the Walk-in Waitlist or pick another slot.`,
        });
      }
    }

    let insertedId;
    db.exec('BEGIN');
    try {
      const info = db.prepare(`
        INSERT INTO reservations (
          customer_name, phone, email, reservation_date, reservation_time,
          party_size, special_requests, preorder_items, table_id, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        customerName,
        phone,
        email,
        reservationDate,
        reservationTime,
        partySize,
        specialRequests,
        JSON.stringify(preorderItems),
        assignedTable.id,
        initialStatus
      );
      insertedId = Number(info.lastInsertRowid);

      const newTableStatus = initialStatus === 'seated' ? 'occupied' : 'reserved';
      db.prepare('UPDATE tables SET status = ? WHERE id = ?').run(newTableStatus, assignedTable.id);
      db.exec('COMMIT');
    } catch (txErr) {
      db.exec('ROLLBACK');
      throw txErr;
    }

    const created = db.prepare(`
      SELECT r.*, t.table_number, t.capacity AS table_capacity, t.zone AS table_zone, t.status AS table_status
      FROM reservations r
      LEFT JOIN tables t ON r.table_id = t.id
      WHERE r.id = ?
    `).get(insertedId);

    res.status(201).json({
      success: true,
      message: `Reservation confirmed for ${customerName} — Table ${assignedTable.table_number} (${assignedTable.zone}) assigned.`,
      data: formatReservation(created),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: `Error creating reservation: ${err.message}` });
  }
});

function handleUpdateReservation(req, res) {
  const body = req.body || {};
  const resId = Number(req.params.id || body.id || req.query?.id);
  if (!resId) {
    return res.status(400).json({ success: false, message: 'Reservation ID is required.' });
  }

  try {
    const existing = db.prepare('SELECT * FROM reservations WHERE id = ?').get(resId);
    if (!existing) {
      return res.status(404).json({ success: false, message: `Reservation #${resId} not found.` });
    }

    const oldTableId = existing.table_id !== null ? Number(existing.table_id) : null;
    const customerName = body.customer_name !== undefined ? String(body.customer_name).trim() : existing.customer_name;
    const phone = body.phone !== undefined ? String(body.phone).trim() : existing.phone;
    const email = body.email !== undefined ? String(body.email).trim() : existing.email;
    const date = body.reservation_date !== undefined ? String(body.reservation_date).trim() : existing.reservation_date;
    const time = body.reservation_time !== undefined ? String(body.reservation_time).trim() : existing.reservation_time;
    const partySize = body.party_size !== undefined ? Number(body.party_size) : Number(existing.party_size);
    const specialRequests = body.special_requests !== undefined ? String(body.special_requests).trim() : existing.special_requests;
    const preorderItems = body.preorder_items !== undefined
      ? JSON.stringify(Array.isArray(body.preorder_items) ? body.preorder_items : parsePreorderItems(body.preorder_items))
      : existing.preorder_items;
    const newStatus = body.status !== undefined ? String(body.status).trim().toLowerCase() : existing.status;
    const newTableId = Object.prototype.hasOwnProperty.call(body, 'table_id')
      ? (body.table_id ? Number(body.table_id) : null)
      : oldTableId;

    const validStatuses = ['confirmed', 'seated', 'completed', 'cancelled'];
    if (!validStatuses.includes(newStatus)) {
      return res.status(400).json({ success: false, message: `Invalid status '${newStatus}'.` });
    }

    if (newTableId !== null && newTableId !== oldTableId) {
      const targetTable = db.prepare('SELECT * FROM tables WHERE id = ?').get(newTableId);
      if (!targetTable) {
        return res.status(400).json({ success: false, message: `Table #${newTableId} does not exist.` });
      }
      if (Number(targetTable.capacity) < partySize) {
        return res.status(400).json({
          success: false,
          message: `Table ${targetTable.table_number} seats up to ${targetTable.capacity} guests.`,
        });
      }
    }

    db.exec('BEGIN');
    try {
      db.prepare(`
        UPDATE reservations SET
          customer_name = ?, phone = ?, email = ?,
          reservation_date = ?, reservation_time = ?,
          party_size = ?, special_requests = ?,
          preorder_items = ?, table_id = ?, status = ?
        WHERE id = ?
      `).run(
        customerName, phone, email, date, time,
        partySize, specialRequests, preorderItems,
        newTableId, newStatus, resId
      );

      if (oldTableId !== null && oldTableId !== newTableId) {
        db.prepare("UPDATE tables SET status = 'available' WHERE id = ?").run(oldTableId);
      }

      if (newStatus === 'completed' || newStatus === 'cancelled') {
        const tableToFree = newTableId || oldTableId;
        if (tableToFree) {
          db.prepare("UPDATE tables SET status = 'available' WHERE id = ?").run(tableToFree);
        }
      } else if (newStatus === 'seated' && newTableId) {
        db.prepare("UPDATE tables SET status = 'occupied' WHERE id = ?").run(newTableId);
      } else if (newStatus === 'confirmed' && newTableId) {
        db.prepare("UPDATE tables SET status = 'reserved' WHERE id = ?").run(newTableId);
      }

      db.exec('COMMIT');
    } catch (txErr) {
      db.exec('ROLLBACK');
      throw txErr;
    }

    const updated = db.prepare(`
      SELECT r.*, t.table_number, t.capacity AS table_capacity, t.zone AS table_zone, t.status AS table_status
      FROM reservations r
      LEFT JOIN tables t ON r.table_id = t.id
      WHERE r.id = ?
    `).get(resId);

    res.json({
      success: true,
      message: `Reservation #${resId} updated (${newStatus}).`,
      data: formatReservation(updated),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: `Failed to update reservation: ${err.message}` });
  }
}

app.put('/api/reservations', handleUpdateReservation);
app.put('/api/reservations/:id', handleUpdateReservation);

function handleDeleteReservation(req, res) {
  const resId = Number(req.params.id || req.body?.id || req.query?.id);
  if (!resId) {
    return res.status(400).json({ success: false, message: 'Reservation ID is required.' });
  }

  try {
    const existing = db.prepare('SELECT * FROM reservations WHERE id = ?').get(resId);
    if (!existing) {
      return res.status(404).json({ success: false, message: `Reservation #${resId} not found.` });
    }

    db.exec('BEGIN');
    try {
      db.prepare('DELETE FROM reservations WHERE id = ?').run(resId);
      if (existing.table_id) {
        const other = db.prepare(`
          SELECT id FROM reservations
          WHERE table_id = ? AND status IN ('confirmed', 'seated')
          LIMIT 1
        `).get(existing.table_id);
        if (!other) {
          db.prepare("UPDATE tables SET status = 'available' WHERE id = ?").run(existing.table_id);
        }
      }
      db.exec('COMMIT');
    } catch (txErr) {
      db.exec('ROLLBACK');
      throw txErr;
    }

    res.json({
      success: true,
      message: `Reservation #${resId} for ${existing.customer_name} removed and table released.`,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: `Failed to delete reservation: ${err.message}` });
  }
}

app.delete('/api/reservations', handleDeleteReservation);
app.delete('/api/reservations/:id', handleDeleteReservation);

// ============================================================
// WAITLIST ENDPOINTS (Arsalan Kitchen Differentiator)
// ============================================================

app.get('/api/waitlist', (_req, res) => {
  try {
    const rows = db.prepare(`
      SELECT * FROM waitlist
      WHERE status = 'waiting'
      ORDER BY id ASC
    `).all();
    res.json({
      success: true,
      count: rows.length,
      data: rows.map(r => ({
        ...r,
        id: Number(r.id),
        party_size: Number(r.party_size),
        quoted_wait: Number(r.quoted_wait),
      })),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: `Failed to fetch waitlist: ${err.message}` });
  }
});

app.post('/api/waitlist', (req, res) => {
  const body = req.body || {};
  const guestName = String(body.guest_name || '').trim();
  const phone = String(body.phone || '').replace(/[^0-9+]/g, '').trim();
  const partySize = Number(body.party_size || 0);
  const preferredZone = String(body.preferred_zone || 'Any Zone').trim();
  const quotedWait = Number(body.quoted_wait || 15);
  const notes = String(body.notes || '').trim();

  if (guestName.length < 2 || phone.length < 10 || partySize < 1) {
    return res.status(422).json({
      success: false,
      message: 'Guest name, valid 10-digit phone, and party size are required.',
    });
  }

  try {
    const info = db.prepare(`
      INSERT INTO waitlist (guest_name, phone, party_size, preferred_zone, quoted_wait, notes, status)
      VALUES (?, ?, ?, ?, ?, ?, 'waiting')
    `).run(guestName, phone, partySize, preferredZone, quotedWait, notes);

    const created = db.prepare('SELECT * FROM waitlist WHERE id = ?').get(Number(info.lastInsertRowid));
    res.status(201).json({
      success: true,
      message: `${guestName} (Party of ${partySize}) added to walk-in queue.`,
      data: {
        ...created,
        id: Number(created.id),
        party_size: Number(created.party_size),
        quoted_wait: Number(created.quoted_wait),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: `Failed to add waitlist entry: ${err.message}` });
  }
});

app.post('/api/waitlist/:id/seat', (req, res) => {
  const waitId = Number(req.params.id);
  if (!waitId) {
    return res.status(400).json({ success: false, message: 'Waitlist ID is required.' });
  }

  try {
    const entry = db.prepare("SELECT * FROM waitlist WHERE id = ? AND status = 'waiting'").get(waitId);
    if (!entry) {
      return res.status(404).json({ success: false, message: 'Waitlist party not found or already seated.' });
    }

    // Prefer requested zone if specified, otherwise any available best-fit table
    let bestTable = null;
    if (entry.preferred_zone && entry.preferred_zone !== 'Any Zone') {
      bestTable = db.prepare(`
        SELECT * FROM tables
        WHERE status = 'available' AND capacity >= ? AND zone = ?
        ORDER BY capacity ASC, id ASC
        LIMIT 1
      `).get(entry.party_size, entry.preferred_zone);
    }
    if (!bestTable) {
      bestTable = db.prepare(`
        SELECT * FROM tables
        WHERE status = 'available' AND capacity >= ?
        ORDER BY capacity ASC, id ASC
        LIMIT 1
      `).get(entry.party_size);
    }

    if (!bestTable) {
      return res.status(409).json({
        success: false,
        message: `No available table fits a party of ${entry.party_size} right now.`,
      });
    }

    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    let reservationId;
    db.exec('BEGIN');
    try {
      const info = db.prepare(`
        INSERT INTO reservations (
          customer_name, phone, email, reservation_date, reservation_time,
          party_size, special_requests, preorder_items, table_id, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, '[]', ?, 'seated')
      `).run(
        entry.guest_name,
        entry.phone,
        'walkin@arsalankitchen.com',
        today,
        timeStr,
        entry.party_size,
        entry.notes ? `Walk-in: ${entry.notes}` : 'Walk-in seated from queue',
        bestTable.id
      );
      reservationId = Number(info.lastInsertRowid);

      db.prepare("UPDATE tables SET status = 'occupied' WHERE id = ?").run(bestTable.id);
      db.prepare("UPDATE waitlist SET status = 'seated' WHERE id = ?").run(waitId);
      db.exec('COMMIT');
    } catch (txErr) {
      db.exec('ROLLBACK');
      throw txErr;
    }

    const createdRes = db.prepare(`
      SELECT r.*, t.table_number, t.capacity AS table_capacity, t.zone AS table_zone, t.status AS table_status
      FROM reservations r
      LEFT JOIN tables t ON r.table_id = t.id
      WHERE r.id = ?
    `).get(reservationId);

    res.json({
      success: true,
      message: `${entry.guest_name} seated at Table ${bestTable.table_number} (${bestTable.zone}).`,
      data: formatReservation(createdRes),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: `Failed to seat waitlist party: ${err.message}` });
  }
});

app.delete('/api/waitlist/:id', (req, res) => {
  const waitId = Number(req.params.id);
  if (!waitId) {
    return res.status(400).json({ success: false, message: 'Waitlist ID is required.' });
  }
  try {
    const existing = db.prepare('SELECT * FROM waitlist WHERE id = ?').get(waitId);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Waitlist entry not found.' });
    }
    db.prepare('DELETE FROM waitlist WHERE id = ?').run(waitId);
    res.json({ success: true, message: `${existing.guest_name} removed from waitlist.` });
  } catch (err) {
    res.status(500).json({ success: false, message: `Failed to remove waitlist entry: ${err.message}` });
  }
});

app.listen(PORT, () => {
  console.log(`Arsalan Kitchen API listening on http://localhost:${PORT}`);
});
