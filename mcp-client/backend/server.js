import { env } from "./src/config/env.js";
import { app } from "./src/app.js";
import {
  getMcpClient,
  closeMcpClient,
} from "./src/services/mcp/mcp.connection.js";
await getMcpClient();
const server = app.listen(env.PORT, "127.0.0.1", () =>
  console.log(`AI host listening on http://127.0.0.1:${env.PORT}`),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () =>
    server.close(async () => {
      await closeMcpClient();
      process.exit(0);
    }),
  );
