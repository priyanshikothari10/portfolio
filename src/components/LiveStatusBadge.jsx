import { useEffect, useState } from "react";

export default function LiveStatusBadge() {
  const [status, setStatus] = useState("Checking site…");

  useEffect(() => {
    const controller = new AbortController();
    async function checkSite() {
      try {
        const response = await fetch("/", {
          method: "HEAD",
          cache: "no-store",
          signal: controller.signal,
        });
        setStatus(response.ok ? "Site online" : "Site check failed");
      } catch {
        if (!controller.signal.aborted) setStatus("Site check failed");
      }
    }
    checkSite();
    const interval = window.setInterval(checkSite, 45000);
    return () => {
      controller.abort();
      window.clearInterval(interval);
    };
  }, []);

  return (
    <span className="hidden items-center gap-2 text-xs text-slate-300 md:inline-flex">
      <span className={`h-2 w-2 rounded-full ${status === "Site online" ? "bg-emerald-400" : "bg-slate-400"}`} />
      {status}
    </span>
  );
}
