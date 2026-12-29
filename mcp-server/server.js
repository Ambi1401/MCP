import { env } from "./src/config/env.js";
import { connectDatabase, closeDatabase } from "./src/config/database.js";
import { createApp } from "./src/app.js";
import { ensureBootstrapAdmin } from "./src/services/auth.service.js";
await connectDatabase();
await ensureBootstrapAdmin();
const server = createApp().listen(env.PORT, "127.0.0.1", () =>
  console.log(`MCP server ready at http://127.0.0.1:${env.PORT}/mcp`),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () =>
    server.close(async () => {
      await closeDatabase();
      process.exit(0);
    }),
  );
