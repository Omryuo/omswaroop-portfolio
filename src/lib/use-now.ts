"use client";

import { useEffect, useState } from "react";

/** Current time, or null until mounted: the page is prerendered, so the server's clock is stale. */
export function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);
  return now;
}
