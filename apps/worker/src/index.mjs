const pollInterval = Number(process.env.WORKER_POLL_INTERVAL_MS ?? 3000);

if (!Number.isFinite(pollInterval) || pollInterval < 500) {
  throw new Error("WORKER_POLL_INTERVAL_MS must be a number >= 500");
}

console.info("[vyro-worker] Media worker scaffold started.");
console.info("[vyro-worker] Queue adapter and processors are not configured yet.");

const shutdown = (signal) => {
  console.info(`[vyro-worker] Received ${signal}; shutting down.`);
  process.exit(0);
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
