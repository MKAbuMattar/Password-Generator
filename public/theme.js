// Runs before first paint. Kept outside the bundle so the strict CSP needs no inline script.
try {
  const t = localStorage.getItem('pracryptmate:theme');
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
} catch {}
