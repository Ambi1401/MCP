const cleanSchema = (value) => {
  if (Array.isArray(value)) return value.map(cleanSchema);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !["$schema", "default"].includes(key))
      .map(([key, nested]) => [key, cleanSchema(nested)]),
  );
};
export const asOpenAITools = (tools) =>
  tools.map((tool) => ({
    type: "function",
    name: tool.name,
    description: tool.description,
    parameters: cleanSchema(tool.inputSchema),
    strict: false,
  }));
export const asGeminiTools = (tools) =>
  tools.map((tool) => ({
    type: "function",
    name: tool.name,
    description: tool.description,
    parameters: cleanSchema(tool.inputSchema),
  }));
