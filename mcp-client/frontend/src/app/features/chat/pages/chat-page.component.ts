import {
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { FormsModule } from "@angular/forms";
import { finalize } from "rxjs";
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
export class ChatPageComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly ai = inject(AiService);
  private readonly destroyRef = inject(DestroyRef);
  readonly question = signal("");
  readonly busy = signal(false);
  readonly messages = signal<ChatMessage[]>([]);
  readonly authMode = signal<"login" | "register">("login");
  readonly authEmail = signal("");
  readonly authPassword = signal("");
  readonly authName = signal("");
  readonly authBusy = signal(false);
  readonly authError = signal("");
  readonly suggestions = [
    "List the first 10 students",
    "Show all courses",
    "Find students in the Commerce course",
    "How many students are enrolled in each course?",
  ];

  ngOnInit() {
    this.auth.refresh().subscribe({
      error: (error: { status?: number }) => {
        if (error.status !== 401) {
          console.error("Session refresh failed.", error);
        }
      },
    });
  }

  submitAuth() {
    const email = this.authEmail().trim();
    const password = this.authPassword();
    const name = this.authName().trim();
    if (!email || password.length < 8 || this.authBusy()) return;
    if (this.authMode() === "register" && name.length < 2) return;

    this.authBusy.set(true);
    this.authError.set("");
    const request =
      this.authMode() === "register"
        ? this.auth.register(email, password, name)
        : this.auth.login(email, password);
    request
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.authPassword.set("");
          this.authBusy.set(false);
        },
        error: (error: { error?: { error?: string } }) => {
          this.authError.set(error.error?.error || "Authentication failed.");
          this.authBusy.set(false);
        },
      });
  }

  logout() {
    this.auth.logout().subscribe({
      error: (error: { error?: { error?: string } }) => {
        this.authError.set(error.error?.error || "Logout failed.");
      },
    });
  }

  send() {
    const q = this.question().trim();
    if (!q || !this.auth.isLoggedIn() || this.busy()) return;
    this.messages.update((list) => [...list, this.message("user", q)]);
    console.log("messages", this.messages()); //debug
    this.question.set("");
    this.busy.set(true);
    this.ai
      .chat(q, this.auth.provider())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.busy.set(false)),
      )
      .subscribe({
        next: (result) => {
          this.messages.update((list) => [
            ...list,
            this.message(
              "assistant",
              result.answer || "The assistant returned an empty response.",
            ),
          ]);
          console.log("After APIcall the messages", this.messages()); //debug
        },
        error: (err: { status?: number; error?: { error?: string } }) => {
          const text =
            err.status === 401
              ? "Your session expired. Please sign in again."
              : err.status === 0
                ? "Could not reach the AI Host. Start mcp-client/backend and check the Angular proxy."
                : err.error?.error || "The AI request failed.";
                console.error("AI request failed:", err); //debug
          this.messages.update((list) => [
            ...list,
            this.message("assistant", text, true),
          ]);
          if (err.status === 401) this.auth.clearSession();
        },
      });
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
