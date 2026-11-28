import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus } from 'lucide-react';
import { useKitchen } from '../context/KitchenContext';
import TableFloorPlan from '../components/TableFloorPlan';
import styles from './FloorPlanPage.module.css';

export default function FloorPlanPage() {
  const { availableCount, occupiedCount, reservedCount, openSeats, totalSeats } = useKitchen();

  return (
    <div className={styles.page}>
      <section className={styles.banner}>
        <div className={styles.bannerText}>
          <h1 className={styles.heading}>Floor Architecture</h1>
          <p className={styles.sub}>
            Live seating layout across 12 dining tables ({totalSeats} total covers) with instant host-stand overrides.
          </p>
        </div>

        <div className={styles.statsRow}>
          <div className={styles.statBox}>
            <span className={`${styles.statVal} ${styles.avail} tabular`}>{availableCount}</span>
            <span className={styles.statLbl}>Free ({openSeats} seats)</span>
          </div>
          <div className={styles.statBox}>
            <span className={`${styles.statVal} ${styles.occ} tabular`}>{occupiedCount}</span>
            <span className={styles.statLbl}>Occupied</span>
          </div>
          <div className={styles.statBox}>
            <span className={`${styles.statVal} ${styles.res} tabular`}>{reservedCount}</span>
            <span className={styles.statLbl}>Reserved</span>
          </div>
          <Link to="/new-reservation" className="btn-primary">
            <CalendarPlus size={15} strokeWidth={2} />
            <span>Book Table</span>
          </Link>
        </div>
      </section>

      <TableFloorPlan />
    </div>
  );
}
