import { useEffect, useState } from "react";
import { cx } from "~/utils/cx";
import { useCart } from "./cart";
import styles from "./Toast.module.css";

/** Short confirmation ("Đã thêm …"), announced politely to screen readers. */
export function Toast() {
  const { toast } = useCart();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!toast) return;
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div className={cx(styles.toast, visible && styles.on)} role="status" aria-live="polite">
      {toast?.message}
    </div>
  );
}
