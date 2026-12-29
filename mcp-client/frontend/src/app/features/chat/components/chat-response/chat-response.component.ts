import { Component, input } from "@angular/core";
import { MarkdownComponent } from "ngx-markdown";

@Component({
  selector: "app-chat-response",
  standalone: true,
  imports: [MarkdownComponent],
  templateUrl: "./chat-response.component.html",
  styleUrl: "./chat-response.component.scss",
})
export class ChatResponseComponent {
  role = input.required<"user" | "assistant">();
  text = input.required<string>();
  time = input.required<string>();
  error = input(false);
}
