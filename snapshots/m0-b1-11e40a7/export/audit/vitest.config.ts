import { defineConfig } from "vitest/config";
// Separate config: Ariadne's adversarial probes are kept verbatim; six still fail by design (open issues).
export default defineConfig({ test: { include: ["audit/**/*.test.ts"], root: "." } });
