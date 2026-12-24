export type ChatRole = "user" | "assistant";
export type ChatMessage = {
  role: ChatRole;
  text: string;
  time: string;
  error?: boolean;
};
