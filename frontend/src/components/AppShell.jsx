import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Map,
  BookOpenCheck,
  Clock,
  CalendarPlus,
  Sun,
  Moon,
  RefreshCw,
  Menu,
  X,
  Wifi,
  HardDrive,
} from 'lucide-react';
import { useKitchen } from '../context/KitchenContext';
import Footer from './Footer';
import Toast from './Toast';
import styles from './AppShell.module.css';

function BrandCrest() {
  return (
    <svg width="36" height="36" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="var(--bg-elevated)" stroke="var(--accent-brass-border)" strokeWidth="2" />
      <path d="M13 50V28C13 17.507 21.507 9 32 9C42.493 9 51 17.507 51 28V50" stroke="var(--accent-brass)" strokeWidth="2.5" strokeLinecap="round" />
      <text x="32" y="39" textAnchor="middle" fill="var(--text-primary)" fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="700" fontSize="20" letterSpacing="1">
        AK
      </text>
    </svg>
  );
}

export default function AppShell({ children }) {
  const {
    availableCount,
    totalTables,
    occupancyRate,
    waitingCount,
    reservations,
    backendConnected,
    loading,
    theme,
    toggleTheme,
    refreshData,
  } = useKitchen();

  const [mobileOpen, setMobileOpen] = useState(false);

  const activeBookings = reservations.filter(r => ['confirmed', 'seated'].includes(r.status)).length;
  const now = new Date();
  const formattedDate = now.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  const serviceShift = now.getHours() < 16 ? 'Lunch Service' : 'Evening Dinner Service';

  const navItems = [
    { to: '/', label: 'Host Dashboard', icon: LayoutDashboard, end: true },
    { to: '/tables', label: 'Floor Architecture', icon: Map, badge: `${availableCount} free` },
    { to: '/reservations', label: 'Reservations Ledger', icon: BookOpenCheck, badge: activeBookings },
    { to: '/waitlist', label: 'Walk-in Waitlist', icon: Clock, badge: waitingCount > 0 ? waitingCount : null },
    { to: '/new-reservation', label: 'New Booking', icon: CalendarPlus },
  ];

  return (
    <div className={styles.shell}>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div className={styles.backdrop} onClick={() => setMobileOpen(false)} aria-hidden="true" />
      )}

      {/* Persistent Host-Stand Sidebar */}
      <aside className={`${styles.sidebar} ${mobileOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.brandRow}>
          <Link to="/" className={styles.brandLink} onClick={() => setMobileOpen(false)}>
            <BrandCrest />
            <div className={styles.brandCopy}>
              <span className={styles.brandTitle}>Arsalan Kitchen</span>
              <span className={styles.brandSub}>Mughlai &amp; Dum Dining</span>
            </div>
          </Link>
          <button
            type="button"
            className={styles.mobileClose}
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>

        <nav className={styles.nav} aria-label="Primary navigation">
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
                }
              >
                <Icon size={17} strokeWidth={1.75} />
                <span className={styles.navLabel}>{item.label}</span>
                {item.badge !== null && item.badge !== undefined && (
                  <span className={`${styles.navBadge} tabular`}>{item.badge}</span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Live Floor Pulse Widget */}
        <div className={styles.sidebarFooter}>
          <div className={styles.floorPulse}>
            <div className={styles.pulseHeader}>
              <span>Floor Commitment</span>
              <span className="tabular">{occupancyRate}%</span>
            </div>
            <div className={styles.pulseBar}>
              <div className={styles.pulseFill} style={{ width: `${Math.min(occupancyRate, 100)}%` }} />
            </div>
            <div className={styles.pulseMeta}>
              <span className="tabular">
                {availableCount} of {totalTables} tables ready
              </span>
              <button
                type="button"
                onClick={() => refreshData(true)}
                disabled={loading}
                className={styles.syncMini}
                title={backendConnected ? 'Connected to SQLite REST API' : 'Using local cache — click to sync'}
              >
                {backendConnected ? <Wifi size={12} /> : <HardDrive size={12} />}
                <span>{backendConnected ? 'API Live' : 'Cached'}</span>
              </button>
            </div>
          </div>

          {/* Theme Toggle */}
          <button type="button" onClick={toggleTheme} className={styles.themeToggle}>
            {theme === 'dark' ? <Sun size={15} strokeWidth={1.75} /> : <Moon size={15} strokeWidth={1.75} />}
            <span>{theme === 'dark' ? 'Switch to Day Service' : 'Switch to Evening Dark'}</span>
          </button>

          {/* Duty Host */}
          <div className={styles.hostCard}>
            <div className={styles.hostAvatar}>AH</div>
            <div className={styles.hostInfo}>
              <span className={styles.hostName}>Arsalan H.</span>
              <span className={styles.hostRole}>Maître d&apos; • Park St.</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className={styles.workspace}>
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <button
              type="button"
              className={styles.menuBtn}
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} strokeWidth={1.75} />
            </button>
            <div className={styles.serviceMeta}>
              <span className={styles.liveDot} />
              <span className={styles.shiftName}>{serviceShift}</span>
              <span className={styles.metaDivider}>/</span>
              <span className={styles.dateText}>{formattedDate}</span>
            </div>
          </div>

          <div className={styles.topbarRight}>
            <button
              type="button"
              onClick={() => refreshData(true)}
              disabled={loading}
              className={styles.iconBtn}
              title="Refresh floor and reservations"
              aria-label="Refresh data"
            >
              <RefreshCw size={15} strokeWidth={1.75} className={loading ? styles.spin : ''} />
            </button>

            <Link to="/new-reservation" className="btn-primary">
              <CalendarPlus size={15} strokeWidth={2} />
              <span>Book Table</span>
            </Link>
          </div>
        </header>

        <main className={styles.main}>{children}</main>
        <Footer />
      </div>

      <Toast />
    </div>
  );
}
