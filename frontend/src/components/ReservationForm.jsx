import React, { useState, useMemo } from 'react';
import { Sparkles, Check, AlertCircle, Utensils, CalendarCheck2 } from 'lucide-react';
import { useKitchen, SIGNATURE_DISHES } from '../context/KitchenContext';
import styles from './ReservationForm.module.css';

const LUNCH_SLOTS = ['12:00', '12:30', '13:00', '13:30', '14:00', '14:30'];
const DINNER_SLOTS = ['19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00'];
const PARTY_SIZES = [1, 2, 3, 4, 5, 6, 8];

const REQUEST_CHIPS = [
  'Halal Certified',
  'Anniversary Setup',
  'Birthday Dessert',
  'Quiet Alcove',
  'Window View',
  'High Chair',
  'Mild / Kids Friendly',
  'Extra Mirchi Salan',
];

export default function ReservationForm({ onFinished, compact = false }) {
  const { tables, findBestTable, createReservation, loading } = useKitchen();
  const todayStr = new Date().toISOString().split('T')[0];

  const [formData, setFormData] = useState({
    customer_name: '',
    phone: '',
    email: '',
    reservation_date: todayStr,
    reservation_time: '19:30',
    party_size: 4,
    table_id: '',
    special_requests: '',
  });
  const [slotPeriod, setSlotPeriod] = useState('dinner');
  const [selectedTags, setSelectedTags] = useState([]);
  const [selectedDishes, setSelectedDishes] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const previewTable = useMemo(() => {
    if (formData.table_id) {
      return tables.find(t => t.id === Number(formData.table_id)) || null;
    }
    return findBestTable(formData.party_size);
  }, [formData.table_id, formData.party_size, tables, findBestTable]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
  };

  const toggleTag = (tag) => {
    const next = selectedTags.includes(tag)
      ? selectedTags.filter(t => t !== tag)
      : [...selectedTags, tag];
    setSelectedTags(next);

    const custom = formData.special_requests
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !REQUEST_CHIPS.includes(s));
    setFormData(prev => ({ ...prev, special_requests: [...next, ...custom].join(', ') }));
  };

  const toggleDish = (dishName) => {
    setSelectedDishes(prev =>
      prev.includes(dishName) ? prev.filter(d => d !== dishName) : [...prev, dishName]
    );
  };

  const validate = () => {
    const errs = {};
    if (formData.customer_name.trim().length < 2) {
      errs.customer_name = 'Enter guest full name (min 2 characters).';
    }
    const cleanPhone = formData.phone.replace(/[^0-9]/g, '');
    if (cleanPhone.length < 10) {
      errs.phone = 'Enter a valid 10-digit phone number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    if (!formData.reservation_date || formData.reservation_date < todayStr) {
      errs.reservation_date = 'Select today or a future date.';
    }
    if (!formData.reservation_time) {
      errs.reservation_time = 'Select a dining time slot.';
    }
    if (formData.table_id) {
      const tbl = tables.find(t => t.id === Number(formData.table_id));
      if (tbl && tbl.capacity < Number(formData.party_size)) {
        errs.table_id = `Table ${tbl.table_number} seats max ${tbl.capacity} guests.`;
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);

    const res = await createReservation({
      customer_name: formData.customer_name.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      reservation_date: formData.reservation_date,
      reservation_time: formData.reservation_time,
      party_size: Number(formData.party_size),
      table_id: formData.table_id ? Number(formData.table_id) : null,
      special_requests: formData.special_requests.trim(),
      preorder_items: selectedDishes,
      status: 'confirmed',
    });

    setSubmitting(false);
    if (res?.success) {
      setFormData({
        customer_name: '',
        phone: '',
        email: '',
        reservation_date: todayStr,
        reservation_time: '19:30',
        party_size: 4,
        table_id: '',
        special_requests: '',
      });
      setSelectedTags([]);
      setSelectedDishes([]);
      if (onFinished) onFinished();
    }
  };

  const activeSlots = slotPeriod === 'lunch' ? LUNCH_SLOTS : DINNER_SLOTS;

  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <h2 className={styles.title}>
          {compact ? 'Quick Table Booking' : 'Reserve a Table at Arsalan Kitchen'}
        </h2>
        <p className={styles.subtitle}>
          Auto-matches the closest available capacity across Diwan Hall, Zaffran Veranda, or Shahi Dastarkhwan.
        </p>
      </div>

      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        {/* Guest Name */}
        <div className={styles.field}>
          <label htmlFor="res-name" className={styles.label}>
            Guest Name <span className={styles.req}>*</span>
          </label>
          <input
            id="res-name"
            type="text"
            name="customer_name"
            placeholder="e.g. Tariq Hussain"
            value={formData.customer_name}
            onChange={handleChange}
            className={`${styles.input} ${errors.customer_name ? styles.inputErr : ''}`}
          />
          {errors.customer_name && <span className={styles.errText}>{errors.customer_name}</span>}
        </div>

        {/* Phone + Email */}
        <div className={styles.twoCol}>
          <div className={styles.field}>
            <label htmlFor="res-phone" className={styles.label}>
              Phone <span className={styles.req}>*</span>
            </label>
            <div className={styles.phoneWrap}>
              <span className={styles.phonePrefix}>+91</span>
              <input
                id="res-phone"
                type="tel"
                name="phone"
                maxLength={12}
                placeholder="9830145620"
                value={formData.phone}
                onChange={handleChange}
                className={`${styles.input} ${styles.phoneInput} ${errors.phone ? styles.inputErr : ''}`}
              />
            </div>
            {errors.phone && <span className={styles.errText}>{errors.phone}</span>}
          </div>

          <div className={styles.field}>
            <label htmlFor="res-email" className={styles.label}>
              Email <span className={styles.req}>*</span>
            </label>
            <input
              id="res-email"
              type="email"
              name="email"
              placeholder="guest@example.com"
              value={formData.email}
              onChange={handleChange}
              className={`${styles.input} ${errors.email ? styles.inputErr : ''}`}
            />
            {errors.email && <span className={styles.errText}>{errors.email}</span>}
          </div>
        </div>

        {/* Date & Party Size Pills */}
        <div className={styles.field}>
          <label htmlFor="res-date" className={styles.label}>
            Date <span className={styles.req}>*</span>
          </label>
          <input
            id="res-date"
            type="date"
            name="reservation_date"
            min={todayStr}
            value={formData.reservation_date}
            onChange={handleChange}
            className={`${styles.input} ${errors.reservation_date ? styles.inputErr : ''}`}
          />
          {errors.reservation_date && <span className={styles.errText}>{errors.reservation_date}</span>}
        </div>

        <div className={styles.field}>
          <label className={styles.label}>
            Party Size <span className={styles.req}>*</span>
          </label>
          <div className={styles.pillRow}>
            {PARTY_SIZES.map(size => (
              <button
                key={size}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, party_size: size }))}
                className={`${styles.sizePill} ${Number(formData.party_size) === size ? styles.pillActive : ''} tabular`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Time Slot Grid */}
        <div className={styles.field}>
          <div className={styles.labelRow}>
            <label className={styles.label}>
              Service Time <span className={styles.req}>*</span>
            </label>
            <div className={styles.periodToggle}>
              <button
                type="button"
                onClick={() => {
                  setSlotPeriod('lunch');
                  setFormData(prev => ({ ...prev, reservation_time: '13:00' }));
                }}
                className={`${styles.periodBtn} ${slotPeriod === 'lunch' ? styles.periodActive : ''}`}
              >
                Lunch
              </button>
              <button
                type="button"
                onClick={() => {
                  setSlotPeriod('dinner');
                  setFormData(prev => ({ ...prev, reservation_time: '19:30' }));
                }}
                className={`${styles.periodBtn} ${slotPeriod === 'dinner' ? styles.periodActive : ''}`}
              >
                Dinner
              </button>
            </div>
          </div>

          <div className={styles.slotGrid}>
            {activeSlots.map(slot => (
              <button
                key={slot}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, reservation_time: slot }))}
                className={`${styles.slotBtn} ${formData.reservation_time === slot ? styles.pillActive : ''} tabular`}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>

        {/* Smart Best-Fit Preview Banner */}
        <div className={`${styles.previewBox} ${previewTable ? styles.previewOk : styles.previewWarn}`}>
          {previewTable ? (
            <>
              <Sparkles size={15} strokeWidth={1.75} />
              <span>
                {formData.table_id ? 'Selected: ' : 'Best-fit auto-assign: '}
                <strong>
                  Table {previewTable.table_number} · {previewTable.zone}
                </strong>{' '}
                ({previewTable.capacity} seats)
              </span>
            </>
          ) : (
            <>
              <AlertCircle size={15} strokeWidth={1.75} />
              <span>
                No open table fits {formData.party_size} guests right now. Try Walk-in Waitlist or select a table below.
              </span>
            </>
          )}
        </div>

        {/* Manual Table Override */}
        <div className={styles.field}>
          <label htmlFor="res-table" className={styles.label}>
            Table Preference <span className={styles.opt}>(Optional override)</span>
          </label>
          <select
            id="res-table"
            name="table_id"
            value={formData.table_id}
            onChange={handleChange}
            className={`${styles.select} ${errors.table_id ? styles.inputErr : ''}`}
          >
            <option value="">Auto-assign closest available table</option>
            {tables.map(tbl => {
              const tooSmall = tbl.capacity < Number(formData.party_size);
              const busy = tbl.status === 'occupied';
              return (
                <option key={tbl.id} value={tbl.id} disabled={tooSmall || busy}>
                  {tbl.table_number} ({tbl.zone}) • {tbl.capacity} seats — {tbl.status}
                </option>
              );
            })}
          </select>
          {errors.table_id && <span className={styles.errText}>{errors.table_id}</span>}
        </div>

        {/* Signature Dish Pre-Order Selector (Arsalan Kitchen Exclusive) */}
        <div className={styles.field}>
          <label className={styles.label}>
            <span className={styles.inlineLabel}>
              <Utensils size={13} strokeWidth={1.75} />
              Signature Dum &amp; Kebab Pre-Order
            </span>
            <span className={styles.opt}>(Optional)</span>
          </label>
          <div className={styles.dishGrid}>
            {SIGNATURE_DISHES.map(dish => {
              const active = selectedDishes.includes(dish.name);
              return (
                <button
                  key={dish.id}
                  type="button"
                  onClick={() => toggleDish(dish.name)}
                  className={`${styles.dishChip} ${active ? styles.dishChipActive : ''}`}
                >
                  {active && <Check size={12} strokeWidth={2.25} />}
                  <span>{dish.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Special Requests & Chips */}
        <div className={styles.field}>
          <label htmlFor="res-notes" className={styles.label}>
            Hospitality Notes
          </label>
          <div className={styles.chipRow}>
            {REQUEST_CHIPS.map(tag => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`${styles.chip} ${active ? styles.chipActive : ''}`}
                >
                  {active ? '✓ ' : '+ '}
                  {tag}
                </button>
              );
            })}
          </div>
          <textarea
            id="res-notes"
            name="special_requests"
            rows={2}
            placeholder="Allergies, seating preference, celebration notes..."
            value={formData.special_requests}
            onChange={handleChange}
            className={styles.textarea}
          />
        </div>

        <button
          type="submit"
          disabled={submitting || loading}
          className={`btn-primary ${styles.submitBtn}`}
        >
          <CalendarCheck2 size={16} strokeWidth={2} />
          <span>{submitting ? 'Confirming Reservation...' : 'Confirm Reservation'}</span>
        </button>
      </form>
    </section>
  );
}
