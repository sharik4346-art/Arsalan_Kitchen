import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Download,
  CalendarPlus,
  Phone,
  Mail,
  Users,
  Calendar,
  Clock,
  Utensils,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  LogOut,
  Ban,
} from 'lucide-react';
import { useKitchen } from '../context/KitchenContext';
import styles from './ReservationsPage.module.css';

export default function ReservationsPage() {
  const { reservations, tables, updateReservation, deleteReservation } = useKitchen();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [statusTab, setStatusTab] = useState('all');
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setEditing(null);
    };
    if (editing) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editing]);

  const counts = {
    all: reservations.length,
    confirmed: reservations.filter(r => r.status === 'confirmed').length,
    seated: reservations.filter(r => r.status === 'seated').length,
    completed: reservations.filter(r => r.status === 'completed').length,
    cancelled: reservations.filter(r => r.status === 'cancelled').length,
  };

  const filtered = reservations.filter(res => {
    if (statusTab !== 'all' && res.status !== statusTab) return false;
    if (filterDate && res.reservation_date !== filterDate) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const hit =
        res.customer_name?.toLowerCase().includes(q) ||
        res.phone?.toLowerCase().includes(q) ||
        res.email?.toLowerCase().includes(q) ||
        res.table_number?.toLowerCase().includes(q);
      if (!hit) return false;
    }
    return true;
  });

  const handleExportCSV = () => {
    const headers = ['ID', 'Guest', 'Phone', 'Email', 'Date', 'Time', 'Party Size', 'Table', 'Zone', 'Status', 'Pre-Orders', 'Notes'];
    const rows = filtered.map(r => [
      r.id,
      `"${(r.customer_name || '').replace(/"/g, '""')}"`,
      r.phone,
      r.email,
      r.reservation_date,
      r.reservation_time,
      r.party_size,
      r.table_number || 'Unassigned',
      r.table_zone || '',
      r.status,
      `"${(r.preorder_items || []).join('; ')}"`,
      `"${(r.special_requests || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `arsalan-kitchen-reservations-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleStatusChange = async (res, status) => {
    await updateReservation({ ...res, status });
  };

  const handleDelete = async (resId) => {
    if (window.confirm(`Remove reservation #${resId} and release its table immediately?`)) {
      await deleteReservation(resId);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editing) return;
    await updateReservation(editing);
    setEditing(null);
  };

  return (
    <div className={styles.page}>
      <div className={styles.pageHead}>
        <div>
          <h1 className={styles.heading}>Reservations Ledger</h1>
          <p className={styles.sub}>
            Search guest bookings, seat arrivals, inspect signature pre-orders, and export shift reports.
          </p>
        </div>

        <div className={styles.headActions}>
          <button type="button" onClick={handleExportCSV} className="btn-outline">
            <Download size={15} strokeWidth={1.75} />
            <span>Export CSV</span>
          </button>
          <Link to="/new-reservation" className="btn-primary">
            <CalendarPlus size={15} strokeWidth={2} />
            <span>New Booking</span>
          </Link>
        </div>
      </div>

      {/* Filter Bar */}
      <div className={styles.filterPanel}>
        <div className={styles.filterTop}>
          <div className={styles.searchWrap}>
            <Search size={15} strokeWidth={1.75} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search guest name, phone, email, or table (e.g. A-2)..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          <div className={styles.dateWrap}>
            <input
              type="date"
              value={filterDate}
              onChange={e => setFilterDate(e.target.value)}
              className={styles.dateInput}
              aria-label="Filter by reservation date"
            />
            {filterDate && (
              <button type="button" onClick={() => setFilterDate('')} className="btn-outline">
                Clear
              </button>
            )}
          </div>
        </div>

        <div className={styles.tabs} role="tablist" aria-label="Filter by booking status">
          {[
            { id: 'all', label: 'All' },
            { id: 'confirmed', label: 'Confirmed' },
            { id: 'seated', label: 'Seated' },
            { id: 'completed', label: 'Completed' },
            { id: 'cancelled', label: 'Cancelled' },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={statusTab === tab.id}
              onClick={() => setStatusTab(tab.id)}
              className={`${styles.tab} ${statusTab === tab.id ? styles.tabActive : ''}`}
            >
              <span>{tab.label}</span>
              <span className={`${styles.tabCount} tabular`}>{counts[tab.id]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Reservations List */}
      {filtered.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>No matching reservations</p>
          <p className={styles.emptySub}>
            Adjust your search query or date filter, or create a fresh table booking.
          </p>
          {(searchTerm || filterDate || statusTab !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setFilterDate('');
                setStatusTab('all');
              }}
              className="btn-outline"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className={styles.list}>
          {filtered.map(res => {
            const badgeClass =
              res.status === 'confirmed'
                ? 'badge-reserved'
                : res.status === 'seated'
                ? 'badge-seated'
                : res.status === 'completed'
                ? 'badge-completed'
                : 'badge-cancelled';
            const preorders = Array.isArray(res.preorder_items) ? res.preorder_items : [];

            return (
              <article key={res.id} className={styles.rowCard}>
                {/* Guest & Contact */}
                <div className={styles.colGuest}>
                  <div className={styles.nameRow}>
                    <span className={styles.guestName}>{res.customer_name}</span>
                    <span className={`badge ${badgeClass}`}>
                      <span className="badge-dot" />
                      {res.status}
                    </span>
                  </div>
                  <div className={styles.contactRow}>
                    <span className="tabular">
                      <Phone size={12} strokeWidth={1.75} /> +91 {res.phone}
                    </span>
                    <span>
                      <Mail size={12} strokeWidth={1.75} /> {res.email}
                    </span>
                  </div>
                </div>

                {/* Schedule & Party */}
                <div className={styles.colTime}>
                  <div className={`${styles.timeLine} tabular`}>
                    <Calendar size={13} strokeWidth={1.75} />
                    <span>{res.reservation_date}</span>
                    <Clock size={13} strokeWidth={1.75} />
                    <span>{res.reservation_time?.slice(0, 5)}</span>
                  </div>
                  <div className={`${styles.partyLine} tabular`}>
                    <Users size={13} strokeWidth={1.75} />
                    <span>
                      Party of <strong>{res.party_size}</strong>
                    </span>
                  </div>
                </div>

                {/* Table Assignment */}
                <div className={styles.colTable}>
                  <span className={styles.tablePill}>
                    {res.table_number ? `Table ${res.table_number}` : 'Unassigned'}
                  </span>
                  <span className={styles.zoneLabel}>{res.table_zone || 'Pending'}</span>
                </div>

                {/* Pre-Orders & Notes */}
                <div className={styles.colNotes}>
                  {preorders.length > 0 && (
                    <div className={styles.dishList}>
                      {preorders.map(dish => (
                        <span key={dish} className="dish-pill">
                          <Utensils size={11} strokeWidth={1.75} />
                          {dish}
                        </span>
                      ))}
                    </div>
                  )}
                  <p className={styles.noteText}>
                    {res.special_requests || 'Standard dining service'}
                  </p>
                </div>

                {/* Actions */}
                <div className={styles.colActions}>
                  {res.status === 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(res, 'seated')}
                      className={`${styles.actBtn} ${styles.actPrimary}`}
                    >
                      <CheckCircle2 size={13} strokeWidth={1.75} />
                      <span>Seat</span>
                    </button>
                  )}

                  {res.status === 'seated' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(res, 'completed')}
                      className={`${styles.actBtn} ${styles.actPrimary}`}
                    >
                      <LogOut size={13} strokeWidth={1.75} />
                      <span>Complete</span>
                    </button>
                  )}

                  {res.status !== 'completed' && res.status !== 'cancelled' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(res, 'cancelled')}
                      className={styles.actBtn}
                      title="Cancel booking"
                    >
                      <Ban size={13} strokeWidth={1.75} />
                      <span>Cancel</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setEditing({ ...res })}
                    className={styles.iconActBtn}
                    title="Edit reservation"
                    aria-label={`Edit reservation ${res.id}`}
                  >
                    <Pencil size={14} strokeWidth={1.75} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(res.id)}
                    className={`${styles.iconActBtn} ${styles.dangerBtn}`}
                    title="Delete reservation"
                    aria-label={`Delete reservation ${res.id}`}
                  >
                    <Trash2 size={14} strokeWidth={1.75} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Slide-Over Edit Drawer */}
      {editing && (
        <div
          className={styles.drawerBackdrop}
          onClick={() => setEditing(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-drawer-title"
        >
          <div className={styles.drawer} onClick={e => e.stopPropagation()}>
            <div className={styles.drawerHead}>
              <div>
                <h2 id="edit-drawer-title" className={styles.drawerTitle}>
                  Edit Reservation #{editing.id}
                </h2>
                <p className={styles.drawerSub}>Update guest details, table assignment, or status.</p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className={styles.closeBtn}
                aria-label="Close drawer"
              >
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className={styles.drawerForm}>
              <div className={styles.field}>
                <label className={styles.label}>Guest Name</label>
                <input
                  type="text"
                  required
                  value={editing.customer_name}
                  onChange={e => setEditing({ ...editing, customer_name: e.target.value })}
                  className={styles.input}
                />
              </div>

              <div className={styles.twoCol}>
                <div className={styles.field}>
                  <label className={styles.label}>Phone</label>
                  <input
                    type="tel"
                    required
                    value={editing.phone}
                    onChange={e => setEditing({ ...editing, phone: e.target.value })}
                    className={styles.input}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Party Size</label>
                  <select
                    value={editing.party_size}
                    onChange={e => setEditing({ ...editing, party_size: Number(e.target.value) })}
                    className={styles.input}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map(n => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={styles.twoCol}>
                <div className={styles.field}>
                  <label className={styles.label}>Date</label>
                  <input
                    type="date"
                    required
                    value={editing.reservation_date}
                    onChange={e => setEditing({ ...editing, reservation_date: e.target.value })}
                    className={styles.input}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Time</label>
                  <input
                    type="time"
                    required
                    value={editing.reservation_time?.slice(0, 5)}
                    onChange={e => setEditing({ ...editing, reservation_time: e.target.value })}
                    className={styles.input}
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Assigned Table</label>
                <select
                  value={editing.table_id || ''}
                  onChange={e => {
                    const tid = e.target.value ? Number(e.target.value) : null;
                    const tbl = tables.find(t => t.id === tid);
                    setEditing({
                      ...editing,
                      table_id: tid,
                      table_number: tbl ? tbl.table_number : '',
                      table_zone: tbl ? tbl.zone : '',
                    });
                  }}
                  className={styles.input}
                >
                  <option value="">No Table Assigned</option>
                  {tables.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.table_number} ({t.zone}) • {t.capacity} seats — {t.status}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Booking Status</label>
                <select
                  value={editing.status}
                  onChange={e => setEditing({ ...editing, status: e.target.value })}
                  className={styles.input}
                >
                  <option value="confirmed">Confirmed</option>
                  <option value="seated">Seated</option>
                  <option value="completed">Completed (Frees Table)</option>
                  <option value="cancelled">Cancelled (Frees Table)</option>
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Hospitality Notes</label>
                <textarea
                  rows={3}
                  value={editing.special_requests || ''}
                  onChange={e => setEditing({ ...editing, special_requests: e.target.value })}
                  className={styles.input}
                />
              </div>

              <div className={styles.drawerActions}>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                  Save Changes
                </button>
                <button type="button" onClick={() => setEditing(null)} className="btn-outline" style={{ flex: 1 }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
