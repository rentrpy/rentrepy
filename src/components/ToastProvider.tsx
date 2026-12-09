"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

export interface ToastContextValue {
  showToast: (message: string, durationMs?: number) => void;
  dismissToast: () => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
  dismissToast: () => {},
});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const hideTimerRef = useRef<number | null>(null);
  const clearTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (clearTimerRef.current !== null) {
      window.clearTimeout(clearTimerRef.current);
      clearTimerRef.current = null;
    }
  }, []);

  const dismissToast = useCallback(() => {
    clearTimers();
    setVisible(false);
    clearTimerRef.current = window.setTimeout(() => {
      setMessage(null);
    }, 250);
  }, [clearTimers]);

  const showToast = useCallback(
    (nextMessage: string, durationMs = 3000) => {
      clearTimers();
      setMessage(nextMessage);
      window.requestAnimationFrame(() => {
        setVisible(true);
      });

      hideTimerRef.current = window.setTimeout(() => {
        setVisible(false);
        clearTimerRef.current = window.setTimeout(() => {
          setMessage(null);
        }, 250);
      }, durationMs);
    },
    [clearTimers]
  );

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={`fixed top-0 left-0 right-0 z-[999999] flex items-center justify-center px-4 py-3 text-center text-sm font-semibold tracking-wider text-white shadow-lg transition-opacity duration-200 ${
          visible ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
        style={{ backgroundColor: "var(--hl-text-light, #c01e6b)" }}
      >
        {message && (
          <div className="flex items-center gap-4">
            <span>{message}</span>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="rounded px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-white/90 hover:bg-white/20"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}
