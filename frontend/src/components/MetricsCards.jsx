import React from 'react';
import { Armchair, UtensilsCrossed, CalendarClock, Users } from 'lucide-react';
import { useKitchen } from '../context/KitchenContext';
import styles from './MetricsCards.module.css';

export default function MetricsCards() {
  const {
    totalTables,
    availableCount,
    occupiedCount,
    reservedCount,
    openSeats,
    expectedGuestsToday,
    occupancyRate,
    waitingCount,
  } = useKitchen();

  const cards = [
    {
      label: 'Available Tables',
      value: availableCount,
      sub: `${openSeats} open seats ready now`,
      ratio: (availableCount / totalTables) * 100,
      tone: 'available',
      Icon: Armchair,
    },
    {
      label: 'Active Dining',
      value: occupiedCount,
      sub: `${Math.round((occupiedCount / totalTables) * 100)}% of floor currently seated`,
      ratio: (occupiedCount / totalTables) * 100,
      tone: 'occupied',
      Icon: UtensilsCrossed,
    },
    {
      label: 'Upcoming Reserved',
      value: reservedCount,
      sub: 'Confirmed tables held for arrival',
      ratio: (reservedCount / totalTables) * 100,
      tone: 'reserved',
      Icon: CalendarClock,
    },
    {
      label: 'Expected Covers',
      value: expectedGuestsToday,
      sub: `${occupancyRate}% committed • ${waitingCount} in walk-in queue`,
      ratio: Math.min(occupancyRate, 100),
      tone: 'brass',
      Icon: Users,
    },
  ];

  return (
    <section className={styles.grid} aria-label="Floor metrics overview">
      {cards.map(({ label, value, sub, ratio, tone, Icon }) => (
        <div key={label} className={`${styles.card} ${styles[tone]}`}>
          <div className={styles.top}>
            <span className={styles.label}>{label}</span>
            <span className={styles.iconBox}>
              <Icon size={16} strokeWidth={1.75} />
            </span>
          </div>
          <div className={`${styles.value} tabular`}>{value}</div>
          <div className={styles.sub}>{sub}</div>
          <div className={styles.bar}>
            <div className={styles.fill} style={{ width: `${ratio}%` }} />
          </div>
        </div>
      ))}
    </section>
  );
}
