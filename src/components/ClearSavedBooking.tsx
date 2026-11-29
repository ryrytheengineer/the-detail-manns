"use client";

import { useEffect } from "react";
import { BOOKING_STORAGE_KEY } from "@/lib/booking";

/** Once a deposit is paid, forget the half-filled form kept in this browser. */
export function ClearSavedBooking() {
  useEffect(() => {
    try {
      window.localStorage.removeItem(BOOKING_STORAGE_KEY);
    } catch {
      /* storage unavailable: nothing to clear */
    }
  }, []);
  return null;
}
