import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Users } from 'lucide-react';
import { useKitchen } from '../context/KitchenContext';
import MetricsCards from '../components/MetricsCards';
import ReservationForm from '../components/ReservationForm';
import TableFloorPlan from '../components/TableFloorPlan';
import styles from './Dashboard.module.css';

export default function Dashboard() {
  const { waitlist, seatWaitlistParty } = useKitchen();

  return (
    <div className={styles.page}>
      <div className={styles.pageHead}>
        <div>
          <h1 className={styles.heading}>Host Stand Overview</h1>
          <p className={styles.sub}>
            Manage evening covers, seat confirmed arrivals, and monitor table turnover in real time.
          </p>
        </div>

        <div className={styles.headLinks}>
          <Link to="/reservations" className="btn-outline">
            <span>Reservations Ledger</span>
            <ArrowRight size={15} strokeWidth={1.75} />
          </Link>
        </div>
      </div>

      <MetricsCards />

      {/* Active Walk-in Queue Strip */}
      {waitlist.length > 0 && (
        <section className={styles.waitStrip} aria-label="Walk-in waitlist preview">
          <div className={styles.waitLeft}>
            <span className={styles.waitBadge}>
              <Clock size={14} strokeWidth={1.75} />
              <span className="tabular">{waitlist.length} Walk-in Parties Waiting</span>
            </span>
            <div className={styles.waitChips}>
              {waitlist.slice(0, 3).map(w => (
                <div key={w.id} className={styles.waitGuest}>
                  <strong>{w.guest_name}</strong>
                  <span className="tabular">
                    <Users size={12} strokeWidth={1.75} /> {w.party_size}
                  </span>
                  <span className={styles.waitMeta}>{w.preferred_zone}</span>
                  <button
                    type="button"
                    onClick={() => seatWaitlistParty(w.id)}
                    className={styles.seatQuickBtn}
                  >
                    Seat
                  </button>
                </div>
              ))}
            </div>
          </div>

          <Link to="/waitlist" className={styles.waitAllLink}>
            <span>Manage Queue</span>
            <ArrowRight size={14} strokeWidth={1.75} />
          </Link>
        </section>
      )}

      {/* Split Workspace */}
      <div className={styles.split}>
        <div className={styles.leftCol}>
          <ReservationForm compact />
        </div>
        <div className={styles.rightCol}>
          <TableFloorPlan />
        </div>
      </div>
    </div>
  );
}
