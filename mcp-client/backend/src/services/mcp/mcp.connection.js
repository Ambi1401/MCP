import {
  Client,
  StreamableHTTPClientTransport,
} from "@modelcontextprotocol/client";
import { env } from "../../config/env.js";
let client;
let connectPromise;
export async function getMcpClient() {
  if (client) return client;
  if (!connectPromise)
    connectPromise = (async () => {
      const instance = new Client({
        name: "student-ai-host",
        version: "1.0.0",
      });
      await instance.connect(
        new StreamableHTTPClientTransport(new URL(env.MCP_SERVER_URL)),
      );
      client = instance;
      return instance;
    })();
  try {
    return await connectPromise;
  } catch (error) {
    connectPromise = undefined;
    throw error;
  }
}
export async function closeMcpClient() {
  await client?.close();
  client = undefined;
  connectPromise = undefined;
}
