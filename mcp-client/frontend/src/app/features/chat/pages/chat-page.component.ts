import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { AiService } from "../../../core/services/ai.service";
import { AuthService } from "../../../core/services/auth.service";
import { ChatMessage } from "../../../shared/chat-message";
import { ChatInputComponent } from "../components/chat-input/chat-input.component";
import { ChatResponseComponent } from "../components/chat-response/chat-response.component";
import { ProviderSelectorComponent } from "../components/provider-selector/provider-selector.component";
@Component({
  selector: "app-chat-page",
  standalone: true,
  imports: [
    FormsModule,
    ChatInputComponent,
    ChatResponseComponent,
    ProviderSelectorComponent,
  ],
  templateUrl: "./chat-page.component.html",
  styleUrl: "./chat-page.component.scss",
})
export class ChatPageComponent {
  readonly auth = inject(AuthService);
  private readonly ai = inject(AiService);
  readonly question = signal("");
  readonly busy = signal(false);
  readonly showKey = signal(false);
  readonly messages = signal<ChatMessage[]>([]);
  readonly suggestions = [
    "List the first 10 students",
    "Show all courses",
    "Find students in the Commerce course",
    "How many students are enrolled in each course?",
  ];
  async send() {
    const q = this.question().trim();
    if (!q || !this.auth.apiKey().trim() || this.busy()) return;
    this.messages.update((list) => [...list, this.message("user", q)]);
    this.question.set("");
    this.busy.set(true);
    try {
      const result = await this.ai.chat(q, this.auth.provider());
      this.messages.update((list) => [
        ...list,
        this.message(
          "assistant",
          result.answer || "The assistant returned an empty response.",
        ),
      ]);
    } catch (err) {
      const error = err as { status?: number; error?: { error?: string } };
      const text =
        error.status === 401
          ? "That API key was rejected."
          : error.status === 0
            ? "Could not reach the AI Host. Start mcp-client/backend and check the Angular proxy."
            : error.error?.error || "The AI request failed.";
      this.messages.update((list) => [
        ...list,
        this.message("assistant", text, true),
      ]);
    } finally {
      this.busy.set(false);
    }
  }
  private message(
    role: ChatMessage["role"],
    text: string,
    error = false,
  ): ChatMessage {
    return {
      role,
      text,
      time: new Intl.DateTimeFormat(undefined, {
        hour: "numeric",
        minute: "2-digit",
      }).format(new Date()),
      ...(error ? { error: true } : {}),
    };
  }
}
