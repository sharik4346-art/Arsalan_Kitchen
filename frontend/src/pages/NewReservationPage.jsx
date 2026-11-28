import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, ShieldCheck, Sparkles } from 'lucide-react';
import ReservationForm from '../components/ReservationForm';
import styles from './NewReservationPage.module.css';

export default function NewReservationPage() {
  const navigate = useNavigate();

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <h1 className={styles.heading}>Table Reservation Studio</h1>
        <p className={styles.desc}>
          Reserve your evening at Arsalan Kitchen for slow-cooked Kolkata Dum Biryani, Awadhi kebabs, and private Shahi Dastarkhwan hospitality.
        </p>
      </section>

      <div className={styles.grid}>
        <ReservationForm onFinished={() => navigate('/reservations')} />

        <aside className={styles.sidebar}>
          <div className={styles.policyCard}>
            <div className={styles.policyHead}>
              <Clock size={16} strokeWidth={1.75} />
              <h3>15-Minute Grace Window</h3>
            </div>
            <p>
              Confirmed tables are held for 15 minutes past your reserved slot before being released to walk-in guests.
            </p>
          </div>

          <div className={styles.policyCard}>
            <div className={styles.policyHead}>
              <ShieldCheck size={16} strokeWidth={1.75} />
              <h3>Halal &amp; Dietary Care</h3>
            </div>
            <p>
              100% certified halal kitchens with dedicated vegetarian tandoors and custom spice adjustments on request.
            </p>
          </div>

          <div className={styles.policyCard}>
            <div className={styles.policyHead}>
              <Sparkles size={16} strokeWidth={1.75} />
              <h3>Pre-Order Dum Classics</h3>
            </div>
            <p>
              Attach our signature Mutton Dum Biryani or Galouti Platter to your booking so our chefs time the handi seal to your arrival.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
