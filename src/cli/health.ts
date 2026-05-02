import { runHealthCheck } from "../jobs/tokenHealthCheck.js";

runHealthCheck().then((ok) => process.exit(ok ? 0 : 1));
