import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbDir = path.join(__dirname, 'database');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'arsalan_kitchen.sqlite');
const db = new DatabaseSync(dbPath);

db.exec('PRAGMA foreign_keys = ON;');

function todayISO() {
  return new Date().toISOString().split('T')[0];
}

export function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS tables (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      table_number TEXT NOT NULL UNIQUE,
      capacity INTEGER NOT NULL,
      zone TEXT NOT NULL,
      shape TEXT NOT NULL DEFAULT 'square',
      status TEXT NOT NULL DEFAULT 'available',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS reservations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      reservation_date TEXT NOT NULL,
      reservation_time TEXT NOT NULL,
      party_size INTEGER NOT NULL,
      special_requests TEXT DEFAULT '',
      preorder_items TEXT DEFAULT '[]',
      table_id INTEGER,
      status TEXT NOT NULL DEFAULT 'confirmed',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (table_id) REFERENCES tables(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS waitlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guest_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      party_size INTEGER NOT NULL,
      preferred_zone TEXT DEFAULT 'Any Zone',
      quoted_wait INTEGER NOT NULL DEFAULT 15,
      notes TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'waiting',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const tableCount = db.prepare('SELECT COUNT(*) AS count FROM tables').get().count;
  if (tableCount === 0) {
    const insertTable = db.prepare(
      'INSERT INTO tables (id, table_number, capacity, zone, shape, status) VALUES (?, ?, ?, ?, ?, ?)'
    );

    const seedTables = [
      [1, 'A-1', 2, 'Diwan Hall', 'round', 'available'],
      [2, 'A-2', 4, 'Diwan Hall', 'square', 'reserved'],
      [3, 'A-3', 4, 'Diwan Hall', 'square', 'occupied'],
      [4, 'A-4', 6, 'Diwan Hall', 'banquet', 'occupied'],
      [5, 'A-5', 2, 'Zaffran Veranda', 'round', 'reserved'],
      [6, 'A-6', 4, 'Zaffran Veranda', 'square', 'available'],
      [7, 'A-7', 6, 'Zaffran Veranda', 'banquet', 'available'],
      [8, 'A-8', 8, 'Zaffran Veranda', 'majlis', 'available'],
      [9, 'A-9', 4, 'Shahi Dastarkhwan', 'square', 'available'],
      [10, 'A-10', 6, 'Shahi Dastarkhwan', 'banquet', 'reserved'],
      [11, 'A-11', 8, 'Shahi Dastarkhwan', 'majlis', 'occupied'],
      [12, 'A-12', 8, 'Shahi Dastarkhwan', 'majlis', 'available'],
    ];

    for (const row of seedTables) {
      insertTable.run(...row);
    }
  }

  const resCount = db.prepare('SELECT COUNT(*) AS count FROM reservations').get().count;
  if (resCount === 0) {
    const today = todayISO();
    const insertRes = db.prepare(`
      INSERT INTO reservations (
        customer_name, phone, email, reservation_date, reservation_time,
        party_size, special_requests, preorder_items, table_id, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seedReservations = [
      [
        'Farhan Siddiqui',
        '9830145620',
        'farhan.siddiqui@example.com',
        today,
        '19:30',
        4,
        'Corner booth near brass lamps, extra mirchi salan',
        JSON.stringify(['Royal Mutton Dum Biryani', 'Awadhi Galouti Platter']),
        2,
        'confirmed',
      ],
      [
        'Meera Chatterjee',
        '9831290441',
        'meera.chatterjee@example.com',
        today,
        '20:00',
        2,
        'Anniversary Setup, Quiet Alcove',
        JSON.stringify(['Murgh Reshmi Kebab', 'Shahi Zafrani Firni']),
        5,
        'confirmed',
      ],
      [
        'Kabir Malhotra',
        '9874512098',
        'kabir.m@example.com',
        today,
        '20:30',
        6,
        'Family celebration, Birthday Dessert',
        JSON.stringify(['Royal Mutton Dum Biryani', 'Nihari Khas', 'Shahi Zafrani Firni']),
        10,
        'confirmed',
      ],
      [
        'Zoya Rahman',
        '9903122487',
        'zoya.rahman@example.com',
        today,
        '19:00',
        4,
        'Halal Certified, Mild / Kids Friendly',
        JSON.stringify(['Murgh Reshmi Kebab']),
        3,
        'seated',
      ],
      [
        'Devansh Banerjee',
        '9830077211',
        'devansh.b@example.com',
        today,
        '19:15',
        6,
        'Signature Dum Platter for the table',
        JSON.stringify(['Royal Mutton Dum Biryani', 'Awadhi Galouti Platter']),
        4,
        'seated',
      ],
      [
        'Nadia Qureshi',
        '9836411890',
        'nadia.qureshi@example.com',
        today,
        '13:00',
        8,
        'Corporate lunch, Shahi Dastarkhwan',
        JSON.stringify(['Royal Mutton Dum Biryani', 'Nihari Khas']),
        11,
        'seated',
      ],
    ];

    for (const row of seedReservations) {
      insertRes.run(...row);
    }
  }

  const waitCount = db.prepare('SELECT COUNT(*) AS count FROM waitlist').get().count;
  if (waitCount === 0) {
    const insertWait = db.prepare(`
      INSERT INTO waitlist (guest_name, phone, party_size, preferred_zone, quoted_wait, notes, status)
      VALUES (?, ?, ?, ?, ?, ?, 'waiting')
    `);

    const seedWaitlist = [
      ['Riya Sen', '9831044512', 4, 'Diwan Hall', 15, 'Prefers window table if opening soon'],
      ['Imran Akhtar', '9830881920', 2, 'Zaffran Veranda', 10, 'Walk-in for kebabs & biryani'],
      ['Samarth Roy', '9874099231', 6, 'Shahi Dastarkhwan', 25, 'Celebrating promotion with family'],
    ];

    for (const row of seedWaitlist) {
      insertWait.run(...row);
    }
  }
}

export function parsePreorderItems(raw) {
  if (Array.isArray(raw)) return raw;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default db;
