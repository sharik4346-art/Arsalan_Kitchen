import React, { useEffect } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { useKitchen } from '../context/KitchenContext';
import styles from './Toast.module.css';

export default function Toast() {
  const { toast, closeToast } = useKitchen();

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(closeToast, 4200);
    return () => clearTimeout(timer);
  }, [toast, closeToast]);

  if (!toast) return null;

  const isSuccess = toast.type === 'success';
  const isError = toast.type === 'error';
  const Icon = isSuccess ? CheckCircle2 : isError ? AlertTriangle : Info;
  const toneClass = isSuccess ? styles.success : isError ? styles.error : styles.info;

  return (
    <div className={styles.wrap} role="status" aria-live="polite">
      <div className={`${styles.toast} ${toneClass}`}>
        <span className={styles.icon}>
          <Icon size={17} strokeWidth={2} />
        </span>
        <span className={styles.message}>{toast.message}</span>
        <button type="button" onClick={closeToast} className={styles.close} aria-label="Dismiss notification">
          <X size={15} strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}
