"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function Bar() {
  const here = `${usePathname()}?${useSearchParams()}`;
  const [busy, setBusy] = useState(false);

  // The new page has opened.
  useEffect(() => setBusy(false), [here]);

  useEffect(() => {
    let giveUp: ReturnType<typeof setTimeout>;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const to = new URL(a.href, location.href);
      if (to.origin !== location.origin || to.pathname + to.search === location.pathname + location.search) return;
      setBusy(true);
      clearTimeout(giveUp);
      giveUp = setTimeout(() => setBusy(false), 15_000);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      clearTimeout(giveUp);
    };
  }, []);

  return busy ? <div className="nav-progress" role="progressbar" aria-label="Loading page" /> : null;
}

/** Thin gold line along the top from the moment a link is clicked until the new page opens. */
export default function NavProgress() {
  return (
    <Suspense>
      <Bar />
    </Suspense>
  );
}
