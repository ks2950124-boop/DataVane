"use client";

import { useCallback, useEffect, useState } from "react";

const INACTIVITY_CLEAR_MS = 3 * 60 * 1000; // 3 minutes

/**
 * Keeps an unsubmitted DB URI in local component state only.
 * Automatically wipes the input on `pagehide` (prevents bfcache retention)
 * and after 3 minutes of inactivity.
 */
export function useTransientUri() {
  const [draftUri, setDraftUri] = useState("");

  const clearDraftUri = useCallback(() => {
    setDraftUri("");
  }, []);

  // Wipe unsent password when leaving/hiding the page
  useEffect(() => {
    window.addEventListener("pagehide", clearDraftUri);
    return () => window.removeEventListener("pagehide", clearDraftUri);
  }, [clearDraftUri]);

  // Auto-clear after 3 minutes of inactivity while non-empty
  useEffect(() => {
    if (!draftUri) return;
    const timer = window.setTimeout(clearDraftUri, INACTIVITY_CLEAR_MS);
    return () => window.clearTimeout(timer);
  }, [draftUri, clearDraftUri]);

  return { draftUri, setDraftUri, clearDraftUri };
}
