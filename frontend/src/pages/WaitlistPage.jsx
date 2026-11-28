import React, { useState } from 'react';
import { Clock, Users, Phone, MapPin, CheckCircle2, Trash2, UserPlus, Sparkles } from 'lucide-react';
import { useKitchen, DINING_ZONES } from '../context/KitchenContext';
import styles from './WaitlistPage.module.css';

export default function WaitlistPage() {
  const {
    waitlist,
    availableCount,
    openSeats,
    findBestTable,
    addWaitlistEntry,
    seatWaitlistParty,
    removeWaitlistEntry,
  } = useKitchen();

  const [form, setForm] = useState({
    guest_name: '',
    phone: '',
    party_size: 2,
    preferred_zone: 'Any Zone',
    quoted_wait: 15,
    notes: '',
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanPhone = form.phone.replace(/[^0-9]/g, '');
    if (form.guest_name.trim().length < 2 || cleanPhone.length < 10) {
      setError('Enter guest name and a valid 10-digit phone number.');
      return;
    }
    setError('');
    await addWaitlistEntry({
      ...form,
      guest_name: form.guest_name.trim(),
      phone: form.phone.trim(),
      party_size: Number(form.party_size),
      quoted_wait: Number(form.quoted_wait),
    });
    setForm({
      guest_name: '',
      phone: '',
      party_size: 2,
      preferred_zone: 'Any Zone',
      quoted_wait: 15,
      notes: '',
    });
  };

  return (
    <div className={styles.page}>
      <div className={styles.pageHead}>
        <div>
          <h1 className={styles.heading}>Walk-in Waitlist Queue</h1>
          <p className={styles.sub}>
            Queue arriving walk-in parties and seat them directly onto the closest matching open table.
          </p>
        </div>

        <div className={styles.liveSummary}>
          <span className="badge badge-available">
            <span className="badge-dot" /> {availableCount} Tables Free ({openSeats} seats)
          </span>
          <span className="badge badge-reserved">
            <span className="badge-dot" /> {waitlist.length} Parties Waiting
          </span>
        </div>
      </div>

      <div className={styles.layout}>
        {/* Add Walk-in Form */}
        <section className={styles.formPanel}>
          <h2 className={styles.panelTitle}>Add Walk-in Party</h2>
          <p className={styles.panelSub}>Quote an estimated wait time and log their zone preference.</p>

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.field}>
              <label htmlFor="wl-name" className={styles.label}>Guest Name</label>
              <input
                id="wl-name"
                type="text"
                placeholder="e.g. Riya Sen"
                value={form.guest_name}
                onChange={e => setForm({ ...form, guest_name: e.target.value })}
                className={styles.input}
              />
            </div>

            <div className={styles.twoCol}>
              <div className={styles.field}>
                <label htmlFor="wl-phone" className={styles.label}>Phone (+91)</label>
                <input
                  id="wl-phone"
                  type="tel"
                  maxLength={12}
                  placeholder="9831044512"
                  value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })}
                  className={styles.input}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="wl-size" className={styles.label}>Party Size</label>
                <select
                  id="wl-size"
                  value={form.party_size}
                  onChange={e => setForm({ ...form, party_size: Number(e.target.value) })}
                  className={styles.input}
                >
                  {[1, 2, 3, 4, 5, 6, 8].map(n => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Guest' : 'Guests'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className={styles.twoCol}>
              <div className={styles.field}>
                <label htmlFor="wl-zone" className={styles.label}>Preferred Zone</label>
                <select
                  id="wl-zone"
                  value={form.preferred_zone}
                  onChange={e => setForm({ ...form, preferred_zone: e.target.value })}
                  className={styles.input}
                >
                  <option value="Any Zone">Any Zone</option>
                  {DINING_ZONES.map(z => (
                    <option key={z.id} value={z.id}>
                      {z.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.field}>
                <label htmlFor="wl-wait" className={styles.label}>Quoted Wait</label>
                <select
                  id="wl-wait"
                  value={form.quoted_wait}
                  onChange={e => setForm({ ...form, quoted_wait: Number(e.target.value) })}
                  className={styles.input}
                >
                  {[10, 15, 20, 25, 30, 45].map(m => (
                    <option key={m} value={m}>
                      {m} mins
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="wl-notes" className={styles.label}>Notes</label>
              <input
                id="wl-notes"
                type="text"
                placeholder="e.g. Prefers courtyard seating"
                value={form.notes}
                onChange={e => setForm({ ...form, notes: e.target.value })}
                className={styles.input}
              />
            </div>

            {error && <div className={styles.errText}>{error}</div>}

            <button type="submit" className="btn-primary" style={{ width: '100%' }}>
              <UserPlus size={15} strokeWidth={2} />
              <span>Add to Queue</span>
            </button>
          </form>
        </section>

        {/* Queue List */}
        <section className={styles.queuePanel}>
          <div className={styles.queueHead}>
            <h2 className={styles.panelTitle}>Active Walk-in Queue</h2>
            <span className={styles.queueHint}>One click seats the party at the best-fit open table</span>
          </div>

          {waitlist.length === 0 ? (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>No walk-in guests waiting</p>
              <p className={styles.emptySub}>All arriving guests have been seated or cleared.</p>
            </div>
          ) : (
            <div className={styles.queueList}>
              {waitlist.map((entry, idx) => {
                const match = findBestTable(entry.party_size, entry.preferred_zone);
                return (
                  <article key={entry.id} className={styles.queueCard}>
                    <div className={`${styles.rank} tabular`}>#{idx + 1}</div>

                    <div className={styles.guestInfo}>
                      <div className={styles.nameRow}>
                        <strong>{entry.guest_name}</strong>
                        <span className={`${styles.metaChip} tabular`}>
                          <Users size={12} strokeWidth={1.75} /> {entry.party_size} guests
                        </span>
                        <span className={`${styles.metaChip} tabular`}>
                          <Clock size={12} strokeWidth={1.75} /> ~{entry.quoted_wait}m wait
                        </span>
                      </div>

                      <div className={styles.subRow}>
                        <span className="tabular">
                          <Phone size={12} strokeWidth={1.75} /> +91 {entry.phone}
                        </span>
                        <span>
                          <MapPin size={12} strokeWidth={1.75} /> {entry.preferred_zone}
                        </span>
                      </div>

                      {entry.notes && <p className={styles.notes}>{entry.notes}</p>}

                      <div className={styles.matchRow}>
                        {match ? (
                          <span className={styles.matchReady}>
                            <Sparkles size={12} strokeWidth={1.75} />
                            Ready now: Table {match.table_number} ({match.zone} • {match.capacity} seats)
                          </span>
                        ) : (
                          <span className={styles.matchWait}>
                            Waiting for a {entry.party_size}+ seat table to clear
                          </span>
                        )}
                      </div>
                    </div>

                    <div className={styles.cardBtns}>
                      <button
                        type="button"
                        disabled={!match}
                        onClick={() => seatWaitlistParty(entry.id)}
                        className="btn-primary"
                      >
                        <CheckCircle2 size={15} strokeWidth={2} />
                        <span>Seat at {match ? match.table_number : 'Table'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeWaitlistEntry(entry.id)}
                        className={styles.removeBtn}
                        aria-label={`Remove ${entry.guest_name} from waitlist`}
                      >
                        <Trash2 size={15} strokeWidth={1.75} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
