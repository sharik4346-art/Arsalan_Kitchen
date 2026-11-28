import React, { useState, useEffect } from 'react';
import {
  User,
  Clock,
  SlidersHorizontal,
  CheckCircle2,
  LogOut,
  X,
  Utensils,
  Sparkles,
} from 'lucide-react';
import { useKitchen, DINING_ZONES } from '../context/KitchenContext';
import styles from './TableFloorPlan.module.css';

function TableSilhouette({ capacity, shape, status }) {
  const topCount = Math.ceil(capacity / 2);
  const bottomCount = Math.floor(capacity / 2);
  const shapeClass = styles[`shape_${shape}`] || styles.shape_square;
  const statusClass = styles[`sil_${status}`] || styles.sil_available;

  return (
    <div className={`${styles.silhouetteWrap} ${statusClass}`}>
      <div className={styles.chairRow}>
        {Array.from({ length: topCount }).map((_, idx) => (
          <span key={`t-${idx}`} className={styles.chairPip} />
        ))}
      </div>
      <div className={`${styles.tableTop} ${shapeClass}`}>
        <span className="tabular">{capacity} seats</span>
      </div>
      <div className={styles.chairRow}>
        {Array.from({ length: bottomCount }).map((_, idx) => (
          <span key={`b-${idx}`} className={styles.chairPip} />
        ))}
      </div>
    </div>
  );
}

