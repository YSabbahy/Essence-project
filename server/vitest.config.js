// Without this file, Vitest would pick up the front end's vite.config.ts.
export default { test: { environment: "node", testTimeout: 20_000 } };