export default function TableFloorPlan({ initialZone = 'all' }) {
  const { tables, updateTableStatus } = useKitchen();
  const [selectedZone, setSelectedZone] = useState(initialZone);
  const [modalTable, setModalTable] = useState(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setModalTable(null);
    };
    if (modalTable) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalTable]);

  const handleStatusUpdate = async (tableId, nextStatus) => {
    await updateTableStatus(tableId, nextStatus);
    setModalTable(null);
  };

  const zonesToRender =
    selectedZone === 'all'
      ? DINING_ZONES
      : DINING_ZONES.filter(z => z.id === selectedZone);

  return (
    <section className={styles.container}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Dining Room Architecture</h2>
          <p className={styles.subtitle}>
            Live floor map of all 12 tables across Diwan Hall, Zaffran Veranda, and Shahi Dastarkhwan.
          </p>
        </div>

        <div className={styles.legend}>
          <span className="badge badge-available">
            <span className="badge-dot" /> Available
          </span>
          <span className="badge badge-occupied">
            <span className="badge-dot" /> Occupied
          </span>
          <span className="badge badge-reserved">
            <span className="badge-dot" /> Reserved
          </span>
        </div>
      </div>

      {/* Zone Tabs */}
      <div className={styles.tabs} role="tablist" aria-label="Filter dining zones">
        <button
          type="button"
          role="tab"
          aria-selected={selectedZone === 'all'}
          onClick={() => setSelectedZone('all')}
          className={`${styles.tab} ${selectedZone === 'all' ? styles.tabActive : ''}`}
        >
          <span>All Zones</span>
          <span className={`${styles.tabCount} tabular`}>{tables.length}</span>
        </button>

        {DINING_ZONES.map(zone => {
          const zTables = tables.filter(t => t.zone === zone.id);
          const freeInZone = zTables.filter(t => t.status === 'available').length;
          return (
            <button
              key={zone.id}
              type="button"
              role="tab"
              aria-selected={selectedZone === zone.id}
              onClick={() => setSelectedZone(zone.id)}
              className={`${styles.tab} ${selectedZone === zone.id ? styles.tabActive : ''}`}
            >
              <span>{zone.label}</span>
              <span className={`${styles.tabCount} tabular`}>{freeInZone}/{zTables.length}</span>
            </button>
          );
        })}
      </div>

      {/* Blueprint Canvas */}
      <div className={styles.blueprint}>
        {zonesToRender.map(zone => {
          const zoneTables = tables.filter(t => t.zone === zone.id);
          if (zoneTables.length === 0) return null;

          return (
            <div key={zone.id} className={styles.zoneBlock}>
              <div className={styles.zoneHead}>
                <h3 className={styles.zoneName}>{zone.label}</h3>
                <span className={styles.zoneDesc}>{zone.desc}</span>
              </div>

              <div className={styles.tableGrid}>
                {zoneTables.map(tbl => {
                  const badgeClass =
                    tbl.status === 'occupied'
                      ? 'badge-occupied'
                      : tbl.status === 'reserved'
                      ? 'badge-reserved'
                      : 'badge-available';

                  const preorders = Array.isArray(tbl.guest_preorder_items)
                    ? tbl.guest_preorder_items
                    : [];

                  return (
                    <article key={tbl.id} className={styles.tableCard}>
                      <div className={styles.cardHead}>
                        <span className={styles.tableNumber}>{tbl.table_number}</span>
                        <span className={`badge ${badgeClass}`}>
                          <span className="badge-dot" />
                          {tbl.status}
                        </span>
                      </div>

                      <TableSilhouette
                        capacity={tbl.capacity}
                        shape={tbl.shape || 'square'}
                        status={tbl.status}
                      />

                      <div className={styles.guestArea}>
                        {tbl.current_guest ? (
                          <>
                            <div className={styles.guestRow}>
                              <span className={styles.guestName}>
                                <User size={13} strokeWidth={1.75} />
                                <span>{tbl.current_guest}</span>
                              </span>
                              {tbl.current_booking_time && (
                                <span className={`${styles.guestTime} tabular`}>
                                  <Clock size={12} strokeWidth={1.75} />
                                  {tbl.current_booking_time.slice(0, 5)}
                                </span>
                              )}
                            </div>

                            {preorders.length > 0 && (
                              <div className={styles.preorderRow}>
                                <span className="dish-pill">
                                  <Utensils size={11} strokeWidth={1.75} />
                                  {preorders[0]}
                                  {preorders.length > 1 ? ` +${preorders.length - 1}` : ''}
                                </span>
                              </div>
                            )}

                            {tbl.guest_special_requests && (
                              <p className={styles.guestNote} title={tbl.guest_special_requests}>
                                <Sparkles size={11} strokeWidth={1.75} />
                                <span>{tbl.guest_special_requests}</span>
                              </p>
                            )}
                          </>
                        ) : (
                          <div className={styles.readyText}>Set &amp; ready for seating</div>
                        )}
                      </div>

                      <div className={styles.cardActions}>
                        <button
                          type="button"
                          onClick={() => setModalTable(tbl)}
                          className={styles.smallBtn}
                        >
                          <SlidersHorizontal size={13} strokeWidth={1.75} />
                          <span>Status</span>
                        </button>

                        {tbl.status === 'reserved' && (
                          <button
                            type="button"
                            onClick={() => handleStatusUpdate(tbl.id, 'occupied')}
                            className={`${styles.smallBtn} ${styles.smallBtnAccent}`}
                          >
                            <CheckCircle2 size={13} strokeWidth={1.75} />
                            <span>Seat Now</span>
                          </button>
                        )}

                        {tbl.status === 'occupied' && (
                          <button
                            type="button"
                            onClick={() => handleStatusUpdate(tbl.id, 'available')}
                            className={`${styles.smallBtn} ${styles.smallBtnAccent}`}
                          >
                            <LogOut size={13} strokeWidth={1.75} />
                            <span>Free Table</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Table Status Override Modal */}
      {modalTable && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setModalTable(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="table-status-title"
        >
          <div className={styles.modalPanel} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div>
                <h3 id="table-status-title" className={styles.modalTitle}>
                  Table {modalTable.table_number} Status
                </h3>
                <p className={styles.modalSub}>
                  {modalTable.zone} • {modalTable.capacity} seats
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalTable(null)}
                className={styles.closeBtn}
                aria-label="Close dialog"
              >
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>

            <div className={styles.optionList}>
              {[
                {
                  id: 'available',
                  title: 'Available',
                  desc: 'Clean and ready for walk-ins or new bookings',
                  badge: 'badge-available',
                  tag: 'Free',
                },
                {
                  id: 'occupied',
                  title: 'Occupied',
                  desc: 'Guests are currently seated and dining',
                  badge: 'badge-occupied',
                  tag: 'Seated',
                },
                {
                  id: 'reserved',
                  title: 'Reserved',
                  desc: 'Held for an upcoming confirmed arrival',
                  badge: 'badge-reserved',
                  tag: 'Held',
                },
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleStatusUpdate(modalTable.id, opt.id)}
                  className={`${styles.optionItem} ${modalTable.status === opt.id ? styles.optionActive : ''}`}
                >
                  <div className={styles.optionText}>
                    <strong>{opt.title}</strong>
                    <span>{opt.desc}</span>
                  </div>
                  <span className={`badge ${opt.badge}`}>
                    <span className="badge-dot" /> {opt.tag}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
